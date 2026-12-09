/**
 * Pip's stickers: little rewards for milestones, worked out from what she has
 * already done. Nothing to maintain, and no points to chase.
 */
import type { IconName } from "@/components/icons";
import { ASPECTS } from "@/content/types";
import type { Attempt, Story } from "./db";
import type { AspectStats } from "./srs";

export type Sticker = { id: string; title: string; how: string; icon: IconName; tone: "green" | "honey" };

export const STICKERS: Sticker[] = [
  { id: "first", title: "First paw print", how: "Finish and rate your first scenario", icon: "sparkle", tone: "green" },
  { id: "streak3", title: "On a roll", how: "Practise 3 days in a row", icon: "leaf", tone: "honey" },
  { id: "streak7", title: "Paw-some week", how: "Practise 7 days in a row", icon: "calendar", tone: "honey" },
  { id: "video", title: "Camera ready", how: "Save your first video answer", icon: "play", tone: "green" },
  { id: "redo", title: "Second go", how: "Redo a scenario and compare", icon: "redo", tone: "green" },
  { id: "story3", title: "Storyteller", how: "Add 3 of your own stories", icon: "library", tone: "honey" },
  { id: "interview5", title: "Chatterbox", how: "Practise 5 interview questions out loud", icon: "communication", tone: "green" },
  { id: "mmi", title: "Through the door", how: "Do an MMI station", icon: "collaboration", tone: "honey" },
  { id: "allskills", title: "All-rounder", how: "Rate yourself on all 9 skills", icon: "check", tone: "green" },
  { id: "drive", title: "Road trip", how: "Play a round of Drive & hike", icon: "drive", tone: "honey" },
  { id: "mock", title: "Full dress rehearsal", how: "Finish a full mock", icon: "clock", tone: "green" },
  { id: "twentyfive", title: "Quarter century", how: "Practise 25 scenarios", icon: "progress", tone: "honey" },
];

export type StickerInput = {
  attempts: Attempt[];
  stats: AspectStats;
  stories: Story[];
  interviewPractised: Record<string, number>;
  bestStreak: number;
};

export function earnedStickers(i: StickerInput): Set<string> {
  const rated = i.attempts.filter((a) => a.ratings && Object.keys(a.ratings).length);
  const got = new Set<string>();
  if (rated.length) got.add("first");
  if (i.bestStreak >= 3) got.add("streak3");
  if (i.bestStreak >= 7) got.add("streak7");
  if (i.attempts.some((a) => a.recordingIds?.length)) got.add("video");
  if (i.attempts.some((a) => a.redoOf)) got.add("redo");
  if (i.stories.length >= 3) got.add("story3");
  if (Object.keys(i.interviewPractised).length >= 5) got.add("interview5");
  if (i.attempts.some((a) => a.mode === "mmi")) got.add("mmi");
  if (ASPECTS.every((a) => (i.stats[a]?.count ?? 0) > 0)) got.add("allskills");
  if (i.attempts.some((a) => a.mode === "drive")) got.add("drive");
  const mocks = new Map<string, number>();
  for (const a of i.attempts) if (a.mockId) mocks.set(a.mockId, (mocks.get(a.mockId) ?? 0) + 1);
  if ([...mocks.values()].some((n) => n >= 11)) got.add("mock");
  if (new Set(i.attempts.map((a) => a.scenarioId)).size >= 25) got.add("twentyfive");
  return got;
}
