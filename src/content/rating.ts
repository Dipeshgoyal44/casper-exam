import { LESSON_BY_ASPECT } from "./lessons";
import type { Aspect } from "./types";

export const RATING_LABELS = ["", "Missed it", "Touched on it", "Solid", "Strong", "Excellent"] as const;

/** What each rating means, so ratings stay consistent from one day to the next. */
export function ratingMeaning(aspect: Aspect, n: number): string {
  switch (n) {
    case 1:
      return "Didn’t come up, or the answer worked against it.";
    case 2:
      return "Mentioned in passing, without explaining it or acting on it.";
    case 3:
      return "Clearly there, with a sensible action, but stayed general.";
    case 4:
      return "Specific and reasoned, and looked at it from more than one side.";
    case 5:
      return LESSON_BY_ASPECT[aspect].rubric;
    default:
      return "";
  }
}
