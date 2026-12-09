/**
 * Streaks that respect the user's chosen days per week. If she practises
 * 4 days a week, a gap of up to 2 rest days in a row keeps the streak alive.
 */

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayNumber(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Max rest days allowed between practice days. */
export function allowedGap(daysPerWeek: number): number {
  const d = Math.min(7, Math.max(1, Math.round(daysPerWeek)));
  return Math.ceil((7 - d) / d);
}

export type Streak = { current: number; best: number; practisedToday: boolean };

/** Streak counts practice days (not calendar days). */
export function computeStreak(timestamps: number[], now: number, daysPerWeek: number): Streak {
  const days = [...new Set(timestamps.map(dayKey))].map(dayNumber).sort((a, b) => a - b);
  const today = dayNumber(dayKey(now));
  const gap = allowedGap(daysPerWeek);
  if (!days.length) return { current: 0, best: 0, practisedToday: false };

  let best = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = days[i] - days[i - 1] - 1 <= gap ? run + 1 : 1;
    best = Math.max(best, run);
  }
  const last = days[days.length - 1];
  // Still alive if today is within the allowed rest gap after the last practice day.
  const alive = today - last - 1 <= gap;
  return { current: alive ? run : 0, best, practisedToday: last === today };
}
