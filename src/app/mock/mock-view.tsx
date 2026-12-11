"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import {
  CameraPreview,
  TypedRunner,
  VideoRunner,
  type VideoAnswer,
} from "@/components/runners";
import { SessionShell } from "@/components/session-shell";
import {
  Button,
  ButtonLink,
  Card,
  Chip,
  Eyebrow,
  LeafBurst,
  Spinner,
  cx,
} from "@/components/ui";
import { CASPER, LAST_CHECKED } from "@/config/casper";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { uid, type Attempt } from "@/lib/db";
import { afterItem, pickMock, type MockItem } from "@/lib/mock";
import {
  explainCameraError,
  startCamera,
  stopStream,
  type CameraError,
} from "@/lib/recorder";
import { saveVideos } from "@/lib/save-videos";
import { useApp } from "@/lib/store";
import type { Phase } from "@/lib/timer";
import { useTimer } from "@/lib/use-timer";

type Stage =
  | { type: "intro" }
  | { type: "item"; index: number; startAt: number }
  | {
      type: "break";
      seconds: number;
      label: string;
      next: number;
      startAt: number;
    }
  | { type: "done" };

type Camera =
  | { state: "off" }
  | { state: "starting" }
  | { state: "on"; stream: MediaStream }
  | { state: "error"; error: CameraError }
  | { state: "aloud" }
  | { state: "native" };

