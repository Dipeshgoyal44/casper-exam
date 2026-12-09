import { describe, expect, it } from "vitest";
import type { Scenario } from "@/content/types";
import { SAMPLE_SCENARIOS } from "@/content/scenarios/sample";
import { focusAspect, newCard, pickNext, review, updateAspects, weakestAspect } from "./srs";
import { allowedGap, computeStreak } from "./streak";

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 9, 0, 0, 0);

describe("cards", () => {
  it("struggling brings the scenario back tomorrow", () => {
    const c = review(newCard("x", NOW), 2, NOW);
    expect(c.intervalDays).toBe(1);
    expect(c.due).toBe(NOW + DAY);
    expect(c.lapses).toBe(1);
  });

  it("doing well spaces it out further each time", () => {
    let c = newCard("x", NOW);
    c = review(c, 4, NOW);
    expect(c.intervalDays).toBe(2);
    c = review(c, 4, NOW);
    expect(c.intervalDays).toBe(5);
    c = review(c, 4, NOW);
    expect(c.intervalDays).toBeGreaterThan(5);
  });

  it("ease never drops below the floor", () => {
    let c = newCard("x", NOW);
    for (let i = 0; i < 20; i++) c = review(c, 1, NOW);
    expect(c.ease).toBeCloseTo(1.3);
  });
});

describe("aspects", () => {
  it("tracks a running score and finds the weakest", () => {
    let s = updateAspects({}, { empathy: 4, fairness: 2 });
    s = updateAspects(s, { fairness: 3 });
    expect(s.fairness!.count).toBe(2);
    expect(s.fairness!.score).toBeCloseTo(2.4);
    expect(weakestAspect(s)).toBe("fairness");
  });

  it("with nothing weak, focuses on the least practised aspect", () => {
    const s = updateAspects({}, { collaboration: 5, communication: 5 });
    expect(focusAspect(s)).toBe("empathy");
  });
});

describe("pickNext", () => {
  const sc = SAMPLE_SCENARIOS;

  it("prefers new scenarios that train the weakest aspect", () => {
    const stats = updateAspects({}, { motivation: 1, empathy: 4 });
    expect(pickNext(sc, {}, stats, NOW)!.aspects[0]).toBe("motivation");
  });

  it("due cards come before new ones", () => {
    const cards = { "work-001": { ...newCard("work-001", NOW), due: NOW - DAY } };
    expect(pickNext(sc, cards, {}, NOW)!.id).toBe("work-001");
  });

  it("respects exclusions and falls back to soonest due", () => {
    const one: Scenario[] = [sc[0], sc[1]];
    const cards = {
      [sc[0].id]: { ...newCard(sc[0].id, NOW), due: NOW + 3 * DAY },
      [sc[1].id]: { ...newCard(sc[1].id, NOW), due: NOW + 2 * DAY },
    };
    expect(pickNext(one, cards, {}, NOW)!.id).toBe(sc[1].id);
    expect(pickNext(one, cards, {}, NOW, new Set([sc[1].id]))!.id).toBe(sc[0].id);
  });
});

describe("streak", () => {
  const at = (d: number) => NOW + d * DAY + 3_600_000;

  it("daily practisers need every day", () => {
    expect(allowedGap(7)).toBe(0);
    expect(computeStreak([at(-2), at(-1), at(0)], at(0), 7)).toMatchObject({ current: 3, practisedToday: true });
    expect(computeStreak([at(-3), at(-1), at(0)], at(0), 7).current).toBe(2);
  });

  it("4 days a week allows a rest day between", () => {
    expect(allowedGap(4)).toBe(1);
    expect(computeStreak([at(-4), at(-2), at(0)], at(0), 4).current).toBe(3);
  });

  it("breaks once the gap is too long, but remembers the best", () => {
    const s = computeStreak([at(-10), at(-9), at(-8)], at(0), 7);
    expect(s.current).toBe(0);
    expect(s.best).toBe(3);
  });

  it("isn't broken yet just because today isn't done", () => {
    expect(computeStreak([at(-2), at(-1)], at(0), 7)).toMatchObject({ current: 2, practisedToday: false });
  });
});
