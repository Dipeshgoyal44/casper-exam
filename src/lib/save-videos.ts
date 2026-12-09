import type { VideoAnswer } from "@/components/runners";
import { saveRecording, uid } from "./db";

/**
 * Saves each recorded answer on the device. Returns the saved ids, plus a
 * plain-words reason for any answer that didn't save, so the review can show it.
 */
export async function saveVideos(attemptId: string, videos: VideoAnswer[]): Promise<{ recordingIds: string[]; issue?: string }> {
  const recordingIds: string[] = [];
  const problems: string[] = [];
  for (const v of videos) {
    if (!v.blob.size) {
      problems.push(`Question ${v.question + 1}: ${v.issue || "the phone recorded no video data"}.`);
      continue;
    }
    const id = uid();
    try {
      await saveRecording({ id, attemptId, question: v.question, blob: v.blob, mimeType: v.mimeType, createdAt: Date.now() });
      recordingIds.push(id);
    } catch (e) {
      const name = (e as DOMException)?.name || "error";
      problems.push(
        `Question ${v.question + 1}: the video couldn’t be stored on this phone (${name === "QuotaExceededError" ? "storage full" : name}).`,
      );
    }
  }
  return { recordingIds, issue: problems.length ? problems.join(" ") : undefined };
}
