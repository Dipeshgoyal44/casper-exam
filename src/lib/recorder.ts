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
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 } },
      audio: { echoCancellation: true, noiseSuppression: true },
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
  private rec: MediaRecorder;
  private chunks: Blob[] = [];
  readonly mimeType: string;
  private done: Promise<Blob>;
  private finish!: () => void;
  private errorName = "";
  private gotStopEvent = false;
  private gotStartEvent = false;
  private stateAtStop = "";

  /** How long stop() waits for the browser before giving up. Phones can be slow to finish a video. */
  static STOP_TIMEOUT_MS = 12_000;

  constructor(stream: MediaStream, Rec: typeof MediaRecorder = MediaRecorder) {
    const type = pickMimeType((t) => Rec.isTypeSupported(t));
    // Try our preferred settings, then simpler ones, then let the browser choose.
    const attempts: (MediaRecorderOptions | undefined)[] = type
      ? [{ mimeType: type, videoBitsPerSecond: 1_000_000 }, { mimeType: type }, undefined]
      : [undefined];
    let rec: MediaRecorder | null = null;
    let lastError: unknown = null;
    for (const opts of attempts) {
      try {
        const r = new Rec(stream, opts);
        this.wire(r);
        try {
          // Chunks every second, so a recording that ends badly keeps most of the answer.
          r.start(1000);
        } catch {
          r.start();
        }
        rec = r;
        break;
      } catch (e) {
        lastError = e;
      }
    }
    if (!rec) throw lastError ?? new Error("Couldn’t start recording");
    this.rec = rec;
    this.mimeType = rec.mimeType || type || "video/mp4";
    let settled = false;
    this.done = new Promise((resolve) => {
      this.finish = () => {
        if (settled) return;
        settled = true;
        resolve(new Blob(this.chunks, { type: this.mimeType }));
      };
    });
  }

  private wire(r: MediaRecorder) {
    r.ondataavailable = (e) => {
      if (e.data && e.data.size) this.chunks.push(e.data);
    };
    r.onstart = () => {
      this.gotStartEvent = true;
    };
    r.onstop = () => {
      this.gotStopEvent = true;
      this.finish?.();
    };
    r.onerror = (e) => {
      const err = (e as Event & { error?: DOMException }).error;
      this.errorName = err?.name || "error";
      this.finish?.();
    };
  }

  /** Why the recording came out empty, in plain words (empty string if it didn't). */
  get issue(): string {
    if (this.chunks.length) return "";
    const detail = ` [${this.mimeType || "no type"}; started ${this.gotStartEvent ? "yes" : "no"}; state at stop ${this.stateAtStop || "?"}]`;
    if (this.errorName) return `the recorder stopped with an error (${this.errorName})${detail}`;
    if (!this.gotStopEvent) return `the phone never finished the recording${detail}`;
    return `the phone recorded no video data${detail}`;
  }

  stop(): Promise<Blob> {
    this.stateAtStop ||= this.rec.state;
    if (this.rec.state === "inactive") {
      // Already stopped (or never really started): let any last data event land, then finish.
      setTimeout(this.finish, 300);
    } else {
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
    return this.done;
  }
}

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
