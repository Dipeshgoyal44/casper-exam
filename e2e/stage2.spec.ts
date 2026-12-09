import { expect, test, type Page } from "@playwright/test";
import { onboard } from "./helpers";

async function videoItem(page: Page) {
  await page.getByRole("button", { name: "I’m ready" }).click();
  for (const label of ["Finish, next question", "Finish answer"]) {
    await expect(page.getByText("Recording starts in")).toBeVisible();
    await page.clock.runFor(10_500); // the 10s countdown can't be skipped
    await page.getByRole("button", { name: label }).click();
  }
}

async function typedItem(page: Page) {
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByLabel("Answer to question 1").fill("Listen first.");
  await page.getByRole("button", { name: "I’m done" }).click();
}

test("full mock: 4 video then 7 typed, optional breaks, summary", async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page);
  await page.goto("/mock");
  await expect(page.getByRole("heading", { name: "A full practice run" })).toBeVisible();
  await page.getByRole("button", { name: "Answer out loud without recording" }).click();
  await page.getByRole("button", { name: "Start the mock" }).click();

  for (let i = 1; i <= 4; i++) {
    await expect(page.getByText(`Mock · ${i} of 11 · Video`)).toBeVisible();
    await videoItem(page);
  }
  await expect(page.getByTestId("break-timer")).toContainText("10:00");
  await page.getByRole("button", { name: "Skip break, keep going" }).click();

  for (let i = 5; i <= 11; i++) {
    await expect(page.getByText(`Mock · ${i} of 11 · Typed`)).toBeVisible();
    await typedItem(page);
    if (i === 8) {
      await expect(page.getByTestId("break-timer")).toContainText("5:00");
      await page.clock.runFor(300_500); // let the short break run out on its own
    }
  }
  await expect(page.getByRole("heading", { name: "Full mock done!" })).toBeVisible();
  await expect(page.getByText("Rate", { exact: true })).toHaveCount(11);
});

test("drive & hike: two players, swap roles, only her rounds count", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page, "Aroha");
  await page.goto("/practice");
  await page.getByRole("link", { name: /Drive & hike/ }).click();
  await expect(page.getByText("The passenger holds the phone.")).toBeVisible();
  await page.getByLabel("Practice partner").fill("Mum");
  await page.getByRole("button", { name: "Let’s go" }).click();

  // Round 1: Aroha answers.
  await expect(page.getByRole("heading", { name: /Aroha answers\.\s*Mum gives feedback\./ })).toBeVisible();
  await page.getByRole("button", { name: /Read it out|Start/ }).click();
  await expect(page.getByTestId("timer")).toContainText("0:30");
  await page.getByRole("button", { name: "Ready" }).click();
  await expect(page.getByText("Question 1 of 2")).toBeVisible();
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByText("Question 2 of 2")).toBeVisible();
  await page.clock.runFor(60_500); // second answer times out
  await page.clock.runFor(3_000);
  await expect(page.getByRole("heading", { name: "Mum, how did Aroha go?" })).toBeVisible();
  for (const group of await page.getByRole("radiogroup").all()) await group.getByRole("radio", { name: /^4:/ }).click();
  await page.getByLabel("Notes (optional)").fill("Clear and kind.");
  await page.getByRole("button", { name: "Save and swap" }).click();

  // Round 2: roles swap; Mum's round doesn't count.
  await expect(page.getByRole("heading", { name: /Mum answers\.\s*Aroha gives feedback\./ })).toBeVisible();
  await page.getByRole("button", { name: /Read it out|Start/ }).click();
  await page.getByRole("button", { name: "Ready" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("button", { name: "Finished" }).click();
  await page.clock.runFor(3_000);
  await expect(page.getByRole("button", { name: "Swap roles" })).toBeVisible();
  await page.getByRole("button", { name: "Swap roles" }).click();
  await expect(page.getByRole("heading", { name: /Aroha answers/ })).toBeVisible();

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Close" }).click();
  await page.goto("/progress");
  await expect(page.getByText("· Drive & hike")).toHaveCount(1);
});
