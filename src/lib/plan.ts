/**
 * Pip's path: a simple plan from today to the Casper test. Each day gets one
 * main thing to do, so she never has to decide. Pure functions over dates.
 */

export type PhaseId = "feet" | "build" | "test" | "final" | "mmi";

export const PHASES: Record<PhaseId, { name: string; blurb: string }> = {
  feet: { name: "Find your feet", blurb: "Learn how good answers work, one scenario at a time." },
  build: { name: "Build up", blurb: "Mix typed, video and interview practice. Volume beats perfection." },
  test: { name: "Test conditions", blurb: "Weekly mocks under real timing. Do the official practice test." },
  final: { name: "Final week", blurb: "Keep it light. Short practice, sleep well, trust your prep." },
  mmi: { name: "On to the MMI", blurb: "Casper’s done. Interviews are usually in May: practise talking it through." },
};

export type TaskKind = "typed" | "video" | "interview" | "mmi" | "mock" | "story" | "checklist" | "rest" | "testday";

export type Task = { kind: TaskKind; title: string; sub: string; minutes: number };

const TASKS: Record<TaskKind, Task> = {
  typed: { kind: "typed", title: "One typed scenario", sub: "Read, think, type two answers, then rate yourself.", minutes: 10 },
  video: { kind: "video", title: "One video scenario", sub: "Answer out loud on camera, like the first half of the test.", minutes: 8 },
  interview: { kind: "interview", title: "One interview question", sub: "About you. Two minutes out loud, then a note to self.", minutes: 6 },
  mmi: { kind: "mmi", title: "One MMI station", sub: "Eight minutes talking it through, with follow-ups.", minutes: 12 },
  mock: { kind: "mock", title: "Full mock", sub: "The whole test, start to finish, ideally on a laptop.", minutes: 90 },
  story: { kind: "story", title: "Add a story", sub: "Jot down one real experience you could use in an answer.", minutes: 5 },
  checklist: { kind: "checklist", title: "Test-day checklist", sub: "Tech check, booking, room. Tick it off so tomorrow is calm.", minutes: 5 },
  rest: { kind: "rest", title: "Rest day", sub: "No practice today. You’ve done the work. Early night!", minutes: 0 },
  testday: { kind: "testday", title: "Test day", sub: "Breathe. Read each scenario twice. Be yourself. You’ve got this.", minutes: 0 },
};

const DAY = 86_400_000;

function localDay(ts: number) {
  const d = new Date(ts);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY;
}

function dayFromKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY;
}

/** Massey usually runs Casper in March. Without a booked date, aim for mid-March. */
export function assumedTestDate(now: number): string {
  const d = new Date(now);
  const pastMidMarch = d.getMonth() > 2 || (d.getMonth() === 2 && d.getDate() > 15);
  return `${d.getFullYear() + (pastMidMarch ? 1 : 0)}-03-15`;
}

export type Plan = {
  phase: PhaseId;
  /** Week number on the path, from 1. */
  week: number;
  weeks: number;
  daysLeft: number;
  /** Where each phase starts, as days before the test, for the progress trail. */
  bounds: { phase: PhaseId; fromDaysLeft: number }[];
  today: Task;
  /** A one-off to fit in this week, if any. */
  extra: "official" | null;
  assumedDate: boolean;
};

export type PlanInput = {
  now: number;
  /** YYYY-MM-DD, or null if not booked yet. */
  testDate: string | null;
  /** When she started, for "week N". */
  startedAt: number;
  storyCount: number;
  officialDone: boolean;
};

export function buildPlan(i: PlanInput): Plan {
  const today = localDay(i.now);
  // A test date in the past (booked or assumed) means Casper is done: prepare for the MMI.
  const testKey = i.testDate ?? assumedTestDate(i.now);
  const testDay = dayFromKey(testKey);
  if (testDay < today) {
    const n = today - testDay;
    const kind = (["mmi", "interview", "story", "interview"] as const)[n % 4];
    return {
      phase: "mmi",
      week: Math.floor(n / 7) + 1,
      weeks: 0,
      daysLeft: 0,
      bounds: [],
      today: TASKS[kind === "story" && i.storyCount >= 6 ? "interview" : kind],
      extra: null,
      assumedDate: !i.testDate,
    };
  }
  const daysLeft = Math.max(0, testDay - today);
  const totalDays = Math.max(daysLeft, testDay - localDay(i.startedAt), 1);

  // Phase lengths, as days before the test.
  const totalWeeks = Math.ceil(totalDays / 7);
  const testWeeks = Math.min(4, Math.max(1, Math.round(totalWeeks * 0.3)));
  const feetWeeks = Math.max(1, Math.round(totalWeeks * 0.2));
  const finalFrom = 7;
  const testFrom = finalFrom + testWeeks * 7;
  const feetEnd = Math.max(testFrom, totalDays - feetWeeks * 7);
  const bounds: Plan["bounds"] = [
    { phase: "feet", fromDaysLeft: totalDays },
    { phase: "build", fromDaysLeft: feetEnd },
    { phase: "test", fromDaysLeft: testFrom },
    { phase: "final", fromDaysLeft: finalFrom },
  ].filter((b, idx, all) => idx === 0 || b.fromDaysLeft < all[idx - 1].fromDaysLeft) as Plan["bounds"];

  const phase: PhaseId = daysLeft <= finalFrom ? "final" : daysLeft <= testFrom ? "test" : daysLeft <= feetEnd ? "build" : "feet";
  const dayIndex = Math.max(0, totalDays - daysLeft);
  const weekday = new Date(i.now).getDay(); // 0 Sunday … 6 Saturday

  let kind: TaskKind;
  if (daysLeft === 0) kind = "testday";
  else if (daysLeft === 1) kind = "rest";
  else if (daysLeft === 2) kind = "checklist";
  else if (phase === "final") kind = (["typed", "interview", "video"] as const)[dayIndex % 3];
  else if (phase === "test" && weekday === 6) kind = "mock";
  else {
    const pattern: Record<"feet" | "build" | "test", TaskKind[]> = {
      feet: ["typed", "typed", "story", "typed", "interview"],
      build: ["typed", "video", "interview", "typed", "mmi", "video", "story"],
      test: ["video", "typed", "mmi", "interview", "typed", "video"],
    };
    kind = pattern[phase][dayIndex % pattern[phase].length];
  }
  // Once she has a good bank of stories, practise using them instead.
  if (kind === "story" && i.storyCount >= 6) kind = "interview";

  const extra = !i.officialDone && daysLeft >= 8 && daysLeft <= 24 ? "official" : null;

  return {
    phase,
    week: Math.min(totalWeeks, Math.floor(dayIndex / 7) + 1),
    weeks: totalWeeks,
    daysLeft,
    bounds,
    today: TASKS[kind],
    extra,
    assumedDate: !i.testDate,
  };
}
