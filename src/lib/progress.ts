import type { Aspect } from "@/content/types";
import type { Attempt } from "./db";
import { ASPECT_ALPHA } from "./srs";

/** Monday 00:00 (local time) of the week containing `t`. */
export function weekStart(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  const back = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - back);
  return d.getTime();
}

/** Practice sessions per week, oldest first, ending with the current week. */
export function weeklyCounts(attempts: Pick<Attempt, "createdAt">[], now: number, weeks = 8) {
  const current = weekStart(now);
  const out = Array.from({ length: weeks }, (_, i) => {
    const d = new Date(current);
    d.setDate(d.getDate() - 7 * (weeks - 1 - i)); // calendar weeks survive daylight saving
    return { start: d.getTime(), count: 0 };
  });
  for (const a of attempts) {
    const w = weekStart(a.createdAt);
    const slot = out.find((x) => x.start === w);
    if (slot) slot.count++;
  }
  return out;
}

export type SkillPoint = { at: number; rating: number; trend: number; scenarioId: string; attemptId: string };

/** Every self-rating for one skill in time order, with the same smoothed trend the app uses for "weakest skill". */
export function skillSeries(attempts: Attempt[], aspect: Aspect): SkillPoint[] {
  const rated = attempts
    .filter((a) => typeof a.ratings?.[aspect] === "number")
    .sort((a, b) => a.createdAt - b.createdAt);
  let trend: number | null = null;
  return rated.map((a) => {
    const r = a.ratings![aspect]!;
    trend = trend === null ? r : trend + ASPECT_ALPHA * (r - trend);
    return { at: a.createdAt, rating: r, trend, scenarioId: a.scenarioId, attemptId: a.id };
  });
}
