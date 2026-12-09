/**
 * Camera recording for video-response practice. Recordings never leave the
 * device: blobs go straight into IndexedDB.
 *
 * iPhone Safari records MP4 (H.264/AAC). Chrome records MP4 on recent versions
 * and WebM otherwise. We pick the first type the browser supports.
 */

// Plain "video/mp4" first: some iPhones report a codec-specific type as
// supported but then fail to record with it.
const PREFERRED_TYPES = [
  "video/mp4",
  "video/mp4;codecs=avc1,mp4a",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

export function pickMimeType(isSupported: (t: string) => boolean = (t) => MediaRecorder.isTypeSupported(t)): string {
  for (const t of PREFERRED_TYPES) {
    try {
      if (isSupported(t)) return t;
    } catch {
      /* some browsers throw on unknown types */
    }
  }
  return "";
}

export function recordingSupported(): boolean {
  return typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
}

export type CameraError = "unsupported" | "denied" | "no-camera" | "in-use" | "insecure" | "other";

export function explainCameraError(e: CameraError): string {
  switch (e) {
    case "unsupported":
      return "This browser can’t record video. Try Safari on iPhone or Chrome on Android.";
    case "denied":
      return "Camera or microphone access was blocked. Allow it in your browser’s site settings, then try again.";
    case "no-camera":
      return "We couldn’t find a camera or microphone.";
    case "in-use":
      return "Your camera seems to be in use by another app. Close it and try again.";
    case "insecure":
      return "The camera only works on a secure (https) connection.";
    default:
      return "Something went wrong starting the camera.";
  }
}

export async function startCamera(): Promise<{ stream: MediaStream } | { error: CameraError }> {
  if (typeof window !== "undefined" && !window.isSecureContext) return { error: "insecure" };
  if (!recordingSupported()) return { error: "unsupported" };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      // Plain settings: these are what recorded fine in the camera check on iPhone.
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: true,
    });
    return { stream };
  } catch (err) {
    const name = (err as DOMException)?.name;
    if (name === "NotAllowedError" || name === "SecurityError") return { error: "denied" };
    if (name === "NotFoundError" || name === "OverconstrainedError") return { error: "no-camera" };
    if (name === "NotReadableError" || name === "AbortError") return { error: "in-use" };
    return { error: "other" };
  }
}

export function stopStream(stream: MediaStream | null | undefined) {
  stream?.getTracks().forEach((t) => t.stop());
}

/**
 * Records one answer. Call stop() to get the finished blob.
 *
 * stop() always settles: some phones (seen on iPhone Safari) never fire the
 * recorder's "stop" event, or the recorder fails silently. In those cases we
 * return whatever was captured, possibly nothing, instead of waiting forever.
 * `issue` explains an empty recording, so the review can say what went wrong.
 */
export class AnswerRecorder {
  private rec!: MediaRecorder;
  private chunks: Blob[] = [];
  readonly mimeType: string;
  private done: Promise<Blob>;
  private finish!: () => void;
  private errorName = "";
  private gotStopEvent = false;
  private gotStartEvent = false;
  private stateAtStop = "";
  private stopping = false;
  private restarts = 0;
  private watchdog: ReturnType<typeof setTimeout> | undefined;
  private t0 = Date.now();

  /** How long stop() waits for the browser before giving up. Phones can be slow to finish a video. */
  static STOP_TIMEOUT_MS = 12_000;
  /**
   * Shortest recording we ask the phone to finish. iPhone delivers its first
   * video about 2 seconds in; stopped before then, it never finishes at all.
   * An early "Finish" tap keeps recording in the background until this point.
   */
  static MIN_RECORD_MS = 3_000;
  /** After an early Finish, how long to keep waiting for the phone's first piece of video before stopping anyway. */
  static FIRST_DATA_MAX_MS = 10_000;
  private onFirstData?: () => void;
  /** If nothing has started after this long, start a fresh recorder (seen stalling on iPhone). */
  static START_WATCHDOG_MS = 5_000;

  /** Optional event log, used by the camera check. */
  onLog?: (s: string) => void;

