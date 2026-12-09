"use client";

import { DigDeeper } from "@/components/dig-deeper";
import { useWakeLock } from "@/lib/use-wake-lock";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AspectIcon, Icon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { ScenarioPrompt } from "@/components/scenario";
import { SessionShell } from "@/components/session-shell";
import { Button, Card, Eyebrow, Spinner, cx } from "@/components/ui";
import { RATING_LABELS, ratingMeaning } from "@/content/rating";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { ASPECT_LABEL, type Aspect, type Scenario } from "@/content/types";
import { uid } from "@/lib/db";
import { promptForSpeech, speak, speechSupported, stopSpeaking, testVoice } from "@/lib/speech";
import { pickNext } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { buildPhases, formatClock } from "@/lib/timer";
import { useTimer } from "@/lib/use-timer";


type Players = [string, string];
type Stage =
  | { kind: "setup" }
  | { kind: "handover"; scenario: Scenario }
  | { kind: "run"; scenario: Scenario; startAt: number }
  | { kind: "feedback"; scenario: Scenario };

/**
 * Drive & hike: two players, no typing, everything read aloud.
 * Player 0 is the person preparing (their ratings feed progress); roles swap each round.
 */
export function DriveView() {
  useWakeLock();
  const router = useRouter();
  const { ready, profile, settings, cards, stats, saveAttempt } = useApp();
  const [players, setPlayers] = useState<Players | null>(null);
  const [answerer, setAnswerer] = useState<0 | 1>(0);
  const [aloud, setAloud] = useState(true);
  const [stage, setStage] = useState<Stage>({ kind: "setup" });
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => () => stopSpeaking(), []);

  if (!ready) return <Spinner />;
  const names: Players = players ?? [profile?.name || "You", "Co-pilot"];
  const feedbacker = (answerer === 0 ? 1 : 0) as 0 | 1;
  const say = (text: string) => (aloud ? speak(text) : Promise.resolve());

  const nextScenario = (now: number) => {
    const seen = new Set(done);
    return (
      pickNext(ALL_SCENARIOS, cards, stats, now, seen) ??
      ALL_SCENARIOS[Math.floor(Math.random() * ALL_SCENARIOS.length)]
    );
  };

  const close = () => {
    if (stage.kind === "setup" || confirm("Stop Drive & hike?")) {
      stopSpeaking();
      router.back();
    }
  };

  if (stage.kind === "setup") {
    return (
      <Setup
        names={names}
        aloud={aloud}
        onClose={close}
        onStart={(n, a) => {
          setPlayers(n);
          setAloud(a);
          setStage({ kind: "handover", scenario: nextScenario(Date.now()) });
        }}
      />
    );
  }

  if (stage.kind === "handover") {
    return (
      <SessionShell
        title="Drive & hike"
        onClose={close}
        footer={
          <div className="w-full space-y-3">
            <Button
              size="xl"
              icon={aloud ? "volume" : "play"}
              onClick={() => {
                // Starting speech from the tap lets iPhone Safari keep speaking later.
                say(`${promptForSpeech(stage.scenario.role, stage.scenario.prompt)} Take a moment to think.`);
                setStage({ kind: "run", scenario: stage.scenario, startAt: Date.now() });
              }}
            >
              {aloud ? "Read it out" : "Start"}
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setStage({ kind: "handover", scenario: nextScenario(Date.now() + done.length + 1) })}
              data-testid="different-scenario"
            >
              Different scenario
            </Button>
          </div>
        }
      >
        <div className="pt-10 text-center">
          <Pip mood="cheer" size={96} className="mx-auto" />
          <p className="mt-6 text-ink-soft text-lg">Round {done.length + 1}</p>
          <h1 className="mt-2 font-display text-4xl font-semibold leading-tight">
            {names[answerer]} answers.
            <br />
            <span className="text-primary">{names[feedbacker]}</span> gives feedback.
          </h1>
          <p className="mt-6 text-lg text-ink-soft">
            {names[feedbacker]} holds the phone. Next up: <strong className="text-ink">{stage.scenario.title}</strong>
          </p>
        </div>
      </SessionShell>
    );
  }

  if (stage.kind === "run") {
    return (
      <Run
        key={stage.startAt}
        scenario={stage.scenario}
        startAt={stage.startAt}
        reflectionSeconds={settings.reflectionSeconds}
        say={say}
        answererName={names[answerer]}
        onClose={close}
        onDone={() => {
          stopSpeaking();
          setStage({ kind: "feedback", scenario: stage.scenario });
        }}
      />
    );
  }

  return (
    <Feedback
      scenario={stage.scenario}
      answererName={names[answerer]}
      feedbackerName={names[feedbacker]}
      counts={answerer === 0}
      onClose={close}
      onNext={async (ratings, notes) => {
        stopSpeaking();
        if (answerer === 0 && ratings) {
          await saveAttempt({
            id: uid(),
            scenarioId: stage.scenario.id,
            mode: "drive",
            createdAt: Date.now(),
            ratings,
            partnerNotes: notes.trim() || undefined,
          });
        }
        const nextDone = [...done, stage.scenario.id];
        setDone(nextDone);
        setAnswerer(feedbacker);
        const seen = new Set(nextDone);
        setStage({
          kind: "handover",
          scenario:
            pickNext(ALL_SCENARIOS, cards, stats, Date.now(), seen) ??
            ALL_SCENARIOS[nextDone.length % ALL_SCENARIOS.length],
        });
      }}
    />
  );
}

