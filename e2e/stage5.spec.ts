import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-09T10:00:00+13:00"));
});

test("home shows Pip's plan with one task for today", async ({ page }) => {
  await onboard(page);
  await expect(page.getByText("Today with Pip")).toBeVisible();
  await expect(page.getByText(/Week 1 of \d+/)).toBeVisible();
  await expect(page.getByTestId("today-task")).toBeVisible();
});

async function addStory(page: import("@playwright/test").Page, title: string, skill: string) {
  await page.goto("/stories?new=1");
  await page.getByLabel("A short title").fill(title);
  await page.getByLabel("What happened?").fill("Helped with a difficult lambing.");
  await page.getByLabel("What did you learn?").fill("Stay calm and ask for help early.");
  await page.getByRole("checkbox", { name: skill }).click();
  await page.getByRole("button", { name: "Save story" }).click();
  await expect(page.getByTestId("story").filter({ hasText: title })).toBeVisible();
}

test("stories save, show on matching interview questions, and earn a sticker", async ({ page }) => {
  await onboard(page);
  await addStory(page, "Lambing at the farm", "Motivation");
  await addStory(page, "Netball captain", "Collaboration");
  await addStory(page, "Failed chem test", "Resilience");

  await page.goto("/interview?q=why-vet");
  const fit = page.getByTestId("stories-that-fit");
  await expect(fit).toContainText("Lambing at the farm");
  await expect(fit).not.toContainText("Netball captain");

  // Edit a story.
  await page.goto("/stories");
  await page.getByTestId("story").filter({ hasText: "Netball captain" }).click();
  await page.getByLabel("A short title").fill("Netball captain, 2024");
  await page.getByRole("button", { name: "Save story" }).click();
  await expect(page.getByText("Netball captain, 2024")).toBeVisible();

  // Three stories earns a sticker, announced once on Home.
  await page.goto("/");
  const toast = page.getByTestId("new-sticker");
  await expect(toast).toBeVisible();
  await toast.getByRole("button", { name: "Yay" }).click();
  await expect(toast).toBeHidden();
  await page.reload();
  await expect(page.getByText("Today with Pip")).toBeVisible();
  await expect(page.getByTestId("new-sticker")).toBeHidden();

  await page.goto("/progress");
  await expect(page.getByTestId("sticker-book")).toContainText("1 of 12");
});

test("checklist ticks are kept", async ({ page }) => {
  await onboard(page);
  await page.goto("/checklist");
  await expect(page.getByText("0 of 15 ticked")).toBeVisible();
  const box = page.getByRole("checkbox", { name: /Book your Casper test date/ });
  await box.click();
  await expect(box).toHaveAttribute("aria-checked", "true");
  await page.reload();
  await expect(page.getByText("1 of 15 ticked")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Book your Casper test date/ })).toHaveAttribute("aria-checked", "true");
});

test("scenario brief shows Pip's tip, review shows typing speed and ask-for-feedback", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page);
  await page.getByRole("link", { name: "Start" }).click();
  await expect(page.getByTestId("quick-tip")).toBeVisible();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.clock.runFor(1_000);
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByLabel("Answer to question 1").fill("I would talk to her privately and listen first.");
  await page.getByLabel("Answer to question 2").fill("Share the work fairly and ask for an extension.");
  await page.clock.runFor(60_000);
  await page.getByRole("button", { name: "I’m done" }).click();
  await page.clock.runFor(3_000);
  await expect(page).toHaveURL(/\/review\?attempt=/);
  await expect(page.getByTestId("typing-stats")).toContainText(/18 words in 1:0\d · about 1\d words a minute/);
  await expect(page.getByRole("button", { name: "Ask someone for feedback" })).toBeVisible();
});

test("practice lists a few scenarios with Show all, and settings offers a calendar reminder", async ({ page, request }) => {
  await onboard(page);
  await page.goto("/practice");
  await expect(page.getByRole("button", { name: /Show all \d+/ })).toBeVisible();
  await page.getByRole("button", { name: /Show all \d+/ }).click();
  await expect(page.getByRole("button", { name: /Show all/ })).toBeHidden();

  await page.goto("/settings");
  await page.getByLabel("Reminder time").fill("07:30");
  await expect(page.getByTestId("add-reminder")).toHaveAttribute("href", "/api/reminder?time=07%3A30");
  const res = await request.get("/api/reminder?time=07:30");
  expect(res.headers()["content-type"]).toContain("text/calendar");
  const body = await res.text();
  expect(body).toContain("RRULE:FREQ=DAILY");
  expect(body).toMatch(/DTSTART:\d{8}T073000/);
});
