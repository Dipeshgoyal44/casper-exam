import { describe, expect, it } from "vitest";
import { MODEL_ANSWERS } from "../model-answers";
import { parseDialogue } from "@/components/scenario";
import { ASPECTS } from "../types";
import { ALL_SCENARIOS } from ".";

describe("scenario bank", () => {
  it("has unique ids", () => {
    const ids = ALL_SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every scenario is complete", () => {
    for (const s of ALL_SCENARIOS) {
      expect(s.questions, s.id).toHaveLength(2);
      expect(s.questions.every((q) => q.trim().length > 10), s.id).toBe(true);
      expect(s.followUps.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.consider.length, s.id).toBeGreaterThanOrEqual(4);
      expect(s.aspects.length, s.id).toBeGreaterThanOrEqual(1);
      expect(typeof s.prompt, s.id).toBe("string");
      if (s.presentation === "scene") expect(s.role, s.id).toBeTruthy();
    }
  });

  it("has 80+ scenarios across every setting", () => {
    expect(ALL_SCENARIOS.length).toBeGreaterThanOrEqual(80);
    for (const setting of ["vet", "study", "work", "friendship", "ethics"])
      expect(ALL_SCENARIOS.filter((s) => s.setting === setting).length, setting).toBeGreaterThanOrEqual(10);
  });

  it("every scene has at least one line of dialogue", () => {
    for (const s of ALL_SCENARIOS.filter((x) => x.presentation === "scene"))
      expect(s.prompt.split("\n").some((l) => parseDialogue(l)), s.id).toBe(true);
  });

  it("covers every aspect, several times", () => {
    for (const a of ASPECTS) {
      expect(ALL_SCENARIOS.filter((s) => s.aspects.includes(a)).length, a).toBeGreaterThanOrEqual(15);
    }
  });

  it("has enough of each kind for a full mock (4 video + 7 typed)", () => {
    expect(ALL_SCENARIOS.filter((s) => s.presentation === "scene").length).toBeGreaterThanOrEqual(4);
    expect(ALL_SCENARIOS.length).toBeGreaterThanOrEqual(11);
  });

  it("includes te ao Māori and rural NZ situations", () => {
    expect(ALL_SCENARIOS.filter((s) => s.tags?.includes("te-ao-maori")).length).toBeGreaterThanOrEqual(3);
    expect(ALL_SCENARIOS.filter((s) => s.tags?.includes("rural")).length).toBeGreaterThanOrEqual(3);
  });

  it("has 20+ model answers, each for a real scenario and both questions", () => {
    const ids = new Set(ALL_SCENARIOS.map((s) => s.id));
    const entries = Object.entries(MODEL_ANSWERS);
    expect(entries.length).toBeGreaterThanOrEqual(20);
    for (const [id, m] of entries) {
      expect(ids.has(id), id).toBe(true);
      expect(m.answers.every((a) => a.split(" ").length >= 30), id).toBe(true);
      expect(m.why.length, id).toBeGreaterThanOrEqual(3);
    }
    const settings = new Set(entries.map(([id]) => ALL_SCENARIOS.find((s) => s.id === id)!.setting));
    expect(settings.size).toBe(5);
  });

  it("dialogue lines parse", () => {
    expect(parseDialogue("COWORKER (quietly to you): Hi there")).toEqual({ who: "COWORKER", aside: "quietly to you", text: "Hi there" });
    expect(parseDialogue("Just a normal line: with a colon")).toBeNull();
  });
});
