import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { recordingsFor, resetDbForTests, videoUsage } from "./db";
import { saveVideos } from "./save-videos";

beforeEach(async () => {
  await resetDbForTests();
});

describe("saveVideos", () => {
  it("stores video as bytes and reads it back as a playable blob", async () => {
    const r = await saveVideos("att", [{ question: 0, blob: new Blob(["hello video"], { type: "video/mp4" }), mimeType: "video/mp4" }]);
    expect(r.recordingIds).toHaveLength(1);
    expect(r.issue).toBeUndefined();
    const [rec] = await recordingsFor("att");
    expect(rec.blob.type).toBe("video/mp4");
    expect(await rec.blob.text()).toBe("hello video");
    expect((await videoUsage()).bytes).toBe(11);
  });

  it("explains answers that came back empty, and still saves the others", async () => {
    const r = await saveVideos("att", [
      { question: 0, blob: new Blob([], { type: "video/mp4" }), mimeType: "video/mp4", issue: "the phone never finished the recording" },
      { question: 1, blob: new Blob(["ok"]), mimeType: "video/mp4" },
    ]);
    expect(r.recordingIds).toHaveLength(1);
    expect(r.issue).toBe("Question 1: the phone never finished the recording.");
  });
});
