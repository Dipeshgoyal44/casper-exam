import { describe, expect, it } from "vitest";
import type { Attempt } from "./db";
import { STICKERS, earnedStickers } from "./stickers";

const att = (p: Partial<Attempt>): Attempt => ({ id: Math.random().toString(), scenarioId: "s", mode: "typed", createdAt: 1, ...p });
const none = { attempts: [], stats: {}, stories: [], interviewPractised: {}, bestStreak: 0 };

describe("stickers", () => {
  it("has unique ids", () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
  });
  it("starts empty", () => {
    expect(earnedStickers(none).size).toBe(0);
  });
  it("earns milestones from what's been done", () => {
    const got = earnedStickers({
      ...none,
      bestStreak: 7,
      attempts: [
        att({ ratings: { empathy: 3 }, recordingIds: ["r"] }),
        att({ mode: "mmi" }),
        ...Array.from({ length: 11 }, () => att({ mockId: "m1" })),
      ],
      interviewPractised: { a: 1, b: 1, c: 1, d: 1, e: 1 },
    });
    expect([...got].sort()).toEqual(["first", "interview5", "mmi", "mock", "streak3", "streak7", "video"]);
  });
  it("doesn't count an unfinished mock", () => {
    expect(earnedStickers({ ...none, attempts: Array.from({ length: 5 }, () => att({ mockId: "m" })) }).has("mock")).toBe(false);
  });
});