export function MockView() {
  const router = useRouter();
  const app = useApp();
  const [mockId] = useState(uid);
  const [items, setItems] = useState<MockItem[] | null>(null);
  const [stage, setStage] = useState<Stage>({ type: "intro" });
  const [breaksOn, setBreaksOn] = useState(true);
  const [camera, setCamera] = useState<Camera>({ state: "off" });
  const [saved, setSaved] = useState<Attempt[]>([]);

  const stream = camera.state === "on" ? camera.stream : null;
  useEffect(() => () => stopStream(stream), [stream]);

  if (!app.ready) return <Spinner />;
  const list = items ?? [];

  const close = () => {
    if (
      stage.type === "intro" ||
      stage.type === "done" ||
      confirm("Leave the mock? Scenarios you’ve finished are saved.")
    )
      router.push("/practice");
  };

  const next = (index: number) => {
    const n = afterItem(index, list.length, breaksOn);
    if (index === CASPER.video.scenarios - 1) stopStream(stream); // video section over
    if (n.type === "item")
      setStage({ type: "item", index: n.index, startAt: Date.now() });
    else if (n.type === "break")
      setStage({
        type: "break",
        seconds: n.seconds,
        label: n.label,
        next: index + 1,
        startAt: Date.now(),
      });
    else setStage({ type: "done" });
  };

  const record = (
    index: number,
    data: {
      answers?: [string, string];
      typingSeconds?: number;
      videos?: VideoAnswer[];
      log?: string[];
    },
    startAt: number,
  ) => {
    const item = list[index];
    void (async () => {
      const id = uid();
      const {
        recordingIds,
        issue: videoIssue,
        log: videoLog,
      } = await saveVideos(id, data.videos ?? [], data.log);
      const a: Attempt = {
        id,
        scenarioId: item.scenario.id,
        mode: item.kind,
        createdAt: startAt,
        answers: data.answers,
        typingSeconds: data.typingSeconds,
        recordingIds: item.kind === "video" ? recordingIds : undefined,
        videoIssue,
        videoLog,
        mockId,
      };
      await app.saveAttempt(a);
      setSaved((s) => [...s, a]);
    })();
    next(index);
  };

  if (stage.type === "item") {
    const item = list[stage.index];
    const common = {
      scenario: item.scenario,
      title: `Mock · ${stage.index + 1} of ${list.length} · ${item.kind === "video" ? "Video" : "Typed"}`,
      reflectionSeconds: CASPER.reflectionSeconds,
      startAt: stage.startAt,
      onClose: close,
      allowPause: false,
    };
    return item.kind === "video" ? (
      <VideoRunner
        key={stage.index}
        {...common}
        stream={stream}
        nativeCamera={camera.state === "native"}
        onDone={(videos, log) =>
          record(stage.index, { videos, log }, stage.startAt)
        }
      />
    ) : (
      <TypedRunner
        key={stage.index}
        {...common}
        onDone={(answers, typingSeconds) =>
          record(stage.index, { answers, typingSeconds }, stage.startAt)
        }
      />
    );
  }

  if (stage.type === "break") {
    return (
      <BreakScreen
        key={stage.next}
        seconds={stage.seconds}
        label={stage.label}
        startAt={stage.startAt}
        nextLabel={`Scenario ${stage.next + 1} of ${list.length} (${list[stage.next].kind})`}
        onClose={close}
        onDone={() =>
          setStage({ type: "item", index: stage.next, startAt: Date.now() })
        }
      />
    );
  }

  if (stage.type === "done") {
    return <MockDone mockId={mockId} items={list} saved={saved} />;
  }

  // ---- intro
  const cameraReady = camera.state === "on" || camera.state === "aloud" || camera.state === "native";
  return (
    <SessionShell
      title="Full mock"
      onClose={close}
      footer={
        <Button
          size="lg"
          icon="play"
          disabled={!cameraReady}
          onClick={() => {
            setItems(pickMock(ALL_SCENARIOS, app.cards));
            setStage({ type: "item", index: 0, startAt: Date.now() });
          }}
        >
          Start the mock
        </Button>
      }
    >
      <div className="pt-6 anim-rise">
        <Pip size={84} mood="think" />
        <h1 className="mt-4 text-3xl font-semibold">A full practice run</h1>
        <p className="mt-2 text-ink-soft">
          Same shape as the real Casper ({CASPER.cycle} format, checked{" "}
          {LAST_CHECKED}). Find a quiet spot. About {CASPER.totalMinutes.min}–
          {CASPER.totalMinutes.max} minutes.
        </p>

        <Card className="mt-5 p-5">
          <ol className="space-y-3">
            <MockRow
              n={1}
              title={`${CASPER.video.scenarios} video scenarios`}
              sub={`${CASPER.video.secondsPerQuestion}s per answer, one question at a time`}
            />
            <MockRow
              n={2}
              title="Optional break"
              sub={`${CASPER.breaks.afterVideoSeconds / 60} minutes`}
              muted={!breaksOn}
            />
            <MockRow
              n={3}
              title={`${CASPER.breaks.midTypedAfterScenario} typed scenarios`}
              sub="3:30 for both questions"
            />
            <MockRow
              n={4}
              title="Optional break"
              sub={`${CASPER.breaks.midTypedSeconds / 60} minutes`}
              muted={!breaksOn}
            />
            <MockRow
              n={5}
              title={`${CASPER.typed.scenarios - CASPER.breaks.midTypedAfterScenario} more typed scenarios`}
              sub="Then you review each one"
            />
          </ol>
          <label className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">
            <span>Include the optional breaks</span>
            <input
              type="checkbox"
              checked={breaksOn}
              onChange={(e) => setBreaksOn(e.target.checked)}
              className="size-6 accent-[var(--primary)]"
            />
          </label>
        </Card>

        <Card className="mt-4 p-4 bg-accent-tint border-transparent text-accent-ink text-[0.95rem]">
          On the real day: a computer with Chrome or Firefox, webcam and mic on,
          no phones or speech-to-text. For the most realistic mock, use a
          laptop. There’s no pause.
        </Card>

        {
          <div className="mt-4">
            <Eyebrow>Camera for the video section</Eyebrow>
            {camera.state === "on" ? (
              <CameraPreview stream={camera.stream} className="mt-2" />
            ) : camera.state === "native" ? (
              <p className="mt-2 text-ink-soft" data-testid="native-camera-note">
                For each answer, tap Record your answer. Your camera opens:
                answer, then tap Use Video.
              </p>
            ) : camera.state === "aloud" ? (
              <p className="mt-2 text-ink-soft">
                You’ll answer the video section out loud without recording.
              </p>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                {camera.state === "error" && (
                  <p className="text-danger" role="alert">
                    {explainCameraError(camera.error)}
                  </p>
                )}
                <Button
                  icon="play"
                  disabled={camera.state === "starting"}
                  onClick={async () => {
                    setCamera({ state: "starting" });
                    const r = await startCamera();
                    setCamera(
                      "stream" in r
                        ? { state: "on", stream: r.stream }
                        : { state: "error", error: r.error },
                    );
                  }}
                >
                  {camera.state === "starting"
                    ? "Starting camera…"
                    : "Turn on camera"}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setCamera({ state: "native" })}
                >
                  Use the phone’s camera app (best on iPhone)
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setCamera({ state: "aloud" })}
                >
                  Answer out loud without recording
                </Button>
              </div>
            )}
          </div>
        }
      </div>
    </SessionShell>
  );
}

