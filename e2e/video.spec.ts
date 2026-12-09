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
