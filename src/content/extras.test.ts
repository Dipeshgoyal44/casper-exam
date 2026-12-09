import { describe, expect, it } from "vitest";
import { INTERVIEW_GROUPS, INTERVIEW_QUESTIONS } from "./interview";
import { EXPLAINERS, PROFESSION_CHECKED } from "./profession";

describe("interview bank", () => {
  it("has 20+ questions with unique ids, guidance in every group", () => {
    expect(INTERVIEW_QUESTIONS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(INTERVIEW_QUESTIONS.map((q) => q.id)).size).toBe(INTERVIEW_QUESTIONS.length);
    for (const g of INTERVIEW_GROUPS) expect(INTERVIEW_QUESTIONS.filter((q) => q.group === g).length).toBeGreaterThanOrEqual(4);
    for (const q of INTERVIEW_QUESTIONS) {
      expect(q.shape.length, q.id).toBeGreaterThanOrEqual(3);
      expect(q.avoid.length, q.id).toBeGreaterThanOrEqual(1);
      expect(q.followUps.length, q.id).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("know the profession", () => {
  it("every explainer has https sources and a checked date", () => {
    expect(PROFESSION_CHECKED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(new Set(EXPLAINERS.map((e) => e.id)).size).toBe(EXPLAINERS.length);
    for (const e of EXPLAINERS) {
      expect(e.sources.length, e.id).toBeGreaterThanOrEqual(1);
      for (const s of e.sources) expect(s.url, e.id).toMatch(/^https:\/\//);
    }
  });
});
