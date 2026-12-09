"use client";

import { useRef, useState } from "react";
import { Button, Card, Eyebrow, Page, TopBar } from "@/components/ui";
import { db } from "@/lib/db";
import { AnswerRecorder, startCamera } from "@/lib/recorder";

/**
 * Records three short clips with different recorder settings and logs what
 * the phone does, so a recording problem on a real device can be diagnosed
 * from one screenshot.
 */
const TYPES = ["video/mp4", "video/mp4;codecs=avc1,mp4a", "video/webm", "video/webm;codecs=vp8,opus"];

type Variant = { label: string; options?: MediaRecorderOptions; timeslice?: number };
const VARIANTS: Variant[] = [
  { label: "A · app settings (MP4, 1 Mbps, 1 s chunks)", options: { mimeType: "video/mp4", videoBitsPerSecond: 1_000_000 }, timeslice: 1000 },
  { label: "B · MP4, no chunks", options: { mimeType: "video/mp4" } },
];
const IDLE_MS = 15_000;
const PRACTICE_CLIP_MS = 10_000;
const CLIP_MS = 3000;
const WAIT_MS = 15_000;

export function CameraCheck() {
  const [lines, setLines] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const preview = useRef<HTMLVideoElement>(null);

  const log = (s: string) => setLines((l) => [...l, s]);

  async function run() {
    setRunning(true);
    setLines([]);
    setCopied(false);
    resetClock();
    log(`Device: ${navigator.userAgent}`);
    log(`Installed app: ${matchMedia("(display-mode: standalone)").matches ? "yes" : "no"}`);
    if (typeof MediaRecorder === "undefined") {
      log("MediaRecorder: NOT AVAILABLE");
      setRunning(false);
      return;
    }
    log("Supported types: " + TYPES.map((t) => `${t}=${safe(() => MediaRecorder.isTypeSupported(t))}`).join(", "));

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: true,
      });
    } catch (e) {
      log(`Camera: FAILED (${(e as Error).name})`);
      setRunning(false);
      return;
    }
    const tracks = stream.getTracks().map((t) => `${t.kind}:${t.readyState}`).join(", ");
    log(`Camera: ok (${tracks})`);
    if (preview.current) preview.current.srcObject = stream;

    for (const v of VARIANTS) {
      log(`— ${v.label}`);
      await recordOnce(stream, v);
    }
    stream.getTracks().forEach((t) => t.stop());
    if (preview.current) preview.current.srcObject = null;
    await practiceLike(`— D · like practice (screen kept awake, camera idle ${IDLE_MS / 1000}s, then ${PRACTICE_CLIP_MS / 1000}s answer)`, IDLE_MS, PRACTICE_CLIP_MS);
    await practiceLike("— E · Finish tapped straight away (0.5s answer)", 3_000, 500);
    await previewSwap();
    log(`Done at ${stamp()}.`);
    setRunning(false);
  }

  /** D: exactly how practice records: the app’s camera call, an idle wait while “reading”, then the app’s recorder. */
  async function practiceLike(label: string, idleMs: number, clipMs: number) {
    log(label);
    // Practice keeps the screen awake, so do the same here.
    let lock: WakeLockSentinel | null = null;
    try {
      lock = (await navigator.wakeLock?.request("screen")) ?? null;
      log(`  keep-awake ${lock ? "on" : "unsupported"}`);
    } catch (e) {
      log(`  keep-awake failed (${(e as Error).name})`);
    }
    const r = await startCamera();
    if ("error" in r) {
      log(`  camera: FAILED (${r.error})`);
      void lock?.release();
      return;
    }
    const stream = r.stream;
    const v = stream.getVideoTracks()[0];
    if (v) {
      v.onmute = () => log(`  ${stamp()} camera muted`);
      v.onunmute = () => log(`  ${stamp()} camera unmuted`);
      v.onended = () => log(`  ${stamp()} camera ended`);
    }
    if (preview.current) preview.current.srcObject = stream;
    log(`  ${stamp()} camera on, waiting like the reading time`);
    await sleep(idleMs);
    log(`  ${stamp()} camera ${v?.readyState}${v?.muted ? ", muted" : ""}`);
    let rec: AnswerRecorder;
    try {
      rec = new AnswerRecorder(stream, MediaRecorder, (s) => log(`  ${s}`));
    } catch (e) {
      log(`  start: FAILED (${(e as Error).name})`);
      stream.getTracks().forEach((t) => t.stop());
      void lock?.release();
      return;
    }
    await sleep(clipMs);
    const blob = await rec.stop();
    log(`  result: ${blob.size} bytes${rec.issue ? ` (${rec.issue})` : ""}`);
    stream.getTracks().forEach((t) => t.stop());
    void lock?.release().catch(() => {});
    if (preview.current) preview.current.srcObject = null;
  }

  /** F: practice swaps camera previews between screens. Do the same (dropping old ones without disconnecting), then record. */
  async function previewSwap() {
    log("— F · previews swapped like practice, then 5s answer");
    const r = await startCamera();
    if ("error" in r) {
      log(`  camera: FAILED (${r.error})`);
      return;
    }
    const stream = r.stream;
    const v = stream.getVideoTracks()[0];
    if (v) {
      v.onmute = () => log(`  ${stamp()} camera muted`);
      v.onunmute = () => log(`  ${stamp()} camera unmuted`);
    }
    const host = preview.current?.parentElement;
    for (let i = 0; i < 3; i++) {
      const el = document.createElement("video");
      el.muted = true;
      el.playsInline = true;
      el.autoplay = true;
      el.style.cssText = "width:1px;height:1px;opacity:0;position:fixed;bottom:0;left:0";
      el.srcObject = stream;
      host?.appendChild(el);
      await sleep(1500);
      el.remove(); // dropped without disconnecting, like the old practice screens
    }
    if (preview.current) preview.current.srcObject = stream;
    log(`  ${stamp()} swapped 3 previews, camera ${v?.readyState}${v?.muted ? ", muted" : ""}`);
    await sleep(3000);
    let rec: AnswerRecorder;
    try {
      rec = new AnswerRecorder(stream, MediaRecorder, (s) => log(`  ${s}`));
    } catch (e) {
      log(`  start: FAILED (${(e as Error).name})`);
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    await sleep(5000);
    const blob = await rec.stop();
    log(`  result: ${blob.size} bytes${rec.issue ? ` (${rec.issue})` : ""}`);
    stream.getTracks().forEach((t) => t.stop());
    if (preview.current) preview.current.srcObject = null;
  }

  async function recordOnce(stream: MediaStream, v: Variant) {
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream, v.options);
    } catch (e) {
      log(`  create: FAILED (${(e as Error).name})`);
      return;
    }
    log(`  created, type "${rec.mimeType}"`);
    const chunks: Blob[] = [];
    let stopped = false;
    rec.onstart = () => log(`  ${stamp()} start event`);
    rec.ondataavailable = (e) => {
      log(`  ${stamp()} data ${e.data?.size ?? 0} bytes`);
      if (e.data?.size) chunks.push(e.data);
    };
    rec.onerror = (e) => log(`  ${stamp()} ERROR ${(e as Event & { error?: DOMException }).error?.name ?? ""}`);
    const stoppedP = new Promise<void>((res) => {
      rec.onstop = () => {
        stopped = true;
        log(`  ${stamp()} stop event`);
        res();
      };
    });
    try {
      if (v.timeslice) rec.start(v.timeslice);
      else rec.start();
    } catch (e) {
      log(`  start: FAILED (${(e as Error).name})`);
      return;
    }
    log(`  state after start: ${rec.state}`);
    await sleep(CLIP_MS);
    log(`  ${stamp()} stopping (state ${rec.state})`);
    try {
      rec.stop();
    } catch (e) {
      log(`  stop: FAILED (${(e as Error).name})`);
    }
    await Promise.race([stoppedP, sleep(WAIT_MS)]);
    if (!stopped) log(`  no stop event after ${WAIT_MS / 1000}s`);
    const blob = new Blob(chunks, { type: rec.mimeType || "video/mp4" });
    log(`  result: ${blob.size} bytes in ${chunks.length} pieces`);
    if (!blob.size) return;
    // Can this phone keep it? Store as bytes, read back, then delete.
    try {
      const data = await blob.arrayBuffer();
      const d = await db();
      await d.put("kv", data, "camera-check");
      const back = (await d.get("kv", "camera-check")) as ArrayBuffer | undefined;
      await d.delete("kv", "camera-check");
      log(`  storage: ${back?.byteLength === data.byteLength ? "ok" : "MISMATCH"}`);
    } catch (e) {
      log(`  storage: FAILED (${(e as Error).name})`);
    }
  }

  const report = lines.join("\n");

  return (
    <>
      <TopBar title="Camera check" back />
      <Page>
        <h1 className="pt-2 text-4xl font-semibold">Camera check</h1>
        <p className="mt-2 text-ink-soft">
          Records two short test clips, then three the way practice does, and shows what your phone does. It takes about a minute. Nothing is
          kept. If video answers aren’t saving, run this and send a screenshot (or the copied report) to whoever set up the app.
        </p>
        <video ref={preview} autoPlay muted playsInline className="mt-5 w-full aspect-[4/3] rounded-2xl bg-black object-cover -scale-x-100" />
        <Button size="lg" className="mt-4" onClick={run} disabled={running} icon="play">
          {running ? "Checking… keep this screen open" : lines.length ? "Run again" : "Start the check"}
        </Button>
        {lines.length > 0 && (
          <Card className="mt-5 p-4">
            <div className="flex items-center justify-between">
              <Eyebrow>Report</Eyebrow>
              <Button
                variant="ghost"
                className="min-h-10 px-3"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(report);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <pre className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed font-mono" data-testid="camera-report">
              {report}
            </pre>
          </Card>
        )}
      </Page>
    </>
  );
}

// Seconds since the check started, for the report.
let t0 = 0;
function resetClock() {
  t0 = performance.now();
}
function stamp() {
  return `${((performance.now() - t0) / 1000).toFixed(1)}s`;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
function safe(f: () => boolean) {
  try {
    return f() ? "yes" : "no";
  } catch {
    return "error";
  }
}
