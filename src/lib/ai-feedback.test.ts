import { describe, expect, it } from "vitest";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { AI_MODELS, RateLimiter, buildSystemPrompt, buildUserPrompt, looksLikeKey, parseFeedback, parseModel } from "./ai-feedback";

const s = ALL_SCENARIOS[0];

describe("AI feedback prompt", () => {
  it("includes the scenario, both questions, answers and every targeted skill", () => {
    const p = buildUserPrompt(s, ["First answer here", ""]);
    expect(p).toContain(s.questions[0]);
    expect(p).toContain(s.questions[1]);
    expect(p).toContain("<answer>First answer here</answer>");
    expect(p).toContain("<answer>(left blank)</answer>");
    for (const a of s.aspects) expect(p).toContain(`(${a})`);
    expect(p).not.toMatch(/\n\n\n/);
  });

  it("tells the model never to score", () => {
    expect(buildSystemPrompt()).toMatch(/not a Casper score/);
  });
});

describe("parseFeedback", () => {
  it("keeps expected aspects only, in scenario order, without duplicates", () => {
    const [a1, a2] = s.aspects;
    const text = JSON.stringify({
      summary: " Good. ",
      strengths: ["one", "", "two", "three", "four"],
      improve: "Ask first.",
      aspects: [
        { aspect: a2 ?? a1, comment: "second" },
        { aspect: a1, comment: "first" },
        { aspect: a1, comment: "dupe" },
        { aspect: "not-a-skill", comment: "x" },
      ],
    });
    const f = parseFeedback(text, s.aspects);
    expect(f.summary).toBe("Good.");
    expect(f.strengths).toEqual(["one", "two", "three"]);
    expect(f.aspects[0]).toEqual({ aspect: a1, comment: "first" });
    expect(f.aspects.filter((x) => x.aspect === a1)).toHaveLength(1);
  });

  it("throws on missing parts or bad JSON", () => {
    expect(() => parseFeedback(JSON.stringify({ summary: "x", strengths: [], aspects: [] }), s.aspects)).toThrow();
    expect(() => parseFeedback("not json", s.aspects)).toThrow();
  });
});

describe("RateLimiter", () => {
  it("limits per minute and per day", () => {
    const r = new RateLimiter(2, 3);
    expect(r.check("a", 0)).toBe(0);
    expect(r.check("a", 1000)).toBe(0);
    expect(r.check("a", 2000)).toBe(58);
    expect(r.check("b", 2000)).toBe(0);
    expect(r.check("a", 61_000)).toBe(0);
    expect(r.check("a", 200_000)).toBeGreaterThan(80_000);
    expect(r.check("a", 24 * 3600_000 + 1)).toBe(0);
  });
});

describe("model choice and keys", () => {
  it("reads the model the app asked for, defaulting to Opus", () => {
    expect(parseModel("openai")).toBe("openai");
    expect(parseModel("haiku")).toBe("haiku");
    expect(parseModel("gpt-anything")).toBe("opus");
    expect(parseModel(undefined)).toBe("opus");
    expect(AI_MODELS.openai.provider).toBe("openai");
    expect(AI_MODELS.haiku.provider).toBe("anthropic");
  });
  it("tells Anthropic and OpenAI keys apart", () => {
    const ant = "sk-ant-api03-" + "x".repeat(40);
    const oai = "sk-proj-" + "y".repeat(40);
    expect(looksLikeKey("anthropic", ant)).toBe(true);
    expect(looksLikeKey("anthropic", oai)).toBe(false);
    expect(looksLikeKey("openai", oai)).toBe(true);
    expect(looksLikeKey("openai", ant)).toBe(false);
    expect(looksLikeKey("openai", "sk-short")).toBe(false);
  });
});
