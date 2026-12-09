"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { shareVideo, videoFileName } from "@/lib/share-video";
import { deleteRecording, recordingsFor, saveAttempt, type Attempt, type Recording } from "@/lib/db";
import { formatBytes } from "@/lib/recorder";
import { Icon } from "./icons";
import { Button, Card, cx } from "./ui";

/** Shows an attempt's answers: typed text, or on-device video recordings with replay and delete. */
export function AttemptAnswers({ attempt, questions }: { attempt: Attempt; questions: [string, string] }) {
  if (attempt.mode === "video") return <VideoAnswers attempt={attempt} questions={questions} />;
  if (attempt.mode === "drive" || attempt.mode === "mmi")
    return (
      <section className="mt-6 space-y-4">
        {questions.map((q, i) => (
          <Card key={i} className="p-5">
            <p className="font-semibold">
              <span className="text-primary mr-1">{i + 1}.</span>
              {q}
            </p>
            <p className="mt-2 text-ink-faint italic">{attempt.mode === "mmi" ? "Answered out loud at an MMI station." : "Answered out loud in Drive & hike."}</p>
          </Card>
        ))}
        {attempt.partnerNotes && (
          <Card className="p-5">
            <p className="font-semibold">Feedback from your partner</p>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed">{attempt.partnerNotes}</p>
          </Card>
        )}
      </section>
    );
  return (
    <section className="mt-6 space-y-4">
      {attempt.videoIssue && <VideoIssue attempt={attempt} />}
      {questions.map((q, i) => (
        <Card key={i} className="p-5">
          <p className="font-semibold">
            <span className="text-primary mr-1">{i + 1}.</span>
            {q}
          </p>
          <p className={cx("mt-2 whitespace-pre-wrap leading-relaxed", !attempt.answers?.[i]?.trim() && "text-ink-faint italic")}>
            {attempt.answers?.[i]?.trim() || "No answer typed."}
          </p>
          {attempt.partnerNotes && i === 1 && (
            <p className="mt-3 text-sm text-ink-soft">
              <strong className="text-ink">Partner’s notes:</strong> {attempt.partnerNotes}
            </p>
          )}
        </Card>
      ))}
    </section>
  );
}

function VideoAnswers({ attempt, questions }: { attempt: Attempt; questions: [string, string] }) {
  const [recs, setRecs] = useState<Recording[] | null>(null);
  useEffect(() => {
    let live = true;
    recordingsFor(attempt.id).then((r) => live && setRecs(r));
    return () => {
      live = false;
    };
  }, [attempt.id]);

  const remove = async (r: Recording) => {
    if (!confirm("Delete this recording? This can’t be undone.")) return;
    await deleteRecording(r.id);
    await saveAttempt({ ...attempt, recordingIds: (attempt.recordingIds ?? []).filter((x) => x !== r.id) });
    setRecs((all) => (all ?? []).filter((x) => x.id !== r.id));
  };

  return (
    <section className="mt-6 space-y-4">
      {attempt.videoIssue && <VideoIssue attempt={attempt} />}
      {questions.map((q, i) => {
        const rec = recs?.find((r) => r.question === i);
        return (
          <Card key={i} className="p-5">
            <p className="font-semibold">
              <span className="text-primary mr-1">{i + 1}.</span>
              {q}
            </p>
            {recs === null ? (
              <div className="mt-3 aspect-[4/3] rounded-2xl bg-surface-2 animate-pulse" />
            ) : rec ? (
              <>
                <BlobVideo blob={rec.blob} />
                <div className="mt-2 flex items-center justify-between text-sm text-ink-soft">
                  <span>{formatBytes(rec.blob.size)} · in this app only</span>
                  <Button
                    variant="ghost"
                    className="min-h-10 px-3 ml-auto"
                    onClick={() => void shareVideo(rec.blob, videoFileName(questions[i].slice(0, 30), i, rec.mimeType))}
                    aria-label={`Save recording ${i + 1} to phone`}
                  >
                    <Icon name="download" size={18} /> Save
                  </Button>
                  <Button variant="ghost" className="min-h-10 px-3 text-danger" onClick={() => remove(rec)} aria-label={`Delete recording ${i + 1}`}>
                    <Icon name="close" size={18} /> Delete
                  </Button>
                </div>
              </>
            ) : (
              <p className="mt-2 text-ink-faint italic">
                {attempt.videoIssue && attempt.mode === "video" ? "This video didn’t save." : "No recording (answered out loud, or deleted)."}
              </p>
            )}
          </Card>
        );
      })}
    </section>
  );
}

function BlobVideo({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- object URLs must be created and revoked in an effect
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  if (!url) return null;
  // Recordings are not mirrored on playback, so you see what a rater would see.
  return <video src={url} controls playsInline preload="metadata" className="mt-3 w-full rounded-2xl bg-black aspect-[4/3]" />;
}

function VideoIssue({ attempt }: { attempt: Attempt }) {
  const [copied, setCopied] = useState(false);
  const log = attempt.videoLog ?? [];
  const report = [`Video problem: ${attempt.videoIssue}`, `Device: ${typeof navigator !== "undefined" ? navigator.userAgent : ""}`,
    `Installed app: ${typeof window !== "undefined" && matchMedia("(display-mode: standalone)").matches ? "yes" : "no (browser tab)"}`, ...log].join("\n");
  return (
    <Card className="p-4 bg-accent-tint border-transparent text-accent-ink" data-testid="video-issue">
      <p className="font-semibold">Some video didn’t save</p>
      <p className="mt-1 text-sm">{attempt.videoIssue}</p>
      <p className="mt-2 text-sm">
        Your ratings still count. To help fix it, tap “Copy details” and send them to whoever set up the app.
      </p>
      <div className="mt-2 flex flex-wrap gap-x-4">
        <button
          className="inline-flex items-center min-h-11 font-semibold underline underline-offset-4"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(report);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied" : "Copy details"}
        </button>
        <Link href="/camera-check" className="inline-flex items-center min-h-11 font-semibold underline underline-offset-4">
          Run the camera check
        </Link>
      </div>
      {log.length > 0 && (
        <details className="mt-1 text-xs">
          <summary className="min-h-10 flex items-center font-semibold cursor-pointer">Technical details</summary>
          <pre className="mt-1 whitespace-pre-wrap break-words font-mono leading-relaxed" data-testid="video-log">
            {log.join("\n")}
          </pre>
        </details>
      )}
    </Card>
  );
}
