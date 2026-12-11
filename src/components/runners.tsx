"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Scenario } from "@/content/types";
import { AnswerRecorder } from "@/lib/recorder";
import { wakeLockStatus } from "@/lib/use-wake-lock";
import { buildPhases } from "@/lib/timer";
import { useTimer } from "@/lib/use-timer";
import { Icon } from "./icons";
import { ScenarioPrompt } from "./scenario";
import { SessionShell } from "./session-shell";
import { Button, cx } from "./ui";

type Common = {
  scenario: Scenario;
  /** Header title, e.g. the scenario title or "Mock · 3 of 11". */
  title: string;
  reflectionSeconds: number;
  /** Timestamp from the click that started this runner. */
  startAt: number;
  onClose: () => void;
  /** Practice can pause; mocks follow the real test and can't. */
  allowPause?: boolean;
};

// ---------------------------------------------------------------- typed

export function TypedRunner({ onDone, ...p }: Common & { onDone: (answers: [string, string], typingSeconds?: number) => void }) {
  const phases = useMemo(() => buildPhases("typed", { reflectionSeconds: p.reflectionSeconds }), [p.reflectionSeconds]);
  const [answers, setAnswers] = useState<[string, string]>(["", ""]);
  const answersRef = useRef(answers);
  const finished = useRef(false);
  // Time spent in the typing phase (pauses excluded), for words-per-minute on the review.
  const answerLeft = useRef<{ total: number; left: number } | null>(null);

  const timer = useTimer(phases, p.startAt, (_ph, done) => {
    if (!done || finished.current) return;
    finished.current = true;
    navigator.vibrate?.(200);
    const t = answerLeft.current;
    setTimeout(() => onDone(answersRef.current, t ? Math.max(1, t.total - t.left) : undefined), 1200);
  });
  useEffect(() => {
    if (timer.phase?.kind === "answer" && !timer.done) answerLeft.current = { total: timer.phase.seconds, left: timer.remaining };
  }, [timer.phase, timer.remaining, timer.done]);

  useLeaveWarning(!timer.done);

  const answering = timer.phase?.kind === "answer" || timer.done;
  const low = answering && !timer.done && timer.remaining <= 30;

  return (
    <SessionShell
      title={p.title}
      onClose={p.onClose}
      timer={{ remaining: timer.remaining, total: timer.phase?.seconds ?? 1, done: timer.done, low }}
      footer={
        !timer.done && (
          <>
            {p.allowPause && (
              <Button
                variant="secondary"
                className="w-14 px-0 shrink-0"
                onClick={timer.paused ? timer.resume : timer.pause}
                aria-label={timer.paused ? "Resume" : "Pause (practice only)"}
              >
                <Icon name={timer.paused ? "play" : "pause"} />
              </Button>
            )}
            <Button size="lg" className="flex-1" onClick={timer.skip} aria-disabled={timer.settling || undefined} iconRight="arrowRight">
              {answering ? "I’m done" : "I’m ready"}
            </Button>
          </>
        )
      }
      footerNote={timer.paused ? "Paused. The real test can’t be paused." : undefined}
    >
      <div className="pt-6">
        <ScenarioPrompt scenario={p.scenario} className={answering ? "text-ink-soft" : ""} large={!answering} />
        {!answering && <ThinkCountdown seconds={timer.remaining} />}
        {answering && (
          <div className="mt-8 space-y-6 anim-rise">
            {p.scenario.questions.map((q, i) => (
              <label key={i} className="block">
                <span className="block font-semibold text-lg leading-snug">
                  <span className="text-primary mr-1">{i + 1}.</span> {q}
                </span>
                <textarea
                  value={answers[i]}
                  readOnly={timer.done}
                  onChange={(e) => {
                    const next = [...answers] as [string, string];
                    next[i] = e.target.value;
                    answersRef.current = next;
                    setAnswers(next);
                  }}
                  rows={6}
                  autoFocus={i === 0}
                  spellCheck={false}
                  autoCorrect="off"
                  className="mt-2 w-full rounded-2xl border border-line bg-surface p-4 text-[1.05rem] leading-relaxed outline-none focus:border-primary resize-y read-only:opacity-70"
                  aria-label={`Answer to question ${i + 1}`}
                />
                <span className="mt-1 block text-right text-sm text-ink-faint tabular-nums">{words(answers[i])} words</span>
              </label>
            ))}
            {timer.done && (
              <p className="text-center font-semibold text-primary anim-pop" role="status">
                Time’s up. Saving your answers…
              </p>
            )}
          </div>
        )}
      </div>
    </SessionShell>
  );
}

