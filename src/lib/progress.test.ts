import { describe, expect, it } from "vitest";
import type { Attempt } from "./db";
import { skillSeries, weekStart, weeklyCounts } from "./progress";

process.env.TZ = "Pacific/Auckland";
const at = (iso: string) => new Date(iso).getTime();
const att = (id: string, iso: string, ratings?: Attempt["ratings"]): Attempt => ({ id, scenarioId: "vet-001", mode: "typed", createdAt: at(iso), ratings });

describe("weekly activity", () => {
  it("weeks start on Monday", () => {
    // Wed 9 Dec 2026 → Mon 7 Dec 2026.
    expect(new Date(weekStart(at("2026-12-09T10:00:00+13:00"))).getDate()).toBe(7);
  });
  it("counts sessions per week, oldest first", () => {
    const now = at("2026-12-09T10:00:00+13:00");
    const w = weeklyCounts(
      [att("a", "2026-12-08T09:00:00+13:00"), att("b", "2026-12-09T09:00:00+13:00"), att("c", "2026-12-01T09:00:00+13:00"), att("old", "2026-01-01T09:00:00+13:00")],
      now,
      4,
    );
    expect(w.map((x) => x.count)).toEqual([0, 0, 1, 2]);
  });
});

describe("skill series", () => {
  it("orders ratings by time and smooths the trend like aspect stats", () => {
    const s = skillSeries(
      [att("2", "2026-12-02T09:00:00+13:00", { empathy: 5 }), att("1", "2026-12-01T09:00:00+13:00", { empathy: 2 }), att("x", "2026-12-03T09:00:00+13:00", { ethics: 3 })],
      "empathy",
    );
    expect(s.map((p) => p.attemptId)).toEqual(["1", "2"]);
    expect(s[0].trend).toBe(2);
    expect(s[1].trend).toBeCloseTo(2 + 0.4 * 3);
  });
});
