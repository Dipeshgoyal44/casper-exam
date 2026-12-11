/**
 * Local-first storage in IndexedDB. Nothing leaves the device unless the user
 * exports a backup file themselves.
 */
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Aspect } from "@/content/types";
import type { AiFeedback, AiModel } from "./ai-feedback";
import type { AspectStats, Card } from "./srs";

export type Profile = {
  name: string;
  /** YYYY-MM-DD, or null if not booked yet. */
  testDate: string | null;
  daysPerWeek: number;
  createdAt: number;
};

export type Settings = {
  theme: "system" | "light" | "dark";
  reflectionSeconds: number;
  mmiReadingSeconds: number;
  readAloud: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: "system",
  reflectionSeconds: 30,
  mmiReadingSeconds: 120,
  readAloud: false,
};

export type AttemptMode = "typed" | "video" | "mmi" | "drive";

export type Attempt = {
  id: string;
  scenarioId: string;
  mode: AttemptMode;
  createdAt: number;
  /** Typed answers, one per question. */
  answers?: [string, string];
  /** Seconds spent typing (typed mode), for words per minute. */
  typingSeconds?: number;
  /** Recording ids, one per question (video mode). */
  recordingIds?: string[];
  ratings?: Partial<Record<Aspect, number>>;
  improve?: string;
  /** Set when this attempt is a redo of an earlier one. */
  redoOf?: string;
  /** Set when this attempt was part of a full mock. */
  mockId?: string;
  /** Feedback giver's notes (drive mode). */
  partnerNotes?: string;
  /** Why a video answer didn't save, if it didn't. Shown on the review. */
  videoIssue?: string;
  /** Step-by-step log from a video session that had a problem, for diagnosis. */
  videoLog?: string[];
  /** What was said in each video answer, transcribed for AI feedback. */
  transcripts?: [string, string];
  /** Optional AI feedback on typed answers, or on transcripts of video answers. */
  aiFeedback?: AiFeedback;
};

export type Recording = { id: string; attemptId: string; question: number; blob: Blob; mimeType: string; createdAt: number };

/**
 * How a recording is kept in IndexedDB. Video is stored as raw bytes, not a
 * Blob: Safari on iPhone can fail to store large Blobs in IndexedDB.
 * Older recordings may still have `blob`.
 */
type StoredRecording = Omit<Recording, "blob"> & { blob?: Blob; data?: ArrayBuffer; size?: number };

function fromStored(r: StoredRecording): Recording {
  const blob = r.blob ?? new Blob(r.data ? [r.data] : [], { type: r.mimeType });
  return { id: r.id, attemptId: r.attemptId, question: r.question, mimeType: r.mimeType, createdAt: r.createdAt, blob };
}

interface PawsDB extends DBSchema {
  kv: { key: string; value: unknown };
  attempts: { key: string; value: Attempt; indexes: { byScenario: string; byDate: number } };
  cards: { key: string; value: Card };
  recordings: { key: string; value: StoredRecording; indexes: { byAttempt: string } };
}

const DB_NAME = "paws-and-think";
let dbPromise: Promise<IDBPDatabase<PawsDB>> | null = null;

export function db(): Promise<IDBPDatabase<PawsDB>> {
  dbPromise ??= openDB<PawsDB>(DB_NAME, 1, {
    upgrade(d) {
      d.createObjectStore("kv");
      const a = d.createObjectStore("attempts", { keyPath: "id" });
      a.createIndex("byScenario", "scenarioId");
      a.createIndex("byDate", "createdAt");
      d.createObjectStore("cards", { keyPath: "scenarioId" });
      const r = d.createObjectStore("recordings", { keyPath: "id" });
      r.createIndex("byAttempt", "attemptId");
    },
  });
  return dbPromise;
}

/** For tests. */
export async function resetDbForTests() {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
  await new Promise<void>((res, rej) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => res();
    req.onerror = () => rej(req.error);
  });
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

