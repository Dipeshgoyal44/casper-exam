import { beforeEach, describe, expect, it } from "vitest";
import { AnswerRecorder, formatBytes, pickMimeType } from "./recorder";

describe("pickMimeType", () => {
  it("prefers MP4 when supported (iPhone Safari, newer Chrome)", () => {
    expect(pickMimeType((t) => t.startsWith("video/mp4"))).toBe("video/mp4");
  });
  it("uses the codec-specific MP4 type if plain MP4 isn't listed", () => {
    expect(pickMimeType((t) => t === "video/mp4;codecs=avc1,mp4a")).toBe("video/mp4;codecs=avc1,mp4a");
  });
  it("falls back to WebM (older Android Chrome)", () => {
    expect(pickMimeType((t) => t.startsWith("video/webm"))).toBe("video/webm;codecs=vp9,opus");
  });
  it("returns empty when nothing is supported, and survives browsers that throw", () => {
    expect(pickMimeType(() => false)).toBe("");
    expect(
      pickMimeType(() => {
        throw new Error("nope");
      }),
    ).toBe("");
  });
});

describe("formatBytes", () => {
  it("formats sizes", () => {
    expect(formatBytes(500)).toBe("1 KB");
    expect(formatBytes(7.5 * 1024 * 1024)).toBe("7.5 MB");
  });
});

describe("AnswerRecorder", () => {
  beforeEach(() => {
    AnswerRecorder.MIN_RECORD_MS = 0;
    AnswerRecorder.FIRST_DATA_MAX_MS = 0;
  });
  class FakeRec {
    static isTypeSupported = () => true;
    state: "inactive" | "recording" = "inactive";
    mimeType = "video/mp4";
    ondataavailable: ((e: { data: Blob }) => void) | null = null;
    onstop: (() => void) | null = null;
    onerror: (() => void) | null = null;
    static mode: "normal" | "silent" | "dies" = "normal";
    start() {
      this.state = "recording";
      if (FakeRec.mode === "dies") this.state = "inactive";
    }
    stop() {
      this.ondataavailable?.({ data: new Blob(["abc"]) });
      this.state = "inactive";
      if (FakeRec.mode === "normal") this.onstop?.();
    }
  }
  const fakeStream = { getVideoTracks: () => [] } as unknown as MediaStream;
  const make = () => new AnswerRecorder(fakeStream, FakeRec as unknown as typeof MediaRecorder);

  it("returns the recording when the browser reports it stopped", async () => {
    FakeRec.mode = "normal";
    expect((await make().stop()).size).toBe(3);
  });

  it("doesn’t hang when the browser never reports stopping (seen on iPhone)", async () => {
    FakeRec.mode = "silent";
    AnswerRecorder.STOP_TIMEOUT_MS = 50;
    expect((await make().stop()).size).toBe(3);
  });

  it("doesn’t hang when the recorder died before stop, and says why", async () => {
    FakeRec.mode = "dies";
    const r = make();
    expect((await r.stop()).size).toBe(0);
    expect(r.issue).toMatch(/^the phone never finished the recording \[video\/mp4; started no; state at stop inactive; no camera track\]$/);
  });

  it("falls back to simpler settings when the preferred ones fail", async () => {
    FakeRec.mode = "normal";
    const used: unknown[] = [];
    class Picky extends FakeRec {
      constructor(_s: unknown, opts?: { videoBitsPerSecond?: number }) {
        super();
        used.push(opts);
        if (opts?.videoBitsPerSecond) throw new DOMException("no", "NotSupportedError");
      }
    }
    const r = new AnswerRecorder(fakeStream, Picky as unknown as typeof MediaRecorder);
    expect(used).toHaveLength(2);
    expect((await r.stop()).size).toBe(3);
    expect(r.issue).toBe("");
  });

  it("restarts a recorder that never starts, and keeps the new one’s recording", async () => {
    let made = 0;
    class Stalls extends FakeRec {
      n = ++made;
      start() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
        if (this.n === 1) return; // the stalled one gives nothing
        this.ondataavailable?.({ data: new Blob(["abcd"]) });
        this.onstop?.();
      }
    }
    AnswerRecorder.START_WATCHDOG_MS = 20;
    const r = new AnswerRecorder(fakeStream, Stalls as unknown as typeof MediaRecorder);
    await new Promise((res) => setTimeout(res, 60));
    expect(made).toBe(3); // restarted twice (no start event in this fake), then gives up
    expect((await r.stop()).size).toBe(4);
  });

  it("keeps recording until the phone can save something when Finish is tapped straight away", async () => {
    FakeRec.mode = "normal";
    AnswerRecorder.MIN_RECORD_MS = 80;
    let stoppedAt = 0;
    class Timed extends FakeRec {
      stop() {
        stoppedAt = Date.now();
        super.stop();
      }
    }
    const t = Date.now();
    const r = new AnswerRecorder(fakeStream, Timed as unknown as typeof MediaRecorder);
    const blob = await r.stop();
    expect(stoppedAt - t).toBeGreaterThanOrEqual(75);
    expect(blob.size).toBe(3);
  });

  it("after an early Finish, waits for the phone's first video before stopping", async () => {
    AnswerRecorder.FIRST_DATA_MAX_MS = 1_000;
    let stopped = false;
    class Late {
      static isTypeSupported = () => true;
      state = "inactive";
      mimeType = "video/mp4";
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      onstart = null;
      onerror = null;
      start() {
        this.state = "recording";
        // Like iPhone in practice: the first piece of video comes late.
        setTimeout(() => this.ondataavailable?.({ data: new Blob(["first"]) }), 120);
      }
      stop() {
        stopped = true;
        this.state = "inactive";
        this.onstop?.();
      }
    }
    const r = new AnswerRecorder(fakeStream, Late as unknown as typeof MediaRecorder);
    const p = r.stop();
    await new Promise((res) => setTimeout(res, 60));
    expect(stopped).toBe(false); // still waiting for video
    expect((await p).size).toBe(5);
    expect(stopped).toBe(true);
  });
});