  constructor(
    private stream: MediaStream,
    private Rec: typeof MediaRecorder = MediaRecorder,
    onLog?: (s: string) => void,
  ) {
    this.onLog = onLog;
    const type = pickMimeType((t) => Rec.isTypeSupported(t));
    this.opts = type ? [{ mimeType: type, videoBitsPerSecond: 1_000_000 }, { mimeType: type }, undefined] : [undefined];
    this.begin();
    this.mimeType = this.rec.mimeType || type || "video/mp4";
    let settled = false;
    this.done = new Promise((resolve) => {
      this.finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(this.watchdog);
        resolve(new Blob(this.chunks, { type: this.mimeType }));
      };
    });
  }

  private opts: (MediaRecorderOptions | undefined)[];

  private log(s: string) {
    this.onLog?.(`${((Date.now() - this.t0) / 1000).toFixed(1)}s ${s}`);
  }

  /** Create and start a recorder, trying preferred settings, then simpler ones, then the browser's choice. */
  private begin() {
    let lastError: unknown = null;
    for (const opts of this.opts) {
      try {
        const r = new this.Rec(this.stream, opts);
        this.wire(r);
        try {
          // Chunks every second, so a recording that ends badly keeps most of the answer.
          r.start(1000);
        } catch {
          r.start();
        }
        this.rec = r;
        this.log(`recorder started (${r.mimeType || opts?.mimeType || "default type"}, state ${r.state})`);
        this.watchdog = setTimeout(() => this.checkStarted(), AnswerRecorder.START_WATCHDOG_MS);
        return;
      } catch (e) {
        lastError = e;
        this.log(`couldn’t start with ${opts?.mimeType ?? "defaults"} (${(e as Error)?.name})`);
      }
    }
    throw lastError ?? new Error("Couldn’t start recording");
  }

  private checkStarted() {
    if (this.stopping || this.gotStartEvent || this.chunks.length || this.restarts >= 2) return;
    this.restarts++;
    this.log(`nothing recorded yet: restarting the recorder (try ${this.restarts + 1})`);
    const old = this.rec;
    old.ondataavailable = old.onstart = old.onstop = old.onerror = null;
    try {
      old.stop();
    } catch {
      /* already stopped */
    }
    try {
      this.begin();
    } catch {
      /* keep the old one; stop() will report the problem */
    }
  }

  private wire(r: MediaRecorder) {
    r.ondataavailable = (e) => {
      this.log(`data ${e.data?.size ?? 0} bytes`);
      if (e.data && e.data.size) {
        this.chunks.push(e.data);
        const go = this.onFirstData;
        this.onFirstData = undefined;
        go?.();
      }
    };
    r.onstart = () => {
      this.log("start event");
      this.gotStartEvent = true;
    };
    r.onstop = () => {
      this.log("stop event");
      this.gotStopEvent = true;
      this.finish?.();
    };
    r.onerror = (e) => {
      const err = (e as Event & { error?: DOMException }).error;
      this.errorName = err?.name || "error";
      this.log(`error ${this.errorName}`);
      this.finish?.();
    };
  }

  private trackState(): string {
    try {
      const v = this.stream.getVideoTracks?.()[0];
      if (!v) return "no camera track";
      return `camera ${v.readyState}${v.muted ? ", muted" : ""}`;
    } catch {
      return "camera ?";
    }
  }

  /** Why the recording came out empty, in plain words (empty string if it didn't). */
  get issue(): string {
    if (this.chunks.length) return "";
    const detail = ` [${this.mimeType || "no type"}; started ${this.gotStartEvent ? "yes" : "no"}; state at stop ${this.stateAtStop || "?"}; ${this.trackState()}${this.restarts ? `; restarted ${this.restarts}x` : ""}]`;
    if (this.errorName) return `the recorder stopped with an error (${this.errorName})${detail}`;
    if (!this.gotStopEvent) return `the phone never finished the recording${detail}`;
    return `the phone recorded no video data${detail}`;
  }

  stop(): Promise<Blob> {
    if (this.stopping) return this.done;
    this.stopping = true;
    clearTimeout(this.watchdog);
    if (this.rec.state === "inactive") {
      this.stopNow();
      return this.done;
    }
    const elapsed = Date.now() - this.t0;
    const minWait = Math.max(0, AnswerRecorder.MIN_RECORD_MS - elapsed);
    // Stop once the minimum has passed AND the phone has handed over some video (or we've waited long enough).
    let minDone = minWait === 0;
    let dataDone = this.chunks.length > 0;
    let stopped = false;
    const maybeStop = () => {
      if (stopped || !minDone || !dataDone) return;
      stopped = true;
      this.stopNow();
    };
    if (minDone && dataDone) {
      maybeStop();
      return this.done;
    }
    this.log(`finish tapped early: still recording until the phone has saved some video`);
    if (!minDone)
      setTimeout(() => {
        minDone = true;
        maybeStop();
      }, minWait);
    if (!dataDone) {
      this.onFirstData = () => {
        dataDone = true;
        maybeStop();
      };
      setTimeout(() => {
        if (!dataDone) this.log(`no video from the phone after ${AnswerRecorder.FIRST_DATA_MAX_MS / 1000}s: stopping anyway`);
        dataDone = minDone = true;
        maybeStop();
      }, Math.max(minWait, AnswerRecorder.FIRST_DATA_MAX_MS - elapsed));
    }
    return this.done;
  }

  private stopNow() {
    this.stateAtStop ||= this.rec.state;
    this.log(`stopping (state ${this.rec.state}, ${this.trackState()})`);
    if (this.rec.state === "inactive") {
      // Already stopped (or never really started): let any last data event land, then finish.
      setTimeout(this.finish, 300);
      return;
    }
    try {
      this.rec.requestData?.(); // flush what's buffered, in case "stop" never fires
    } catch {
      /* not supported */
    }
    try {
      this.rec.stop();
    } catch {
      this.finish();
    }
    setTimeout(this.finish, AnswerRecorder.STOP_TIMEOUT_MS);
  }
}

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
