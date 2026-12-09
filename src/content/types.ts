export const ASPECTS = [
  "collaboration",
  "communication",
  "empathy",
  "ethics",
  "fairness",
  "motivation",
  "problem-solving",
  "resilience",
  "self-awareness",
] as const;

export type Aspect = (typeof ASPECTS)[number];

export const ASPECT_LABEL: Record<Aspect, string> = {
  collaboration: "Collaboration",
  communication: "Communication",
  empathy: "Empathy",
  ethics: "Ethics",
  fairness: "Fairness",
  motivation: "Motivation",
  "problem-solving": "Problem solving",
  resilience: "Resilience",
  "self-awareness": "Self-awareness",
};

export type Setting = "vet" | "study" | "work" | "friendship" | "ethics";

export const SETTING_LABEL: Record<Setting, string> = {
  vet: "Vet & animals",
  study: "Study",
  work: "Work",
  friendship: "Friends & whānau",
  ethics: "Community & ethics",
};

/**
 * Casper has two kinds of prompt: "video-based" (a short acted scene) and
 * "word-based" (a written statement or situation). We can't film scenes, so
 * "scene" scenarios are written as a short script with a role prompt.
 */
export type Presentation = "scene" | "word";

export type Scenario = {
  id: string;
  title: string;
  setting: Setting;
  /** First aspect is the main one. */
  aspects: Aspect[];
  presentation: Presentation;
  /** e.g. "You are a volunteer at the clinic." */
  role?: string;
  /** The situation. For scenes, lines like "FARMER: ..." are shown as dialogue. */
  prompt: string;
  questions: [string, string];
  /** For MMI stations, drive mode and the feedback giver. */
  followUps: string[];
  /** Things a strong answer might weigh up. Not a model answer. */
  consider: string[];
  /** Extra tags, e.g. "te-ao-maori", "rural", "mmi". */
  tags?: string[];
};
