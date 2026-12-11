import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test("video response: countdown, record each question, replay and delete", async ({ page }) => {
  await onboard(page);
  await page.goto("/session/work-001?mode=video");
  await expect(page.getByRole("radio", { name: "Video" })).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Turn on camera" }).click();
  await expect(page.getByLabel("Camera preview")).toBeVisible();
  await page.getByRole("button", { name: "Start the clock" }).click();

  // Think time, then the 10-second countdown (can't be skipped).
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByText("Question 1 of 2")).toBeVisible();
  await expect(page.getByText("Recording starts in")).toBeVisible();
  await expect(page.getByRole("button", { name: /Finish/ })).toHaveCount(0);

  // Recording starts on its own after 10 seconds.
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId("timer")).toContainText(/0:(59|58|57|1:00)|1:00/);
  await page.waitForTimeout(2500);
  await page.getByRole("button", { name: "Finish, next question" }).click();

  await expect(page.getByText("Question 2 of 2")).toBeVisible();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(2500);
  await page.getByRole("button", { name: "Finish answer" }).click();

  // Review shows both recordings, playable, and they can be deleted.
  await expect(page).toHaveURL(/\/review\?attempt=/, { timeout: 15_000 });
  const videos = page.locator("video[src^='blob:']");
  await expect(videos).toHaveCount(2);
  const duration = await videos.first().evaluate(
    (v: HTMLVideoElement) =>
      new Promise<number>((res) => {
        if (v.readyState >= 1) return res(v.duration);
        v.onloadedmetadata = () => res(v.duration);
        setTimeout(() => res(-1), 5000);
      }),
  );
  expect(duration === Infinity || duration > 0).toBeTruthy(); // WebM from MediaRecorder can report Infinity
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete recording 1" }).click();
  await expect(videos).toHaveCount(1);
  await page.reload();
  await expect(page.locator("video[src^='blob:']")).toHaveCount(1);
  await expect(page.getByText("No recording (answered out loud, or deleted).")).toBeVisible();

  // Settings shows what's stored and can clear it all.
  await page.goto("/settings");
  await expect(page.getByTestId("video-usage")).toContainText(/^1 video · /);
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete all videos" }).click();
  await expect(page.getByTestId("video-usage")).toHaveText("No videos saved");
});

test("video without a camera: answer out loud with the same timings", async ({ page }) => {
  await onboard(page);
  await page.goto("/session/vet-004?mode=video");
  await page.getByRole("button", { name: "Answer out loud without recording" }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByText("No camera: say your answer out loud")).toBeVisible();
  await expect(page.getByRole("status").getByText("Answer out loud")).toBeVisible({ timeout: 15_000 });
});

test("a recorder that never produces video (seen on iPhone) doesn't hang, and the review says why", async ({ page }) => {
  test.setTimeout(90_000);
  // Replace MediaRecorder with one that starts but never delivers data or a stop event.
  await page.addInitScript(() => {
    class SilentRecorder extends EventTarget {
      static isTypeSupported() {
        return true;
      }
      state = "inactive";
      mimeType = "video/mp4";
      ondataavailable = null;
      onstop = null;
      onerror = null;
      start() {
        this.state = "recording";
      }
      requestData() {}
      stop() {
        this.state = "inactive";
      }
    }
    (window as unknown as { MediaRecorder: unknown }).MediaRecorder = SilentRecorder;
  });
  await onboard(page);
  await page.goto("/session/work-001?mode=video");
  await page.getByRole("button", { name: "Turn on camera" }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Finish, next question" }).click();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Finish answer" }).click();

  await expect(page).toHaveURL(/\/review\?attempt=/, { timeout: 40_000 });
  const issue = page.getByTestId("video-issue");
  await expect(issue).toContainText("Question 1: the phone never finished the recording");
  await expect(issue).toContainText("Question 2:");
  await expect(page.getByText("This video didn’t save.").first()).toBeVisible();
  await issue.getByText("Technical details").click();
  await expect(page.getByTestId("video-log")).toContainText("step: record q1");
  await expect(page.getByTestId("video-log")).toContainText("q1 0 bytes");
});

