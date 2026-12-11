import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import {
  attemptsFor,
  exportBackup,
  getCards,
  getInterviewNotes,
  saveAiSettings,
  saveInterviewNotes,
  getProfile,
  getSettings,
  importBackup,
  listAttempts,
  parseBackup,
  recordingsFor,
  resetDbForTests,
  saveAttempt,
  saveCard,
  saveProfile,
  saveRecording,
  deleteRecording,
} from "./db";
import { newCard } from "./srs";

beforeEach(async () => {
  await resetDbForTests();
});

describe("local storage", () => {
  it("saves and reads the profile, with default settings", async () => {
    expect(await getProfile()).toBeNull();
    await saveProfile({ name: "Sam", testDate: "2027-03-13", daysPerWeek: 5, createdAt: 1 });
    expect((await getProfile())!.name).toBe("Sam");
    expect((await getSettings()).reflectionSeconds).toBe(30);
  });

  it("lists attempts newest first and by scenario", async () => {
    await saveAttempt({ id: "a", scenarioId: "s1", mode: "typed", createdAt: 1 });
    await saveAttempt({ id: "b", scenarioId: "s1", mode: "typed", createdAt: 3 });
    await saveAttempt({ id: "c", scenarioId: "s2", mode: "typed", createdAt: 2 });
    expect((await listAttempts()).map((a) => a.id)).toEqual(["b", "c", "a"]);
    expect((await attemptsFor("s1")).map((a) => a.id)).toEqual(["b", "a"]);
  });

  it("stores and deletes recordings on device", async () => {
    const blob = new Blob(["x"], { type: "video/webm" });
    await saveRecording({ id: "r1", attemptId: "a", question: 0, blob, mimeType: "video/webm", createdAt: 1 });
    expect(await recordingsFor("a")).toHaveLength(1);
    await deleteRecording("r1");
    expect(await recordingsFor("a")).toHaveLength(0);
  });
});

describe("backup", () => {
  it("round-trips through export and import, without videos", async () => {
    await saveProfile({ name: "Sam", testDate: null, daysPerWeek: 4, createdAt: 1 });
    await saveAttempt({ id: "a", scenarioId: "s1", mode: "video", createdAt: 1, recordingIds: ["r1"], ratings: { empathy: 3 } });
    await saveCard(newCard("s1", 5));
    await saveAiSettings({ enabled: true, model: "opus", apiKey: "sk-ant-secret", openaiKey: "sk-proj-openai-secret" });
    await saveInterviewNotes({ drafts: { "why-vet": "Calving at Nana’s farm" }, practised: { "why-vet": 7 } });
    const text = JSON.stringify(await exportBackup(10));
    expect(text).not.toContain("r1");
    expect(text).not.toContain("sk-ant-secret");
    expect(text).not.toContain("openai-secret");

    await resetDbForTests();
    await importBackup(parseBackup(text));
    expect((await getProfile())!.daysPerWeek).toBe(4);
    expect((await listAttempts())[0].ratings).toEqual({ empathy: 3 });
    expect(Object.keys(await getCards())).toEqual(["s1"]);
    expect((await getInterviewNotes()).drafts["why-vet"]).toContain("Calving");
  });

  it("rejects files that aren't backups", () => {
    expect(() => parseBackup('{"hello":1}')).toThrow(/doesn’t look like/);
    expect(() => parseBackup('{"app":"paws-and-think","version":99,"attempts":[],"cards":[]}')).toThrow(/newer version/);
    expect(() => parseBackup("not json")).toThrow();
  });

  it("deletes all videos but keeps the attempts", async () => {
    const { saveRecording, videoUsage, deleteAllRecordings, getAttempt } = await import("./db");
    await saveAttempt({ id: "v1", scenarioId: "vet-001", mode: "video", createdAt: 1, recordingIds: ["r1", "r2"], ratings: { empathy: 4 } });
    for (const [id, q] of [["r1", 0], ["r2", 1]] as const)
      await saveRecording({ id, attemptId: "v1", question: q, blob: new Blob(["x".repeat(100)]), mimeType: "video/webm", createdAt: 1 });
    // (fake-indexeddb doesn't keep Blob sizes, so only the count is checked here.)
    expect((await videoUsage()).count).toBe(2);
    await deleteAllRecordings();
    expect(await videoUsage()).toEqual({ count: 0, bytes: 0 });
    const a = await getAttempt("v1");
    expect(a?.recordingIds).toEqual([]);
    expect(a?.ratings).toEqual({ empathy: 4 });
  });
});

