"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AspectIcon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { CameraPreview, TypedRunner, VideoRunner, type VideoAnswer } from "@/components/runners";
import { MadeUpNote, ScenarioMeta } from "@/components/scenario";
import { SessionShell } from "@/components/session-shell";
import { Button, ButtonLink, Card, Eyebrow, cx } from "@/components/ui";
import { CASPER } from "@/config/casper";
import { LESSON_BY_ASPECT } from "@/content/lessons";
import { getScenario } from "@/content/scenarios";
import { ASPECT_LABEL } from "@/content/types";
import { saveRecording, uid } from "@/lib/db";
import { explainCameraError, startCamera, stopStream, type CameraError } from "@/lib/recorder";
import { focusAspect } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { formatClock } from "@/lib/timer";

type Step = "tip" | "brief" | "run" | "saving";
type Mode = "typed" | "video";
type Camera = { state: "off" } | { state: "starting" } | { state: "on"; stream: MediaStream } | { state: "error"; error: CameraError } | { state: "aloud" };

export function SessionView({ scenarioId }: { scenarioId: string }) {
  const scenario = getScenario(scenarioId)!;
  const params = useSearchParams();
  const today = params.get("today") === "1";
  const redoOf = params.get("redo") ?? undefined;
  const router = useRouter();
  const { settings, stats, saveAttempt } = useApp();

  const [step, setStep] = useState<Step>(today ? "tip" : "brief");
  const [mode, setMode] = useState<Mode>(params.get("mode") === "video" ? "video" : "typed");
  const [camera, setCamera] = useState<Camera>({ state: "off" });
  const [startAt, setStartAt] = useState(0);
  const savedId = useRef<string | null>(null);
  const [savedAttempt, setSavedAttempt] = useState<string | null>(null);

  const stream = camera.state === "on" ? camera.stream : null;
  // Turn the camera off when leaving.
  useEffect(() => () => stopStream(stream), [stream]);

  const close = () => {
    if (step !== "run" || confirm("Leave this scenario? Your answers won’t be saved.")) router.back();
  };

  const save = async (data: { answers?: [string, string]; videos?: VideoAnswer[] }) => {
    if (savedId.current) return;
    const id = uid();
    savedId.current = id;
    setStep("saving");
    const recordingIds: string[] = [];
    for (const v of data.videos ?? []) {
      const rid = uid();
      try {
        await saveRecording({ id: rid, attemptId: id, question: v.question, blob: v.blob, mimeType: v.mimeType, createdAt: Date.now() });
        recordingIds.push(rid);
      } catch {
        // Storage full or blocked: keep the attempt, without this video.
      }
    }
    stopStream(stream);
    await saveAttempt({
      id,
      scenarioId,
      mode,
      createdAt: startAt || Date.now(),
      answers: data.answers,
      recordingIds: mode === "video" ? recordingIds : undefined,
      redoOf,
    });
    setSavedAttempt(id);
    router.replace(`/review?attempt=${id}${today ? "&today=1" : ""}`);
  };

  if (step === "run") {
    const common = {
      scenario,
      title: scenario.title,
      reflectionSeconds: settings.reflectionSeconds,
      startAt,
      onClose: close,
      allowPause: true,
    };
    return mode === "typed" ? (
      <TypedRunner {...common} onDone={(answers) => save({ answers })} />
    ) : (
      <VideoRunner {...common} stream={stream} onDone={(videos) => save({ videos })} />
    );
  }

  const focus = focusAspect(stats);
  const ready = mode === "typed" || camera.state === "on" || camera.state === "aloud";

  return (
    <SessionShell
      title={scenario.title}
      onClose={close}
      footer={
        step === "tip" ? (
          <Button size="lg" onClick={() => setStep("brief")} iconRight="arrowRight">
            Got it
          </Button>
        ) : step === "brief" ? (
          <Button
            size="lg"
            icon="play"
            disabled={!ready}
            onClick={() => {
              setStartAt(Date.now());
              setStep("run");
            }}
          >
            Start the clock
          </Button>
        ) : undefined
      }
    >
      {step === "tip" && (
        <div className="pt-8 anim-rise">
          <Pip size={88} mood="think" className="anim-bob" />
          <Eyebrow className="mt-6">Step 1 of 3 · Quick tip</Eyebrow>
          <h1 className="mt-1 text-3xl font-semibold flex items-center gap-3">
            <AspectIcon aspect={focus} className="text-primary" size={28} />
            {ASPECT_LABEL[focus]}
          </h1>
          <p className="mt-4 text-xl leading-relaxed">{LESSON_BY_ASPECT[focus].quickTip}</p>
          <p className="mt-6 text-ink-soft">Keep it in mind for the next scenario.</p>
        </div>
      )}

      {step === "brief" && (
        <div className="pt-6 anim-rise">
          {today && <Eyebrow>Step 2 of 3 · Scenario</Eyebrow>}
          <h1 className="mt-1 text-3xl font-semibold">{scenario.title}</h1>
          <div className="mt-3">
            <ScenarioMeta scenario={scenario} />
          </div>

          <div className="mt-6 grid grid-cols-2 rounded-full bg-surface-2 p-1" role="radiogroup" aria-label="Response type">
            {(["typed", "video"] as const).map((m) => (
              <button
                key={m}
                role="radio"
                aria-checked={mode === m}
                onClick={() => setMode(m)}
                className={cx("h-11 rounded-full font-semibold", mode === m ? "bg-surface shadow-soft" : "text-ink-soft")}
              >
                {m === "typed" ? "Typed" : "Video"}
              </button>
            ))}
          </div>

          <Card className="mt-4 p-5">
            <Eyebrow>How this works</Eyebrow>
            {mode === "typed" ? (
              <ul className="mt-2 space-y-1.5 text-ink-soft">
                <li>• {settings.reflectionSeconds} seconds to read and think (skip if you’re ready).</li>
                <li>
                  • Then {formatClock(CASPER.typed.secondsPerScenario)} to type answers to <strong className="text-ink">both</strong> questions,
                  same as the real test.
                </li>
                <li>• Typos don’t matter. Your thinking does.</li>
              </ul>
            ) : (
              <ul className="mt-2 space-y-1.5 text-ink-soft">
                <li>• {settings.reflectionSeconds} seconds to read and think.</li>
                <li>
                  • Then each question on its own: a {CASPER.video.countdownSeconds}-second countdown, then{" "}
                  {CASPER.video.secondsPerQuestion} seconds to answer on camera.
                </li>
                <li>• Videos stay on this phone. You can replay or delete them after.</li>
              </ul>
            )}
          </Card>

          {mode === "video" && (
            <div className="mt-4">
              {camera.state === "on" ? (
                <CameraPreview stream={camera.stream} />
              ) : camera.state === "aloud" ? (
                <CameraPreview stream={null} />
              ) : (
                <Card className="p-5">
                  {camera.state === "error" && (
                    <p className="text-danger mb-3" role="alert">
                      {explainCameraError(camera.error)}
                    </p>
                  )}
                  <div className="flex flex-col gap-2">
                    <Button
                      icon="play"
                      disabled={camera.state === "starting"}
                      onClick={async () => {
                        setCamera({ state: "starting" });
                        const r = await startCamera();
                        setCamera("stream" in r ? { state: "on", stream: r.stream } : { state: "error", error: r.error });
                      }}
                    >
                      {camera.state === "starting" ? "Starting camera…" : "Turn on camera"}
                    </Button>
                    <Button variant="ghost" onClick={() => setCamera({ state: "aloud" })}>
                      Answer out loud without recording
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          )}
          <div className="mt-4">
            <MadeUpNote />
          </div>
        </div>
      )}

      {step === "saving" && (
        <div className="pt-16 flex flex-col items-center text-center anim-rise">
          <Pip size={96} mood="cheer" />
          <p className="mt-4 text-xl font-semibold">{savedAttempt ? "This one’s saved." : "Saving…"}</p>
          {savedAttempt && (
            <div className="mt-6 flex gap-3">
              <ButtonLink href={`/review?attempt=${savedAttempt}`} variant="secondary">
                See review
              </ButtonLink>
              <ButtonLink href={`/session/${scenarioId}`}>Try again</ButtonLink>
            </div>
          )}
        </div>
      )}
    </SessionShell>
  );
}
