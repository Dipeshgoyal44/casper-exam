/**
 * Camera recording for video-response practice. Recordings never leave the
 * device: blobs go straight into IndexedDB.
 *
 * iPhone Safari records MP4 (H.264/AAC). Chrome records MP4 on recent versions
 * and WebM otherwise. We pick the first type the browser supports.
 */

const PREFERRED_TYPES = [
  "video/mp4;codecs=avc1,mp4a",
  "video/mp4",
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

/** Records one answer. Call stop() to get the finished blob. */
export class AnswerRecorder {
  private rec: MediaRecorder;
  private chunks: Blob[] = [];
  readonly mimeType: string;
  private done: Promise<Blob>;

  constructor(stream: MediaStream) {
    const type = pickMimeType();
    // ~1 Mbps keeps a 60s answer around 7–8 MB.
    this.rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 1_000_000 } : undefined);
    this.mimeType = this.rec.mimeType || type || "video/webm";
    this.done = new Promise((resolve) => {
      this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
      this.rec.onstop = () => resolve(new Blob(this.chunks, { type: this.mimeType }));
    });
    this.rec.start(1000);
  }

  stop(): Promise<Blob> {
    if (this.rec.state !== "inactive") this.rec.stop();
    return this.done;
  }
}

export function formatBytes(n: number): string {
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
