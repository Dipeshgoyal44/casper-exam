import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test("MMI: reading time, 8-minute station, follow-ups appear over time, then review", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page);
  await page.goto("/practice");
  await page.getByRole("link", { name: /MMI stations/ }).click();
  await expect(page.getByRole("heading", { name: "Multiple mini interviews" })).toBeVisible();
  await page.getByRole("radio", { name: "1 min" }).click();
  await page.getByRole("button", { name: "Start the station" }).click();

  await expect(page.getByText("On the door")).toBeVisible();
  await expect(page.getByTestId("timer")).toContainText("1:00");
  await page.clock.runFor(60_500); // reading time runs out on its own
  await expect(page.getByText("Interviewer asks")).toBeVisible();
  await expect(page.getByTestId("timer")).toContainText(/8:00|7:59/);

  const followUps = page.getByRole("button", { name: /Next follow-up/ });
  const left = Number((await followUps.textContent())!.match(/\((\d+) left\)/)![1]);
  await followUps.click(); // ask one early
  await expect(page.getByRole("button", { name: new RegExp(`\\(${left - 1} left\\)`) })).toBeVisible();

  // The rest appear on their own before time runs out.
  await page.clock.runFor(470_000);
  await expect(page.getByText("That’s every written follow-up.")).toBeVisible();
  await expect(page.getByTestId("dig-deeper")).toBeVisible();
  await expect(page.getByTestId("timer")).toContainText(/0:0\d/);
  await page.clock.runFor(15_000);
  await expect(page.getByRole("heading", { name: "Station done!" })).toBeVisible();
  await page.getByRole("link", { name: /Rate/ }).click();
  await expect(page).toHaveURL(/\/review\?attempt=/);
  await expect(page.getByText("Answered out loud at an MMI station.").first()).toBeVisible();
});

test("MMI circuit of 3 with changeovers", async ({ page }) => {
  await onboard(page);
  await page.goto("/mmi");
  await page.getByRole("radio", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: "Start 3 stations" }).click();
  for (let i = 1; i <= 3; i++) {
    await expect(page.getByText(`Station ${i} of 3 · Read`)).toBeVisible();
    await page.getByRole("button", { name: "Enter the room" }).click();
    await page.getByRole("button", { name: "End station" }).click();
    if (i < 3) {
      await expect(page.getByTestId("changeover-timer")).toBeVisible();
      await page.getByRole("button", { name: "I’m ready" }).click();
    }
  }
  await expect(page.getByRole("heading", { name: "Circuit done!" })).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole("link", { name: /Rate/ })).toHaveCount(3);
});

test("progress charts show weekly sessions and a skill trend with a table view", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page);
  // Two quick typed sessions, rated.
  for (const rating of ["2", "4"]) {
    await page.goto("/session/vet-001");
    await page.getByRole("button", { name: "Start the clock" }).click();
    await page.getByRole("button", { name: "I’m ready" }).click();
    await page.getByLabel("Answer to question 1").fill("Listen first.");
    await page.getByRole("button", { name: "I’m done" }).click();
    await page.clock.runFor(2_000);
    await expect(page).toHaveURL(/\/review/);
    await expect(page.getByRole("heading", { name: "Rate yourself" })).toBeVisible();
    for (const group of await page.getByRole("radiogroup").all()) await group.getByRole("radio", { name: new RegExp(`^${rating}:`) }).click();
    await page.getByRole("button", { name: "Save review" }).click();
    await expect(page.getByRole("heading", { name: "Nicely done." })).toBeVisible();
  }
  await page.goto("/progress");
  await expect(page.getByRole("img", { name: "Practice sessions per week, last 8 weeks" })).toBeVisible();
  await expect(page.getByRole("button", { name: /2 sessions/ })).toBeVisible();
  const trend = page.getByTestId("skill-trend").getByRole("img");
  await expect(trend).toHaveAttribute("aria-label", /over 2 practices, latest trend 2\.8/);
  await page.getByText("Show as a table").click();
  await expect(page.locator("tbody tr")).toHaveCount(2);
});
