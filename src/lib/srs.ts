/**
 * Spaced repetition that brings back weak areas.
 *
 * - Each scenario has a card with an interval that grows when you rate yourself
 *   well and resets to tomorrow when you struggle (SM-2 style, simplified).
 * - Each aspect keeps a running score from your self-ratings, so the app knows
 *   your weakest skill and picks scenarios that train it.
 */
import { ASPECTS, type Aspect, type Scenario } from "@/content/types";

export type Card = {
  scenarioId: string;
  ease: number;
  intervalDays: number;
  /** ms timestamp when it's next due. */
  due: number;
  reps: number;
  lapses: number;
};

export type AspectStat = { score: number; count: number };
export type AspectStats = Partial<Record<Aspect, AspectStat>>;

const DAY = 86_400_000;
export const MIN_EASE = 1.3;
export const MAX_EASE = 3.0;
/** Weight of the newest rating in the running aspect score. */
export const ASPECT_ALPHA = 0.4;

export function newCard(scenarioId: string, now: number): Card {
  return { scenarioId, ease: 2.3, intervalDays: 0, due: now, reps: 0, lapses: 0 };
}

/** quality: average self-rating 1–5. */
export function review(card: Card, quality: number, now: number): Card {
  const q = Math.min(5, Math.max(1, quality));
  if (q < 3) {
    return {
      ...card,
      ease: Math.max(MIN_EASE, card.ease - 0.2),
      intervalDays: 1,
      due: now + DAY,
      reps: 0,
      lapses: card.lapses + 1,
    };
  }
  const intervalDays = card.reps === 0 ? 2 : card.reps === 1 ? 5 : Math.round(card.intervalDays * card.ease);
  const ease = Math.min(MAX_EASE, Math.max(MIN_EASE, card.ease + (q - 3.5) * 0.15));
  return { ...card, ease, intervalDays, due: now + intervalDays * DAY, reps: card.reps + 1 };
}

export function updateAspects(stats: AspectStats, ratings: Partial<Record<Aspect, number>>): AspectStats {
  const next: AspectStats = { ...stats };
  for (const [a, r] of Object.entries(ratings) as [Aspect, number][]) {
    const prev = next[a];
    next[a] = prev
      ? { score: prev.score + ASPECT_ALPHA * (r - prev.score), count: prev.count + 1 }
      : { score: r, count: 1 };
  }
  return next;
}

/** Lowest-scoring aspect with at least `minCount` ratings, or null. */
export function weakestAspect(stats: AspectStats, minCount = 1): Aspect | null {
  let best: Aspect | null = null;
  for (const a of ASPECTS) {
    const s = stats[a];
    if (!s || s.count < minCount) continue;
    if (!best || s.score < stats[best]!.score) best = a;
  }
  return best;
}

/** Aspect to focus on: weakest rated one, otherwise the least practised. */
export function focusAspect(stats: AspectStats): Aspect {
  const weak = weakestAspect(stats);
  if (weak && stats[weak]!.score < 3.5) return weak;
  return [...ASPECTS].sort((a, b) => (stats[a]?.count ?? 0) - (stats[b]?.count ?? 0))[0];
}

/**
 * Choose the next scenario:
 * 1. Due cards, preferring ones that train the focus aspect, then most overdue.
 * 2. Otherwise a new scenario that trains the focus aspect (main aspect first).
 * 3. Otherwise any new scenario, then the card due soonest.
 */
export function pickNext(
  scenarios: Scenario[],
  cards: Record<string, Card>,
  stats: AspectStats,
  now: number,
  exclude: Set<string> = new Set(),
): Scenario | undefined {
  const pool = scenarios.filter((s) => !exclude.has(s.id));
  const focus = focusAspect(stats);
  const trains = (s: Scenario) => (s.aspects[0] === focus ? 2 : s.aspects.includes(focus) ? 1 : 0);

  const due = pool.filter((s) => cards[s.id] && cards[s.id].due <= now);
  if (due.length) {
    return due.sort((a, b) => trains(b) - trains(a) || cards[a.id].due - cards[b.id].due)[0];
  }
  const unseen = pool.filter((s) => !cards[s.id]);
  if (unseen.length) {
    return [...unseen].sort((a, b) => trains(b) - trains(a))[0];
  }
  return pool.sort((a, b) => cards[a.id].due - cards[b.id].due)[0];
}