// ---------------------------------------------------------------- setup

function Setup({
  names,
  aloud,
  onStart,
  onClose,
}: {
  names: Players;
  aloud: boolean;
  onStart: (names: Players, aloud: boolean) => void;
  onClose: () => void;
}) {
  const [a, setA] = useState(names[0]);
  const [b, setB] = useState(names[1]);
  const [readAloud, setReadAloud] = useState(aloud);
  const canSpeak = speechSupported();
  const [voice, setVoice] = useState<"idle" | "testing" | "ok" | "failed">("idle");

  return (
    <SessionShell
      title="Drive & hike"
      onClose={onClose}
      footer={
        <Button size="xl" onClick={() => onStart([a.trim() || "You", b.trim() || "Co-pilot"], readAloud && canSpeak)} iconRight="arrowRight">
          Let’s go
        </Button>
      }
    >
      <div className="pt-6">
        <h1 className="font-display text-4xl font-semibold leading-tight">Practise together, out loud.</h1>
        <p className="mt-3 text-lg text-ink-soft">
          One of you answers, the other listens and gives feedback. Swap each round. Works with no signal.
        </p>

        <Card className="mt-6 p-5 flex gap-4 items-start bg-accent-tint border-transparent">
          <Icon name="drive" className="shrink-0 mt-0.5 text-accent-ink" />
          <p className="text-accent-ink">
            <strong>The passenger holds the phone.</strong> If you’re driving, just listen and talk. Don’t touch or look at the screen.
          </p>
        </Card>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="font-semibold">Preparing for Casper</span>
            <input
              value={a}
              onChange={(e) => setA(e.target.value)}
              className="mt-1.5 w-full h-14 rounded-2xl border border-line bg-surface px-4 text-lg outline-none focus:border-primary"
            />
            <span className="mt-1 block text-sm text-ink-soft">Only this person’s rounds count towards progress.</span>
          </label>
          <label className="block">
            <span className="font-semibold">Practice partner</span>
            <input
              value={b}
              onChange={(e) => setB(e.target.value)}
              className="mt-1.5 w-full h-14 rounded-2xl border border-line bg-surface px-4 text-lg outline-none focus:border-primary"
            />
          </label>
          <label className="flex items-center gap-4 min-h-14 rounded-2xl border border-line bg-surface px-4">
            <input
              type="checkbox"
              checked={readAloud && canSpeak}
              disabled={!canSpeak}
              onChange={(e) => setReadAloud(e.target.checked)}
              className="size-6 accent-[var(--color-primary)]"
            />
            <span className="flex-1">
              <span className="font-semibold block">Read scenarios aloud</span>
              <span className="text-sm text-ink-soft">
                {canSpeak ? "Uses your phone’s built-in voice. Turn the volume up." : "This browser can’t read aloud."}
              </span>
            </span>
          </label>
          {canSpeak && (
            <div className="rounded-2xl border border-line bg-surface p-4">
              <Button
                variant="secondary"
                icon="volume"
                className="w-full"
                disabled={voice === "testing"}
                onClick={async () => {
                  setVoice("testing");
                  setVoice((await testVoice()) ? "ok" : "failed");
                }}
              >
                {voice === "testing" ? "Listening…" : "Test the voice"}
              </Button>
              <p className="mt-3 text-sm text-ink-soft" role="status" data-testid="voice-status">
                {voice === "failed"
                  ? "Your phone didn’t start speaking. Check the volume, then try again. If it still won’t, turn reading off and read the questions out yourself."
                  : voice === "ok"
                    ? "Can’t hear it? Turn the volume up. On iPhone, make sure the side switch isn’t on silent: it mutes this voice."
                    : "Tap to check before you set off. On iPhone, silent mode mutes the voice."}
              </p>
            </div>
          )}
        </div>
      </div>
    </SessionShell>
  );
}

