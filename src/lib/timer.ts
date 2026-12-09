/**
 * Timer engine. Pure functions over wall-clock timestamps, so timing stays
 * correct even if the phone sleeps or the tab is throttled.
 */
import { CASPER, MMI } from "@/config/casper";

export type PhaseKind = "reflect" | "countdown" | "record" | "answer" | "read" | "station" | "break";

export type Phase = {
  kind: PhaseKind;
  seconds: number;
  /** Which question (0 or 1) this phase belongs to, if any. */
  question?: number;
  /** Optional phases can be skipped by the user. */
  skippable: boolean;
  label: string;
};

export type Mode = "typed" | "video" | "mmi" | "drive";

export type TimingOverrides = Partial<{ reflectionSeconds: number; mmiReadingSeconds: number }>;

export function buildPhases(mode: Mode, o: TimingOverrides = {}): Phase[] {
  const reflect = o.reflectionSeconds ?? CASPER.reflectionSeconds;
  if (mode === "typed") {
    return [
      { kind: "reflect", seconds: reflect, skippable: true, label: "Think it over" },
      { kind: "answer", seconds: CASPER.typed.secondsPerScenario, skippable: true, label: "Type both answers" },
    ];
  }
  if (mode === "video") {
    const phases: Phase[] = [{ kind: "reflect", seconds: reflect, skippable: true, label: "Think it over" }];
    for (let q = 0; q < CASPER.video.questionsPerScenario; q++) {
      phases.push(
        { kind: "countdown", seconds: CASPER.video.countdownSeconds, question: q, skippable: false, label: "Get ready" },
        { kind: "record", seconds: CASPER.video.secondsPerQuestion, question: q, skippable: true, label: `Answer question ${q + 1}` },
      );
    }
    return phases;
  }
  if (mode === "drive") {
    // Spoken answers with video-section timing, no camera countdown.
    return [
      { kind: "reflect", seconds: reflect, skippable: true, label: "Think it over" },
      ...[0, 1].map((q) => ({
        kind: "answer" as const,
        seconds: CASPER.video.secondsPerQuestion,
        question: q,
        skippable: true,
        label: `Answer question ${q + 1}`,
      })),
    ];
  }
  return [
    { kind: "read", seconds: o.mmiReadingSeconds ?? MMI.readingSecondsDefault, skippable: true, label: "Read and plan" },
    { kind: "station", seconds: MMI.secondsPerStation, skippable: true, label: "Talk it through" },
  ];
}

export type TimerState = {
  phases: Phase[];
  index: number;
  /** ms timestamp when the current phase started. */
  phaseStartedAt: number;
  /** If paused, ms timestamp when paused. */
  pausedAt: number | null;
  done: boolean;
};

export function start(phases: Phase[], now: number): TimerState {
  return { phases, index: 0, phaseStartedAt: now, pausedAt: null, done: phases.length === 0 };
}

export function current(s: TimerState): Phase | undefined {
  return s.done ? undefined : s.phases[s.index];
}

/** Whole seconds left in the current phase (rounded up, never negative). */
export function remaining(s: TimerState, now: number): number {
  const p = current(s);
  if (!p) return 0;
  const at = s.pausedAt ?? now;
  const elapsed = (at - s.phaseStartedAt) / 1000;
  return Math.max(0, Math.ceil(p.seconds - elapsed - 1e-9));
}

/**
 * Advance past any phases that have run out by `now`. Each new phase starts
 * exactly when the previous one ended, so no time is lost between ticks.
 */
export function tick(s: TimerState, now: number): TimerState {
  if (s.done || s.pausedAt !== null) return s;
  let { index, phaseStartedAt } = s;
  while (index < s.phases.length) {
    const end = phaseStartedAt + s.phases[index].seconds * 1000;
    if (now < end) break;
    phaseStartedAt = end;
    index++;
  }
  return { ...s, index: Math.min(index, s.phases.length - 1), phaseStartedAt, done: index >= s.phases.length };
}

/** Skip to the next phase (only if the current one is skippable). */
export function skip(s: TimerState, now: number): TimerState {
  const p = current(s);
  if (!p || !p.skippable) return s;
  const next = s.index + 1;
  if (next >= s.phases.length) return { ...s, done: true, pausedAt: null };
  return { ...s, index: next, phaseStartedAt: now, pausedAt: null };
}

/** Pausing is for practice only — the real test can't be paused. */
export function pause(s: TimerState, now: number): TimerState {
  if (s.done || s.pausedAt !== null) return s;
  return { ...s, pausedAt: now };
}

export function resume(s: TimerState, now: number): TimerState {
  if (s.pausedAt === null) return s;
  return { ...s, phaseStartedAt: s.phaseStartedAt + (now - s.pausedAt), pausedAt: null };
}

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
