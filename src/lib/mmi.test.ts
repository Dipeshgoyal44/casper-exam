import { describe, expect, it } from "vitest";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { followUpsDue, pickCircuit } from "./mmi";
import { newCard } from "./srs";

describe("followUpsDue", () => {
  it("spreads follow-ups across the station", () => {
    // 3 follow-ups in 480s: at 120, 240, 360.
    expect([0, 119, 120, 239, 240, 360, 480].map((t) => followUpsDue(t, 480, 3))).toEqual([0, 0, 1, 1, 2, 3, 3]);
  });
  it("handles none", () => {
    expect(followUpsDue(400, 480, 0)).toBe(0);
  });
});

describe("pickCircuit", () => {
  it("picks distinct scenarios and varies the setting", () => {
    const c = pickCircuit(ALL_SCENARIOS, {}, 8, 0.3);
    expect(c).toHaveLength(8);
    expect(new Set(c.map((s) => s.id)).size).toBe(8);
    for (let i = 1; i < c.length; i++) expect(c[i].setting).not.toBe(c[i - 1].setting);
  });
  it("prefers scenarios not practised yet", () => {
    const cards = Object.fromEntries(ALL_SCENARIOS.slice(0, ALL_SCENARIOS.length - 3).map((s) => [s.id, newCard(s.id, 0)]));
    const unseen = ALL_SCENARIOS.slice(-3).map((s) => s.id);
    const c = pickCircuit(ALL_SCENARIOS, cards, 3, 0.5);
    expect(c.map((s) => s.id).sort()).toEqual(unseen.sort());
  });
});