// ---------------------------------------------------------------- run

function Run({
  scenario,
  startAt,
  reflectionSeconds,
  say,
  answererName,
  onClose,
  onDone,
}: {
  scenario: Scenario;
  startAt: number;
  reflectionSeconds: number;
  say: (t: string) => Promise<void>;
  answererName: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const phases = useMemo(() => buildPhases("drive", { reflectionSeconds }), [reflectionSeconds]);
  const finished = useRef(false);
  const timer = useTimer(phases, startAt, (phase, done) => {
    if (done) {
      if (!finished.current) {
        finished.current = true;
        // Don’t wait long on speech: some browsers never report it finished.
        Promise.race([say("Time. Nice work."), new Promise((r) => setTimeout(r, 2500))]).then(onDone);
      }
      return;
    }
    if (phase?.kind === "answer" && phase.question !== undefined) {
      say(`Question ${phase.question + 1}. ${scenario.questions[phase.question]}`);
    }
  });

  const phase = timer.phase;
  const q = phase?.kind === "answer" ? phase.question! : null;
  const total = phase?.seconds ?? 1;

  return (
    <SessionShell
      title={q === null ? "Thinking time" : `Question ${q + 1} of 2`}
      onClose={onClose}
      timer={{ remaining: timer.remaining, total, done: timer.done, low: q !== null && timer.remaining <= 10 }}
      footer={
        <div className="w-full grid grid-cols-[auto_1fr] gap-3">
          <Button
            size="xl"
            variant="secondary"
            className="w-20 px-0"
            aria-label="Repeat out loud"
            icon="volume"
            onClick={() => {
              speak(q === null ? promptForSpeech(scenario.role, scenario.prompt) : scenario.questions[q]);
            }}
          />
          <Button size="xl" onClick={timer.skip} aria-disabled={timer.settling || undefined} disabled={timer.done} iconRight="arrowRight">
            {q === null ? "Ready" : q === 0 ? "Next question" : "Finished"}
          </Button>
        </div>
      }
    >
      <div className="pt-6">
        {q === null ? (
          <>
            <ScenarioPrompt scenario={scenario} large />
            <p className="mt-8 text-center text-ink-soft text-lg">
              {answererName}, have a think. Questions start in{" "}
              <span className="font-semibold text-ink tabular-nums">{formatClock(timer.remaining)}</span>.
            </p>
          </>
        ) : (
          <div className="anim-rise">
            <Eyebrow>Question {q + 1}</Eyebrow>
            <p className="mt-2 font-display text-3xl font-semibold leading-snug">{scenario.questions[q]}</p>
            <p className="mt-6 font-display text-7xl font-semibold tabular-nums text-center" aria-hidden>
              {formatClock(timer.remaining)}
            </p>
            <details className="mt-8 rounded-2xl border border-line bg-surface p-4">
              <summary className="font-semibold cursor-pointer">For the listener: what to listen for</summary>
              <ul className="mt-3 space-y-2 text-ink-soft list-disc pl-5">
                {scenario.consider.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
          </div>
        )}
      </div>
    </SessionShell>
  );
}

// ---------------------------------------------------------------- feedback

function Feedback({
  scenario,
  answererName,
  feedbackerName,
  counts,
  onClose,
  onNext,
}: {
  scenario: Scenario;
  answererName: string;
  feedbackerName: string;
  counts: boolean;
  onClose: () => void;
  onNext: (ratings: Partial<Record<Aspect, number>> | null, notes: string) => Promise<void>;
}) {
  const [ratings, setRatings] = useState<Partial<Record<Aspect, number>>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const rated = scenario.aspects.every((a) => ratings[a]);

  const sent = useRef(false);
  const next = async () => {
    if (sent.current) return; // ignore a double tap
    sent.current = true;
    setBusy(true);
    await onNext(rated ? ratings : null, notes);
  };

  return (
    <SessionShell
      title="Feedback"
      onClose={onClose}
      footer={
        <Button size="xl" onClick={next} disabled={busy} iconRight="arrowRight">
          {counts && rated ? "Save and swap" : "Swap roles"}
        </Button>
      }
      footerNote={counts && !rated ? "Rate every skill to save this round to progress." : undefined}
    >
      <div className="pt-6">
        <h1 className="font-display text-3xl font-semibold leading-tight">
          {feedbackerName}, how did {answererName} go?
        </h1>
        <p className="mt-2 text-ink-soft">Be kind and specific. One thing that worked, one thing to try.</p>

        {scenario.followUps.length > 0 && (
          <section className="mt-6">
            <Eyebrow>Ask a follow-up</Eyebrow>
            <div className="mt-2 space-y-2">
              {scenario.followUps.map((f) => (
                <button
                  key={f}
                  onClick={() => {
                    speak(f);
                  }}
                  className="w-full text-left rounded-2xl border border-line bg-surface p-4 flex gap-3 items-start hover:border-ink-faint"
                >
                  <Icon name="volume" className="shrink-0 mt-0.5 text-primary" size={20} />
                  <span className="text-lg leading-snug">{f}</span>
                </button>
              ))}
            </div>
          </section>
        )}
        <DigDeeper />

        <section className="mt-8 space-y-4">
          {scenario.aspects.map((a) => (
            <Card key={a} className="p-5">
              <p className="flex items-center gap-2 font-semibold text-lg">
                <AspectIcon aspect={a} className="text-primary" />
                {ASPECT_LABEL[a]}
              </p>
              <div className="mt-3 grid grid-cols-5 gap-2" role="radiogroup" aria-label={ASPECT_LABEL[a]}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={ratings[a] === n}
                    aria-label={`${n}: ${RATING_LABELS[n]}`}
                    onClick={() => setRatings({ ...ratings, [a]: n })}
                    className={cx(
                      "h-16 rounded-2xl font-semibold text-2xl border transition-colors",
                      ratings[a] === n ? "bg-primary text-primary-ink border-primary" : "bg-surface border-line",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-2 min-h-10 text-sm text-ink-soft">
                {ratings[a] ? (
                  <>
                    <strong className="text-ink">{RATING_LABELS[ratings[a]!]}:</strong> {ratingMeaning(a, ratings[a]!)}
                  </>
                ) : (
                  "Tap a number to see what it means."
                )}
              </p>
            </Card>
          ))}
        </section>

        <label className="mt-6 block">
          <span className="font-semibold">Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Great empathy. Try naming what you’d do first."
            className="mt-1.5 w-full rounded-2xl border border-line bg-surface p-4 text-lg outline-none focus:border-primary"
          />
        </label>

        <details className="mt-6 rounded-2xl border border-line bg-surface p-4">
          <summary className="font-semibold cursor-pointer">Things a strong answer might consider</summary>
          <ul className="mt-3 space-y-2 text-ink-soft list-disc pl-5">
            {scenario.consider.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </details>
      </div>
    </SessionShell>
  );
}
