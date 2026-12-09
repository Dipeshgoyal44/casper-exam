import type { Card } from "./srs";
import type { Scenario } from "@/content/types";

/**
 * How many follow-ups an interviewer would have asked by now. Spread evenly so
 * the last one lands with time left to answer it.
 */
export function followUpsDue(elapsedSeconds: number, stationSeconds: number, count: number): number {
  if (count <= 0) return 0;
  const step = stationSeconds / (count + 1);
  return Math.max(0, Math.min(count, Math.floor(elapsedSeconds / step)));
}

/** Picks a circuit of different scenarios, least practised first, varying the setting from one station to the next. */
export function pickCircuit(all: Scenario[], cards: Record<string, Card>, size: number, seed = Math.random()): Scenario[] {
  const score = (s: Scenario) => (cards[s.id] ? 1 + cards[s.id].reps : 0);
  const shuffled = [...all]
    .map((s, i) => ({ s, k: Math.sin((i + 1) * 9301 + seed * 49297) }))
    .sort((a, b) => score(a.s) - score(b.s) || a.k - b.k)
    .map((x) => x.s);
  // Vary settings around the circuit, like a real MMI.
  const out: Scenario[] = [];
  const pool = [...shuffled];
  while (out.length < size && pool.length) {
    const last = out.at(-1)?.setting;
    // Only swap in a different setting if it's just as fresh.
    const i = Math.max(0, pool.findIndex((s) => s.setting !== last && score(s) === score(pool[0])));
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}
