import { expect, test, type Page } from "@playwright/test";

async function onboard(page: Page, name = "Sam") {
  await page.goto("/");
  await expect(page).toHaveURL(/\/welcome/);
  await page.getByLabel("Your first name").fill(name);
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Test date").fill("2027-03-13");
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("radio", { name: "4" }).click();
  await page.getByRole("button", { name: "Let’s go" }).click();
  await expect(page.getByText(`, ${name}`)).toBeVisible();
}

test("onboarding leads to a home screen with countdown and streak", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-09T10:00:00+13:00"));
  await onboard(page);
  await expect(page.getByTestId("countdown")).toHaveText("94");
  await expect(page.getByTestId("streak")).toContainText("0");
  await expect(page.getByText("Today’s 10 minutes")).toBeVisible();
});

test("typed session uses official timings, auto-submits, then review and redo-compare", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page);

  await page.getByRole("link", { name: "Start" }).click();
  // Step 1: tip
  await expect(page.getByText("Step 1 of 3 · Quick tip")).toBeVisible();
  await page.getByRole("button", { name: "Got it" }).click();
  // Step 2: brief → start
  await page.getByRole("button", { name: "Start the clock" }).click();
  await expect(page.getByTestId("timer")).toContainText("0:30");

  // Reflection runs out on its own after 30s.
  await page.clock.runFor(30_500);
  await expect(page.getByTestId("timer")).toContainText(/3:(30|29)/);
  await page.getByLabel("Answer to question 1").fill("I would check in calmly and listen first.");
  await page.getByLabel("Answer to question 2").fill("I would ask for help and explain my reasons.");

  // 3.5 minutes later the answers lock and save.
  await page.clock.runFor(150_000);
  await expect(page.getByTestId("timer")).toContainText("1:0");
  await page.clock.runFor(59_000);
  await expect(page.getByTestId("timer")).toContainText("0:01");
  await page.clock.runFor(1_000);
  await expect(page.getByText("Time’s up")).toBeVisible();
  await expect(page.getByLabel("Answer to question 1")).toHaveAttribute("readonly", "");
  await page.clock.runFor(2_000);
  await expect(page).toHaveURL(/\/review\?attempt=/);
  await expect(page.getByText("I would check in calmly and listen first.")).toBeVisible();

  // Rate every aspect and save.
  const groups = page.getByRole("radiogroup");
  const n = await groups.count();
  for (let i = 0; i < n; i++) await groups.nth(i).getByRole("radio").nth(1).click();
  await page.getByPlaceholder(/Ask what the other person needs/).fill("Lead with my main action.");
  await page.getByRole("button", { name: "Save review" }).click();
  await expect(page.getByText("That’s today done.")).toBeVisible();
  await expect(page.getByText("Streak:")).toBeVisible();

  // Redo and compare (back on the real clock; timings were checked above).
  await page.clock.resume();
  await page.getByRole("link", { name: "Redo this one and compare" }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByLabel("Answer to question 1").fill("This time I lead with my main action.");
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page.getByTestId("compare")).toBeVisible();
  await expect(page.getByText("Last time you wanted to")).toBeVisible();
  await expect(page.getByText("Lead with my main action.", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: /First try/ }).click();
  await expect(page.getByText("I would check in calmly and listen first.")).toBeVisible();

  // Home now shows the streak and today done.
  await page.goto("/");
  await expect(page.getByTestId("streak")).toContainText("1");
});

test("pause freezes the timer (practice only)", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T10:00:00+13:00") });
  await onboard(page);
  await page.goto("/session/vet-002");
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByRole("button", { name: "Pause (practice only)" }).click();
  await page.clock.runFor(60_000);
  await expect(page.getByTestId("timer")).toContainText("3:30");
  await expect(page.getByText("The real test can’t be paused")).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();
  await page.clock.runFor(10_000);
  await expect(page.getByTestId("timer")).toContainText("3:20");
});

test("learn lessons show weak and strong answers", async ({ page }) => {
  await onboard(page);
  await page.getByRole("link", { name: "Learn" }).click();
  await page.getByRole("link", { name: /Fairness/ }).click();
  await expect(page.getByRole("tab", { name: "Weak answer" })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("tab", { name: "Strong answer" }).click();
  await expect(page.getByText("Why it works")).toBeVisible();
});

test("dark mode, sources page, and backup export", async ({ page }) => {
  await onboard(page);
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByRole("radio", { name: "dark" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^paws-and-think-backup-.*\.json$/);

  await page.getByRole("link", { name: /Sources and test facts/ }).click();
  await expect(page.getByText("Where sources disagree")).toBeVisible();
  await expect(page.getByText(/Checked 2026-12-09/).first()).toBeVisible();
});

test("going Back into a finished session never saves a second attempt", async ({ page }) => {
  await onboard(page);
  await page.goto("/practice");
  await page.getByRole("link", { name: /The funny photo/ }).click();
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByLabel("Answer to question 1").fill("Talk to them privately.");
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page).toHaveURL(/\/review\?attempt=/);
  await page.goBack();
  await page.waitForTimeout(2500);
  await page.goto("/progress");
  await expect(page.getByRole("link", { name: /The funny photo/ })).toHaveCount(1);
});