// ---- key/value ----
export async function getProfile() {
  return ((await (await db()).get("kv", "profile")) as Profile | undefined) ?? null;
}
export async function saveProfile(p: Profile) {
  await (await db()).put("kv", p, "profile");
}
export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...((await (await db()).get("kv", "settings")) as Partial<Settings> | undefined) };
}
export async function saveSettings(s: Settings) {
  await (await db()).put("kv", s, "settings");
}
export async function getAspectStats(): Promise<AspectStats> {
  return ((await (await db()).get("kv", "aspectStats")) as AspectStats | undefined) ?? {};
}
export async function saveAspectStats(s: AspectStats) {
  await (await db()).put("kv", s, "aspectStats");
}

/** Interview bank: private notes and when each question was last practised. */
export type InterviewNotes = { drafts: Record<string, string>; practised: Record<string, number> };
export async function getInterviewNotes(): Promise<InterviewNotes> {
  const v = (await (await db()).get("kv", "interview")) as Partial<InterviewNotes> | undefined;
  return { drafts: v?.drafts ?? {}, practised: v?.practised ?? {} };
}
export async function saveInterviewNotes(n: InterviewNotes) {
  await (await db()).put("kv", n, "interview");
}

/** A real experience she can draw on in answers: work, study, whānau, sport… */
export type Story = { id: string; title: string; what: string; learned: string; skills: Aspect[]; createdAt: number; updatedAt: number };
export async function getStories(): Promise<Story[]> {
  return ((await (await db()).get("kv", "stories")) as Story[] | undefined) ?? [];
}
export async function saveStories(list: Story[]) {
  await (await db()).put("kv", list, "stories");
}

/** Small ticks for the plan: official practice test, checklist items, stickers already celebrated. */
export type PlanFlags = { officialDone: boolean; checklist: Record<string, boolean>; stickersSeen: string[] };
export const DEFAULT_FLAGS: PlanFlags = { officialDone: false, checklist: {}, stickersSeen: [] };
export async function getFlags(): Promise<PlanFlags> {
  return { ...DEFAULT_FLAGS, ...((await (await db()).get("kv", "flags")) as Partial<PlanFlags> | undefined) };
}
export async function saveFlags(f: PlanFlags) {
  await (await db()).put("kv", f, "flags");
}

/**
 * AI feedback settings. Kept apart from Settings so the API key is never put
 * in a backup file.
 */
/** `apiKey` is the Anthropic key; `openaiKey` is used when an OpenAI model is chosen. */
export type AiSettings = { enabled: boolean; model: AiModel; apiKey: string; openaiKey: string };
export const DEFAULT_AI: AiSettings = { enabled: false, model: "opus", apiKey: "", openaiKey: "" };
export async function getAiSettings(): Promise<AiSettings> {
  return { ...DEFAULT_AI, ...((await (await db()).get("kv", "ai")) as Partial<AiSettings> | undefined) };
}
export async function saveAiSettings(a: AiSettings) {
  await (await db()).put("kv", a, "ai");
}

// ---- attempts & cards ----
export async function saveAttempt(a: Attempt) {
  await (await db()).put("attempts", a);
}
export async function getAttempt(id: string) {
  return (await db()).get("attempts", id);
}
export async function listAttempts(): Promise<Attempt[]> {
  return (await (await db()).getAllFromIndex("attempts", "byDate")).reverse();
}
export async function attemptsFor(scenarioId: string) {
  return (await (await db()).getAllFromIndex("attempts", "byScenario", scenarioId)).sort((a, b) => b.createdAt - a.createdAt);
}
export async function getCards(): Promise<Record<string, Card>> {
  const all = await (await db()).getAll("cards");
  return Object.fromEntries(all.map((c) => [c.scenarioId, c]));
}
export async function saveCard(c: Card) {
  await (await db()).put("cards", c);
}

// ---- recordings (stay on device) ----
export async function saveRecording(r: Recording) {
  // Read the bytes before opening the transaction: an await inside it would end it.
  const data = await blobBytes(r.blob);
  const { blob: _blob, ...rest } = r;
  void _blob;
  await (await db()).put("recordings", { ...rest, data, size: data.byteLength });
}
export async function recordingsFor(attemptId: string): Promise<Recording[]> {
  return (await (await db()).getAllFromIndex("recordings", "byAttempt", attemptId)).map(fromStored).sort((a, b) => a.question - b.question);
}

