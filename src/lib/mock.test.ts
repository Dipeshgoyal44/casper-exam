import { describe, expect, it } from "vitest";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { afterItem, pickMock } from "./mock";
import { newCard } from "./srs";

describe("pickMock", () => {
  it("builds 4 video then 7 typed, all different, video slots are scenes", () => {
    const m = pickMock(ALL_SCENARIOS, {}, 0.5);
    expect(m.map((x) => x.kind)).toEqual([...Array(4).fill("video"), ...Array(7).fill("typed")]);
    expect(new Set(m.map((x) => x.scenario.id)).size).toBe(11);
    expect(m.slice(0, 4).every((x) => x.scenario.presentation === "scene")).toBe(true);
  });

  it("prefers scenarios she hasn't done yet", () => {
    const cards = Object.fromEntries(ALL_SCENARIOS.slice(0, 15).map((s) => [s.id, newCard(s.id, 1000)]));
    const m = pickMock(ALL_SCENARIOS, cards, 0.1);
    const seen = m.filter((x) => cards[x.scenario.id]);
    const unseenAvailable = ALL_SCENARIOS.length - 15;
    expect(seen.length).toBe(Math.max(0, 11 - unseenAvailable));
  });
});

describe("afterItem (official order and breaks)", () => {
  it("10-min break after the 4th (last video), 5-min after the 4th typed, done after 11", () => {
    expect(afterItem(0, 11)).toEqual({ type: "item", index: 1 });
    expect(afterItem(3, 11)).toMatchObject({ type: "break", seconds: 600 });
    expect(afterItem(4, 11)).toEqual({ type: "item", index: 5 });
    expect(afterItem(7, 11)).toMatchObject({ type: "break", seconds: 300 });
    expect(afterItem(8, 11)).toEqual({ type: "item", index: 9 });
    expect(afterItem(10, 11)).toEqual({ type: "done" });
  });

  it("skips breaks when turned off", () => {
    expect(afterItem(3, 11, false)).toEqual({ type: "item", index: 4 });
  });
});