// ---------------------------------------------------------------- video

/** One recorded answer. An empty blob comes with `issue` saying why. */
export type VideoAnswer = { question: number; blob: Blob; mimeType: string; issue?: string };

/**
 * Video response, like the real test: optional think time, then each question
 * on its own with a 10-second countdown and 60 seconds of recording.
 * With `stream` null, it runs the same timings for answering out loud.
 */
export function VideoRunner({
  stream,
  onDone,
  nativeCamera = false,
  ...p
}: Common & {
  stream: MediaStream | null;
  /** Record each answer with the phone's own camera app instead of in the page (more reliable on iPhone). */
  nativeCamera?: boolean;
  onDone: (answers: VideoAnswer[], log: string[]) => void;
}) {
  const phases = useMemo(() => buildPhases("video", { reflectionSeconds: p.reflectionSeconds }), [p.reflectionSeconds]);
  const recorder = useRef<{ q: number; rec: AnswerRecorder } | null>(null);
  const results = useRef<Promise<VideoAnswer>[]>([]);
  const finished = useRef(false);
  // A step-by-step log, saved with the answer, so a failed video can be diagnosed from the review.
  const logLines = useRef<string[]>([]);
  const t0 = useRef(0);
  const log = (line: string) => {
    if (!t0.current) t0.current = Date.now();
    logLines.current.push(`${((Date.now() - t0.current) / 1000).toFixed(1)}s ${line}`);
  };
  const camState = () => {
    const v = stream?.getVideoTracks()[0];
    return v ? `camera ${v.readyState}${v.muted ? ", muted" : ""}` : "no camera";
  };
  useEffect(() => {
    if (!stream) return;
    const onVis = () => log(`screen ${document.visibilityState}`);
    const onHide = () => log("app left the screen");
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    const v = stream.getVideoTracks()[0];
    const onMute = () => log("camera paused by the phone");
    const onUnmute = () => log("camera resumed");
    const onEnded = () => log("camera switched off");
    v?.addEventListener("mute", onMute);
    v?.addEventListener("unmute", onUnmute);
    v?.addEventListener("ended", onEnded);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
      v?.removeEventListener("mute", onMute);
      v?.removeEventListener("unmute", onUnmute);
      v?.removeEventListener("ended", onEnded);
    };
  }, [stream]);

  // Clips from the phone's camera app, one per question. Each settles when a clip comes back, or as skipped at the end.
  const clips = useRef(new Map<number, { settle: (a: VideoAnswer) => void; settled: boolean }>());
  const [gotClip, setGotClip] = useState<Record<number, boolean>>({});
  const openedFor = useRef<number | null>(null);
  const expectClip = (q: number) => {
    if (clips.current.has(q)) return;
    let settle!: (a: VideoAnswer) => void;
    const promise = new Promise<VideoAnswer>((res) => (settle = res));
    const entry = { settle: (a: VideoAnswer) => !entry.settled && ((entry.settled = true), settle(a)), settled: false };
    clips.current.set(q, entry);
    results.current.push(promise);
  };
  const onClip = (q: number, file: File | undefined) => {
    if (!file || !file.size) return;
    log(`q${q + 1} clip from camera app: ${file.size} bytes, ${file.type || "no type"}`);
    expectClip(q);
    clips.current.get(q)!.settle({ question: q, blob: file, mimeType: file.type || "video/mp4" });
    setGotClip((g) => ({ ...g, [q]: true }));
  };
  /** At the end, questions with no clip yet get a short grace period once she's back in the app, then count as skipped. */
  const settleMissingClips = () => {
    const pending = [...clips.current.entries()].filter(([, c]) => !c.settled);
    if (!pending.length) return;
    const finish = () =>
      setTimeout(() => {
        for (const [q, c] of pending) c.settle({ question: q, blob: new Blob(), mimeType: "", issue: "no video came back from the camera" });
      }, 5_000);
    if (document.visibilityState === "visible") finish();
    else {
      const onVis = () => {
        if (document.visibilityState !== "visible") return;
        document.removeEventListener("visibilitychange", onVis);
        finish();
      };
      document.addEventListener("visibilitychange", onVis);
    }
  };

  const stopCurrent = () => {
    const cur = recorder.current;
    if (!cur) return;
    recorder.current = null;
    results.current.push(
      cur.rec.stop().then((blob) => ({ question: cur.q, blob, mimeType: cur.rec.mimeType, issue: blob.size ? undefined : cur.rec.issue })),
    );
  };

  const timer = useTimer(phases, p.startAt, (phase, done) => {
    if (stream || nativeCamera) log(`${done ? "finished" : `step: ${phase?.kind}${phase?.question != null ? ` q${phase.question + 1}` : ""}`} (${camState()}, screen ${document.visibilityState}, keep-awake ${wakeLockStatus})`);
    stopCurrent();
    if (done) {
      if (finished.current) return;
      finished.current = true;
      navigator.vibrate?.(200);
      if (nativeCamera) settleMissingClips();
      Promise.all(results.current).then((answers) => {
        if (stream || nativeCamera) log(`answers: ${answers.map((a) => `q${a.question + 1} ${a.blob.size} bytes`).join(", ") || "none"}`);
        onDone(answers, stream || nativeCamera ? logLines.current : []);
      });
      return;
    }
    if (phase?.kind === "record" && nativeCamera) expectClip(phase.question ?? 0);
    if (phase?.kind === "record" && stream) {
      const q = phase.question ?? 0;
      try {
        recorder.current = { q, rec: new AnswerRecorder(stream, MediaRecorder, (l) => log(`  q${q + 1} ${l}`)) };
      } catch (e) {
        recorder.current = null;
        const live = stream.getVideoTracks().some((t) => t.readyState === "live");
        const issue = live
          ? `recording couldn’t start (${(e as Error)?.name || "error"})`
          : "the camera had switched off before recording started";
        results.current.push(Promise.resolve({ question: q, blob: new Blob(), mimeType: "", issue }));
      }
    }
  });

  // Stop recording if the runner unmounts mid-answer.
  useEffect(() => () => stopCurrent(), []);  
  useLeaveWarning(!timer.done);

  const phase = timer.phase;
  const q = phase?.question ?? 0;
  const recording = phase?.kind === "record";
  const countdown = phase?.kind === "countdown";

  return (
    <SessionShell
      title={p.title}
      onClose={p.onClose}
      timer={
        recording || timer.done
          ? { remaining: timer.remaining, total: phase?.seconds ?? 1, done: timer.done, low: timer.remaining <= 10 }
          : phase?.kind === "reflect"
            ? { remaining: timer.remaining, total: phase.seconds, done: false }
            : undefined
      }
      footer={
        !timer.done &&
        !countdown && (
          <Button size="lg" className="flex-1" onClick={timer.skip} aria-disabled={timer.settling || undefined} iconRight="arrowRight" variant={recording ? "secondary" : "primary"}>
            {recording ? (q === 0 ? "Finish, next question" : "Finish answer") : "I’m ready"}
          </Button>
        )
      }
    >
      <div className="pt-6">
        {/* Always mounted, so a clip that comes back after the timer moved on still reaches the right question. */}
        {nativeCamera && (
          <input
            id={NATIVE_INPUT_ID}
            type="file"
            accept="video/*"
            capture="user"
            className="sr-only"
            tabIndex={-1}
            aria-label="Record answer with the camera"
            data-testid="native-camera-input"
            onChange={(e) => {
              const forQ = openedFor.current ?? q;
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file?.size) return;
              onClip(forQ, file);
              // Back with the clip while that answer is still on screen: move straight on.
              if (recording && forQ === q) timer.skip();
            }}
          />
        )}
        {phase?.kind === "reflect" && (
          <>
            <ScenarioPrompt scenario={p.scenario} large />
            <ThinkCountdown seconds={timer.remaining} />
            {/* Keep the camera feeding a preview while she reads: iPhone can stall a camera nobody is watching. */}
            {stream && <CameraPreview stream={stream} className="!mt-0 fixed bottom-0 left-0 size-px opacity-0 pointer-events-none" />}
          </>
        )}

        {(countdown || recording) && (
          <div className="anim-rise">
            {p.scenario.role && <p className="text-sm font-semibold text-primary">{p.scenario.role}</p>}
            <p className="mt-1 text-sm font-semibold text-ink-soft">Question {q + 1} of 2</p>
            <h2 className="mt-1 text-2xl font-semibold leading-snug">{p.scenario.questions[q]}</h2>
            {nativeCamera ? (
              <NativeCameraBox q={q} recording={recording} got={!!gotClip[q]} onOpen={() => (openedFor.current = q)} />
            ) : (
              <CameraPreview stream={stream} recording={recording} />
            )}
            {countdown && (
              <p className="mt-4 text-center text-ink-soft" aria-live="polite">
                Recording starts in <span className="font-display text-3xl font-semibold text-ink tabular-nums">{timer.remaining}</span>
              </p>
            )}
            {recording && !nativeCamera && (
              <p className="mt-4 text-center font-semibold flex items-center justify-center gap-2" role="status">
                <span className="size-3 rounded-full bg-danger animate-pulse" />
                {stream ? "Recording" : "Answer out loud"}
              </p>
            )}
          </div>
        )}

        {timer.done && (
          <p className="pt-16 text-center font-semibold text-primary anim-pop" role="status">
            {stream || nativeCamera ? "Done. Saving your recordings…" : "Done."}
          </p>
        )}
      </div>
    </SessionShell>
  );
}

