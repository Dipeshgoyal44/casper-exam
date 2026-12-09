import { CASPER } from "@/config/casper";
import type { Scenario } from "@/content/types";
import type { Card } from "./srs";

export type MockItem = { scenario: Scenario; kind: "video" | "typed" };

export type MockStep =
  | { type: "item"; index: number }
  | { type: "break"; seconds: number; label: string }
  | { type: "done" };

/**
 * Pick scenarios for a full mock in the official order: video first, then typed.
 * Prefers scenarios not seen yet, then those seen least recently (earliest due).
 * Video slots prefer acted scenes, like the real video section.
 */
export function pickMock(all: Scenario[], cards: Record<string, Card>, seed = Math.random()): MockItem[] {
  const freshness = (s: Scenario) => (cards[s.id] ? cards[s.id].due : -Infinity);
  // Stable shuffle by seed so ties don't always pick the same scenarios.
  const jitter = (s: Scenario) => {
    let h = Math.floor(seed * 2 ** 31);
    for (const c of s.id) h = (h * 31 + c.charCodeAt(0)) | 0;
    return h;
  };
  const order = (a: Scenario, b: Scenario) => freshness(a) - freshness(b) || jitter(a) - jitter(b);

  const scenes = all.filter((s) => s.presentation === "scene").sort(order);
  const video = scenes.slice(0, CASPER.video.scenarios);
  const used = new Set(video.map((s) => s.id));
  if (video.length < CASPER.video.scenarios) {
    for (const s of [...all].sort(order)) {
      if (video.length >= CASPER.video.scenarios) break;
      if (!used.has(s.id)) {
        video.push(s);
        used.add(s.id);
      }
    }
  }
  const typed = all
    .filter((s) => !used.has(s.id))
    .sort(order)
    .slice(0, CASPER.typed.scenarios);
  return [...video.map((scenario) => ({ scenario, kind: "video" as const })), ...typed.map((scenario) => ({ scenario, kind: "typed" as const }))];
}

/** What comes after finishing item `index`, including the official optional breaks. */
export function afterItem(index: number, total: number, breaksOn = true): MockStep {
  const v = CASPER.video.scenarios;
  if (index === total - 1) return { type: "done" };
  if (breaksOn && index === v - 1) return { type: "break", seconds: CASPER.breaks.afterVideoSeconds, label: "Optional break after the video section" };
  if (breaksOn && index === v + CASPER.breaks.midTypedAfterScenario - 1) {
    return { type: "break", seconds: CASPER.breaks.midTypedSeconds, label: "Optional break" };
  }
  return { type: "item", index: index + 1 };
}
