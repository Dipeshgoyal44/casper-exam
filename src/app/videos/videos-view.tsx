"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { Button, ButtonLink, Card, Eyebrow, Page, Spinner, TopBar } from "@/components/ui";
import { getScenario } from "@/content/scenarios";
import { deleteRecording, getRecording, saveAttempt, type Attempt, type Recording } from "@/lib/db";
import { formatWhen } from "@/lib/dates";
import { formatBytes } from "@/lib/recorder";
import { shareVideo, videoFileName } from "@/lib/share-video";
import { useApp } from "@/lib/store";

export function VideosView() {
  const app = useApp();
  if (!app.ready) return <Spinner />;
  const withVideo = app.attempts.filter((a) => a.recordingIds?.length);

  return (
    <>
      <TopBar title="Videos" back />
      <Page>
        <h1 className="pt-2 text-4xl font-semibold">Your videos</h1>
        <p className="mt-2 text-ink-soft">
          Every video answer you’ve recorded, newest first. They’re kept inside this app on this phone only, not in your Photos. Tap{" "}
          <strong>Save to phone</strong> to keep a copy in Photos or Files.
        </p>

        {withVideo.length === 0 ? (
          <Card className="mt-6 p-5">
            <p className="font-semibold">No videos yet</p>
            <p className="mt-1 text-ink-soft">Choose Video response on the Practise tab, or do a full mock, and your answers will appear here.</p>
            <ButtonLink href="/practice" className="mt-4" iconRight="arrowRight">
              Go to Practise
            </ButtonLink>
          </Card>
        ) : (
          <ul className="mt-6 space-y-4">
            {withVideo.map((a) => (
              <li key={a.id}>
                <AttemptVideos attempt={a} onChanged={app.reload} />
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}

function AttemptVideos({ attempt, onChanged }: { attempt: Attempt; onChanged: () => Promise<void> }) {
  const scenario = getScenario(attempt.scenarioId);
  const title = scenario?.title ?? "Practice scenario";
  return (
    <Card className="p-5" data-testid="video-attempt">
      <Eyebrow>
        {formatWhen(attempt.createdAt)}
        {attempt.mockId ? " · Full mock" : ""}
      </Eyebrow>
      <p className="mt-1 text-xl font-semibold leading-snug">{title}</p>
      <div className="mt-3 space-y-3">
        {(attempt.recordingIds ?? []).map((id, i) => (
          <VideoRow key={id} id={id} index={i} attempt={attempt} title={title} onChanged={onChanged} />
        ))}
      </div>
      <Link href={`/review?attempt=${attempt.id}`} className="mt-3 inline-flex items-center gap-1 min-h-11 text-primary font-semibold">
        Open the review <Icon name="arrowRight" size={18} />
      </Link>
    </Card>
  );
}

function VideoRow({
  id,
  index,
  attempt,
  title,
  onChanged,
}: {
  id: string;
  index: number;
  attempt: Attempt;
  title: string;
  onChanged: () => Promise<void>;
}) {
  const [rec, setRec] = useState<Recording | null | "missing">(null);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const scenario = getScenario(attempt.scenarioId);
  const q = rec && rec !== "missing" ? rec.question : index;

  const load = async () => {
    setOpen(true);
    if (!rec) setRec((await getRecording(id)) ?? "missing");
  };

  const save = async () => {
    const r = rec && rec !== "missing" ? rec : await getRecording(id);
    if (!r) return setMsg("This video couldn’t be found.");
    if (await shareVideo(r.blob, videoFileName(title, r.question, r.mimeType))) setMsg("Saved. Look in Photos or Files.");
  };

  const remove = async () => {
    if (!confirm("Delete this video? This can’t be undone.")) return;
    await deleteRecording(id);
    await saveAttempt({ ...attempt, recordingIds: (attempt.recordingIds ?? []).filter((x) => x !== id) });
    await onChanged();
  };

  return (
    <div className="rounded-2xl border border-line p-3">
      <p className="text-sm font-semibold">
        <span className="text-primary mr-1">Q{q + 1}.</span>
        {scenario?.questions[q] ?? `Answer ${index + 1}`}
      </p>
      {open && rec === null && <div className="mt-3 aspect-[4/3] rounded-xl bg-surface-2 animate-pulse" />}
      {open && rec === "missing" && <p className="mt-2 text-sm text-ink-soft">This video is no longer on this phone.</p>}
      {open && rec && rec !== "missing" && <Player blob={rec.blob} />}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {!open && (
          <Button variant="secondary" icon="play" onClick={load}>
            Play
          </Button>
        )}
        <Button variant="secondary" icon="download" onClick={save}>
          Save to phone
        </Button>
        <Button variant="ghost" className="text-danger" onClick={remove} aria-label={`Delete video ${index + 1}`}>
          Delete
        </Button>
        {rec && rec !== "missing" && <span className="text-sm text-ink-faint ml-auto">{formatBytes(rec.blob.size)}</span>}
      </div>
      {msg && (
        <p role="status" className="mt-2 text-sm text-primary">
          {msg}
        </p>
      )}
    </div>
  );
}

function Player({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- object URLs must be created and revoked in an effect
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  if (!url) return null;
  return <video src={url} controls autoPlay playsInline className="mt-3 w-full rounded-xl bg-black aspect-[4/3]" aria-label="Recorded answer" />;
}