/** Shows the button that opens the phone's own camera app (the input itself lives in VideoRunner), and when the clip is back. */
function NativeCameraBox({ q, recording, got, onOpen }: { q: number; recording: boolean; got: boolean; onOpen: () => void }) {
  if (!recording)
    return (
      <div className="mt-5 rounded-3xl bg-surface-2 p-6 text-center text-ink-soft">
        <p>When the countdown ends, tap Record and your camera will open. Tap Use Video when you’re done.</p>
      </div>
    );
  return (
    <div className="mt-5 rounded-3xl border-2 border-danger/60 p-5 text-center">
      {got ? (
        <p className="font-semibold text-primary flex items-center justify-center gap-2" role="status">
          <Icon name="check" /> Answer {q + 1} saved
        </p>
      ) : (
        <label htmlFor={NATIVE_INPUT_ID} onClick={onOpen} className="flex flex-col items-center gap-2 cursor-pointer">
          <span className="inline-flex items-center gap-2 min-h-14 px-6 rounded-full bg-danger text-white font-semibold text-lg">
            <span className="size-3 rounded-full bg-white" /> Record your answer
          </span>
          <span className="text-sm text-ink-soft">Opens your camera. Answer, then tap Use Video.</span>
        </label>
      )}
    </div>
  );
}