function blobBytes(b: Blob): Promise<ArrayBuffer> {
  if (typeof b.arrayBuffer === "function") return b.arrayBuffer();
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result as ArrayBuffer);
    fr.onerror = () => rej(fr.error);
    fr.readAsArrayBuffer(b);
  });
}
export async function getRecording(id: string): Promise<Recording | null> {
  const r = await (await db()).get("recordings", id);
  return r ? fromStored(r) : null;
}
export async function deleteRecording(id: string) {
  await (await db()).delete("recordings", id);
}

/** How many videos are stored and how much space they take. */
export async function videoUsage(): Promise<{ count: number; bytes: number }> {
  const all = await (await db()).getAll("recordings");
  return { count: all.length, bytes: all.reduce((n, r) => n + (Number(r.size ?? r.blob?.size) || 0), 0) };
}

/** Deletes every recording. Attempts, ratings and notes are kept. */
export async function deleteAllRecordings() {
  const d = await db();
  const tx = d.transaction(["recordings", "attempts"], "readwrite");
  await tx.objectStore("recordings").clear();
  const attempts = tx.objectStore("attempts");
  for (const a of await attempts.getAll()) {
    if (a.recordingIds?.length) await attempts.put({ ...a, recordingIds: [] });
  }
  await tx.done;
}

// ---- backup ----
export const BACKUP_VERSION = 1;
export type Backup = {
  app: "paws-and-think";
  version: number;
  exportedAt: number;
  profile: Profile | null;
  settings: Settings;
  aspectStats: AspectStats;
  attempts: Attempt[];
  cards: Card[];
  /** Added later, so older backups may not have it. */
  interview?: InterviewNotes;
  stories?: Story[];
  flags?: PlanFlags;
};

/** Videos are not included: they're large and stay on this device. */
export async function exportBackup(now = Date.now()): Promise<Backup> {
  const d = await db();
  return {
    app: "paws-and-think",
    version: BACKUP_VERSION,
    exportedAt: now,
    profile: await getProfile(),
    settings: await getSettings(),
    aspectStats: await getAspectStats(),
    attempts: (await d.getAll("attempts")).map((a) => ({ ...a, recordingIds: undefined })),
    cards: await d.getAll("cards"),
    interview: await getInterviewNotes(),
    stories: await getStories(),
    flags: await getFlags(),
  };
}

export function parseBackup(text: string): Backup {
  const data = JSON.parse(text);
  if (data?.app !== "paws-and-think" || typeof data.version !== "number") {
    throw new Error("This doesn’t look like a Paws and Think backup file.");
  }
  if (data.version > BACKUP_VERSION) {
    throw new Error("This backup is from a newer version of the app. Update the app and try again.");
  }
  if (!Array.isArray(data.attempts) || !Array.isArray(data.cards)) {
    throw new Error("The backup file is incomplete.");
  }
  return data as Backup;
}

/** Replaces practice history with the backup. Recordings on this device are kept. */
export async function importBackup(b: Backup) {
  const d = await db();
  const tx = d.transaction(["kv", "attempts", "cards"], "readwrite");
  await tx.objectStore("attempts").clear();
  await tx.objectStore("cards").clear();
  for (const a of b.attempts) await tx.objectStore("attempts").put(a);
  for (const c of b.cards) await tx.objectStore("cards").put(c);
  if (b.profile) await tx.objectStore("kv").put(b.profile, "profile");
  await tx.objectStore("kv").put({ ...DEFAULT_SETTINGS, ...b.settings }, "settings");
  await tx.objectStore("kv").put(b.aspectStats ?? {}, "aspectStats");
  if (b.interview) await tx.objectStore("kv").put(b.interview, "interview");
  if (b.stories) await tx.objectStore("kv").put(b.stories, "stories");
  if (b.flags) await tx.objectStore("kv").put(b.flags, "flags");
  await tx.done;
}