function MockRow({
  n,
  title,
  sub,
  muted,
}: {
  n: number;
  title: string;
  sub: string;
  muted?: boolean;
}) {
  return (
    <li
      className={cx(
        "flex gap-3 items-start",
        muted && "opacity-40 line-through",
      )}
    >
      <span className="size-7 shrink-0 rounded-full border-2 border-primary text-primary grid place-items-center text-sm font-bold">
        {n}
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="text-sm text-ink-soft">{sub}</span>
      </span>
    </li>
  );
}

function BreakScreen({
  seconds,
  label,
  startAt,
  nextLabel,
  onClose,
  onDone,
}: {
  seconds: number;
  label: string;
  startAt: number;
  nextLabel: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const phases = useMemo<Phase[]>(
    () => [{ kind: "break", seconds, skippable: true, label }],
    [seconds, label],
  );
  const fired = useRef(false);
  const timer = useTimer(phases, startAt, (_p, done) => {
    if (done && !fired.current) {
      fired.current = true;
      onDone();
    }
  });
  const m = Math.floor(timer.remaining / 60);
  const s = timer.remaining % 60;
  return (
    <SessionShell
      title={label}
      onClose={onClose}
      footer={
        <Button
          size="lg"
          onClick={timer.skip}
          aria-disabled={timer.settling || undefined}
          iconRight="arrowRight"
        >
          Skip break, keep going
        </Button>
      }
    >
      <div className="pt-12 flex flex-col items-center text-center anim-rise">
        <Pip size={110} mood="rest" />
        <h1 className="mt-6 text-3xl font-semibold">
          Stretch, sip some water.
        </h1>
        <p className="mt-2 text-ink-soft">
          This break is optional, just like the real test.
        </p>
        <p
          className="mt-8 font-display text-6xl font-semibold tabular-nums"
          data-testid="break-timer"
        >
          {m}:{String(s).padStart(2, "0")}
        </p>
        <p className="mt-6 text-ink-soft">Up next: {nextLabel}</p>
      </div>
    </SessionShell>
  );
}

function MockDone({
  mockId,
  items,
  saved,
}: {
  mockId: string;
  items: MockItem[];
  saved: Attempt[];
}) {
  // Saves run in the background; wait until every scenario has been stored.
  if (saved.length < items.length) return <Spinner />;
  const byScenario = new Map(
    saved.filter((a) => a.mockId === mockId).map((a) => [a.scenarioId, a]),
  );
  return (
    <main className="mx-auto max-w-xl px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-16">
      <LeafBurst show />
      <div className="flex flex-col items-center text-center">
        <Pip size={120} mood="cheer" className="anim-pop" />
        <h1 className="mt-5 text-4xl font-semibold">Full mock done!</h1>
        <p className="mt-2 text-lg text-ink-soft">
          That’s the whole test, start to finish. Seriously impressive.
        </p>
      </div>
      <h2 className="mt-10 text-2xl font-semibold">Review each one</h2>
      <p className="text-ink-soft">
        Rate yourself while it’s fresh. Unrated ones are saved and wait in
        Progress.
      </p>
      <ul className="mt-4 space-y-3">
        {items.map((it, i) => {
          const a = byScenario.get(it.scenario.id);
          return (
            <li key={it.scenario.id}>
              <Link
                href={a ? `/review?attempt=${a.id}` : "#"}
                aria-disabled={!a}
              >
                <Card className="p-4 flex items-center gap-3 hover:border-ink-faint transition-colors">
                  <span className="size-8 shrink-0 rounded-full bg-surface-2 grid place-items-center text-sm font-semibold">
                    {i + 1}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold truncate">
                      {it.scenario.title}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {it.kind === "video" ? "Video" : "Typed"}
                    </span>
                  </span>
                  {a ? <Chip tone="honey">Rate</Chip> : <Chip>Not saved</Chip>}
                  <Icon
                    name="arrowRight"
                    size={18}
                    className="text-ink-faint"
                  />
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
      <ButtonLink href="/" size="lg" className="mt-8">
        Back home
      </ButtonLink>
    </main>
  );
}
