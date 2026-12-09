import { describe, expect, it } from "vitest";
import { pickVoice, promptForSpeech } from "./speech";

const v = (lang: string, localService = true, name = lang) => ({ lang, localService, name });

describe("pickVoice", () => {
  it("prefers a New Zealand voice", () => {
    expect(pickVoice([v("en-US"), v("en-GB"), v("en-NZ")])!.lang).toBe("en-NZ");
  });
  it("falls back to Australian then British", () => {
    expect(pickVoice([v("en-US"), v("en-AU"), v("en-GB")])!.lang).toBe("en-AU");
    expect(pickVoice([v("en-US"), v("en-GB")])!.lang).toBe("en-GB");
  });
  it("prefers on-device voices (work offline) within a language", () => {
    expect(pickVoice([v("en-GB", false, "cloud"), v("en-GB", true, "local")])!.name).toBe("local");
  });
  it("handles Android-style underscores", () => {
    expect(pickVoice([v("fr_FR"), v("en_AU")])!.lang).toBe("en_AU");
  });
});

describe("promptForSpeech", () => {
  it("reads dialogue naturally", () => {
    expect(promptForSpeech("You are a volunteer.", "A farmer arrives.\nFARMER: Is she okay?\nCOWORKER (quietly): Hurry up.")).toBe(
      "You are a volunteer. A farmer arrives. Farmer says: Is she okay? Coworker says: Hurry up.",
    );
  });
});
