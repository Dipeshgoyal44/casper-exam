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