const NATIVE_INPUT_ID = "native-camera-input";

export function CameraPreview({ stream, recording, className }: { stream: MediaStream | null; recording?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.srcObject !== stream) el.srcObject = stream;
    // Disconnect cleanly when this preview goes away: a dropped preview still tied to the camera can disturb it on iPhone.
    return () => {
      if (el) {
        el.pause();
        el.srcObject = null;
      }
    };
  }, [stream]);
  if (!stream) {
    return (
      <div className={cx("mt-5 aspect-[4/3] rounded-3xl bg-surface-2 grid place-items-center text-ink-soft", className)}>
        <span className="flex flex-col items-center gap-2">
          <Icon name="communication" size={32} />
          No camera: say your answer out loud
        </span>
      </div>
    );
  }
  return (
    <div
      className={cx(
        "mt-5 aspect-[4/3] rounded-3xl overflow-hidden bg-black ring-4 transition-colors",
        recording ? "ring-danger/70" : "ring-transparent",
        className,
      )}
    >
      {/* Muted preview so you don't hear yourself; recording still captures audio. */}
      <video ref={ref} autoPlay muted playsInline className="size-full object-cover -scale-x-100" aria-label="Camera preview" />
    </div>
  );
}

function ThinkCountdown({ seconds }: { seconds: number }) {
  return (
    <div className="mt-10 flex flex-col items-center text-center anim-rise">
      <p className="text-ink-soft">Take a moment to think</p>
      <p className="font-display text-6xl font-semibold tabular-nums mt-1">{seconds}</p>
    </div>
  );
}

function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [active]);
}

function words(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}