test("recorded answers are listed on Your videos, playable and linked from Settings and Progress", async ({ page }) => {
  await onboard(page);
  await page.goto("/videos");
  await expect(page.getByText("No videos yet")).toBeVisible();

  await page.goto("/session/work-001?mode=video");
  await page.getByRole("button", { name: "Turn on camera" }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Finish, next question" }).click();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  await page.getByRole("button", { name: "Finish answer" }).click();
  await expect(page).toHaveURL(/\/review\?attempt=/, { timeout: 15_000 });
  await expect(page.getByRole("button", { name: "Save recording 1 to phone" })).toBeVisible();

  await page.goto("/settings");
  await page.getByRole("link", { name: "See your videos" }).click();
  await expect(page.getByRole("heading", { name: "Your videos" })).toBeVisible();
  const item = page.getByTestId("video-attempt");
  await expect(item).toHaveCount(1);
  await expect(item.getByRole("button", { name: "Save to phone" })).toHaveCount(2);
  await item.getByRole("button", { name: "Play" }).first().click();
  await expect(item.getByLabel("Recorded answer")).toBeVisible();

  await page.goto("/progress");
  await expect(page.getByRole("link", { name: "Your videos" })).toBeVisible();
});

test("camera check records test clips and reports what happened", async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page);
  await page.goto("/settings");
  await page.getByRole("link", { name: "Camera check" }).click();
  await page.getByRole("button", { name: "Start the check" }).click();
  const report = page.getByTestId("camera-report");
  await expect(report).toContainText("Camera: ok", { timeout: 10_000 });
  await expect(report).toContainText("Done at", { timeout: 110_000 });
  await expect(report).toContainText("— D · like practice");
  await expect(report).toContainText("— E · Finish tapped straight away");
  await expect(report).toContainText("— F · previews swapped");
  await expect(report).toContainText(/result: [1-9]\d+ bytes\n/);
  await expect(report).toContainText("storage: ok");
});

test("tapping Finish straight away still saves the video (iPhone can be slow to send its first video)", async ({ page }) => {
  // Like her iPhone in practice: the first video comes 4s in, and stopped before that it never finishes.
  await page.addInitScript(() => {
    class SlowStartRecorder {
      static isTypeSupported() {
        return true;
      }
      state = "inactive";
      mimeType = "video/mp4";
      startedAt = 0;
      tick: ReturnType<typeof setInterval> | undefined;
      gotData = false;
      ondataavailable: ((e: { data: Blob }) => void) | null = null;
      onstart: (() => void) | null = null;
      onstop: (() => void) | null = null;
      onerror = null;
      start() {
        this.state = "recording";
        this.startedAt = Date.now();
        setTimeout(() => this.onstart?.(), 0);
        setTimeout(() => {
          this.tick = setInterval(() => {
            this.gotData = true;
            this.ondataavailable?.({ data: new Blob([new Uint8Array(3000)], { type: "video/mp4" }) });
          }, 1000);
        }, 3000);
      }
      requestData() {}
      stop() {
        this.state = "inactive";
        clearInterval(this.tick);
        if (!this.gotData) return;
        this.ondataavailable?.({ data: new Blob([new Uint8Array(5000)], { type: "video/mp4" }) });
        this.onstop?.();
      }
    }
    (window as unknown as { MediaRecorder: unknown }).MediaRecorder = SlowStartRecorder;
  });
  await onboard(page);
  await page.goto("/session/work-001?mode=video");
  await page.getByRole("button", { name: "Turn on camera" }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Finish, next question" }).click();
  await expect(page.getByRole("status").getByText("Recording")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Finish answer" }).click();

  await expect(page).toHaveURL(/\/review\?attempt=/, { timeout: 30_000 });
  await expect(page.getByTestId("video-issue")).toHaveCount(0);
  await expect(page.getByText("This video didn’t save.")).toHaveCount(0);
});

/** A short spoken-sounding clip (a 1-second tone as WAV) standing in for a video from the camera app. */
function clip() {
  const rate = 16000;
  const n = rate;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24);
  buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin((i / rate) * 2 * Math.PI * 440) * 8000), 44 + i * 2);
  return { name: "answer.wav", mimeType: "audio/wav", buffer: buf };
}

test("phone camera app: each answer comes back into the app, then AI feedback from a transcript", async ({ page }) => {
  test.setTimeout(90_000);
  const OPENAI_KEY = "sk-proj-" + "z".repeat(40);
  const transcribed: { key?: string; type: string; size: number }[] = [];
  let feedbackBody: { answers: string[]; spoken: boolean; model: string } | null = null;
  await page.route("**/api/transcribe", async (route) => {
    const req = route.request();
    const body = req.postDataBuffer()!;
    transcribed.push({ key: req.headers()["x-user-api-key"], type: /audio\/wav/.test(body.toString("latin1")) ? "wav" : "other", size: body.length });
    await route.fulfill({ json: { text: `I would listen to everyone first, answer ${transcribed.length}.` } });
  });
  await page.route("**/api/feedback", async (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: { serverKey: false, openaiServerKey: false } });
    feedbackBody = req.postDataJSON();
    await route.fulfill({
      json: { feedback: { summary: "Clear and kind.", strengths: ["You listened first."], improve: "Name a next step.", aspects: [], model: "openai", createdAt: Date.now() } },
    });
  });
  await onboard(page);
  await page.goto("/settings");
  await page.getByRole("switch", { name: "AI feedback" }).click();
  await page.getByRole("radio", { name: /OpenAI/ }).click();
  await page.getByLabel("Your OpenAI API key").fill(OPENAI_KEY);
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("Your key is saved")).toBeVisible();

  await page.goto("/session/work-001?mode=video");
  await page.getByRole("button", { name: /Use the phone’s camera app/ }).click();
  await expect(page.getByTestId("native-camera-note")).toBeVisible();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByText("tap Record and your camera will open")).toBeVisible();

  // Q1: tap Record, "film" a clip; the app moves on by itself.
  const record = page.getByText("Record your answer");
  await expect(record).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(600); // a real recording takes far longer than the double-tap guard
  await record.click();
  await page.getByTestId("native-camera-input").setInputFiles(clip());
  await expect(page.getByText("Question 2 of 2")).toBeVisible();

  // Q2 likewise, which finishes the scenario.
  await expect(record).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(600); // a real recording takes far longer than the double-tap guard
  await record.click();
  await page.getByTestId("native-camera-input").setInputFiles(clip());
  await expect(page).toHaveURL(/\/review\?attempt=/, { timeout: 15_000 });
  await expect(page.locator("video[src^='blob:']")).toHaveCount(2);

  // AI feedback: sound → WAV → transcript → feedback on the transcript.
  const card = page.getByTestId("ai-feedback");
  await expect(card.getByText(/Only the sound is sent/)).toBeVisible();
  await card.getByRole("button", { name: "Get AI feedback" }).click();
  await expect(card.getByText("Clear and kind.")).toBeVisible({ timeout: 20_000 });
  expect(transcribed).toHaveLength(2);
  expect(transcribed.every((t) => t.key === OPENAI_KEY && t.type === "wav" && t.size < 100_000)).toBe(true);
  expect(feedbackBody!.spoken).toBe(true);
  expect(feedbackBody!.answers).toEqual(["I would listen to everyone first, answer 1.", "I would listen to everyone first, answer 2."]);
  await card.getByText("What you said (transcript)").click();
  await expect(page.getByTestId("transcripts")).toContainText("answer 2.");

  // Saved: still there after a reload, with no new requests.
  await page.reload();
  await expect(page.getByTestId("ai-feedback").getByText("Clear and kind.")).toBeVisible();
  await expect(page.getByTestId("transcripts")).toBeAttached();
});

test("phone camera app: skipping an answer without a clip still finishes", async ({ page }) => {
  test.setTimeout(60_000);
  await onboard(page);
  await page.goto("/session/vet-004?mode=video");
  await page.getByRole("button", { name: /Use the phone’s camera app/ }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await expect(page.getByText("Record your answer")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Finish, next question" }).click();
  await expect(page.getByText("Record your answer")).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Finish answer" }).click();
  await expect(page).toHaveURL(/\/review\?attempt=/, { timeout: 15_000 });
  await expect(page.locator("video[src^='blob:']")).toHaveCount(0);
});
