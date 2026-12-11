import { expect, test, type Page } from "@playwright/test";
import { onboard } from "./helpers";

const KEY = "sk-ant-api03-" + "x".repeat(40);

async function typedAttempt(page: Page, text = "I would listen first and ask what happened before deciding anything.") {
  await page.goto("/session/vet-001");
  await page.getByRole("button", { name: "Start the clock" }).click();
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByLabel("Answer to question 1").fill(text);
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page).toHaveURL(/\/review/);
  await expect(page.getByRole("heading", { name: "Rate yourself" })).toBeVisible();
}

test("AI feedback is off by default, then works with a key saved on the device", async ({ page }) => {
  let sent: { headers: Record<string, string>; body: { scenarioId: string; answers: string[]; model: string } } | null = null;
  await page.route("**/api/feedback", async (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: { serverKey: false } });
    sent = { headers: req.headers(), body: req.postDataJSON() };
    await route.fulfill({
      json: {
        feedback: {
          summary: "You started by listening, which is a strong opening.",
          strengths: ["You asked what happened before acting."],
          improve: "Name the values in tension, like honesty and kindness.",
          aspects: [{ aspect: "empathy", comment: "Warm and patient." }],
          model: "haiku",
          createdAt: Date.now(),
        },
      },
    });
  });
  await onboard(page);

  // Off by default: no AI section on review.
  await typedAttempt(page);
  await expect(page.getByTestId("ai-feedback")).toHaveCount(0);

  // Turn it on and save a key.
  await page.goto("/settings");
  const toggle = page.getByRole("switch", { name: "AI feedback" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(page.getByText("No shared key is set up")).toBeVisible();
  await page.getByRole("radio", { name: /Claude Haiku 5\.5/ }).click();
  await page.getByLabel("Your Anthropic API key").fill("not-a-key");
  await expect(page.getByRole("button", { name: "Save key" })).toBeDisabled();
  await page.getByLabel("Your Anthropic API key").fill(KEY);
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("Your key is saved")).toBeVisible();

  await typedAttempt(page);
  const card = page.getByTestId("ai-feedback");
  await expect(card.getByText("Not a Casper score")).toBeVisible();
  await card.getByRole("button", { name: "Get AI feedback" }).click();
  await expect(card.getByText("You started by listening")).toBeVisible();
  await expect(card.getByText("Name the values in tension")).toBeVisible();
  expect(sent!.headers["x-user-api-key"]).toBe(KEY);
  expect(sent!.body).toMatchObject({ scenarioId: "vet-001", model: "haiku" });
  expect(sent!.body.answers[0]).toContain("listen first");

  // Rating meanings show, and saving the review keeps the feedback.
  const group = page.getByRole("radiogroup").first();
  await group.getByRole("radio", { name: /^4:/ }).click();
  await expect(page.locator("[data-testid^=meaning-]").first()).toContainText("Strong:");
  for (const g of await page.getByRole("radiogroup").all()) await g.getByRole("radio", { name: /^3:/ }).click();
  await page.getByRole("button", { name: "Save review" }).click();
  await expect(page.getByRole("heading", { name: "Nicely done." })).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("ai-feedback").getByText("You started by listening")).toBeVisible();
});

test("OpenAI can be chosen instead, with its own key kept separately", async ({ page }) => {
  const OPENAI_KEY = "sk-proj-" + "y".repeat(40);
  let sent: { headers: Record<string, string>; body: { model: string } } | null = null;
  await page.route("**/api/feedback", async (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: { serverKey: true, openaiServerKey: false } });
    sent = { headers: req.headers(), body: req.postDataJSON() };
    await route.fulfill({
      json: {
        feedback: {
          summary: "A calm, caring start.",
          strengths: ["You listened first."],
          improve: "Say what you would do next.",
          aspects: [],
          model: "openai",
          createdAt: Date.now(),
        },
      },
    });
  });
  await onboard(page);
  await page.goto("/settings");
  await page.getByRole("switch", { name: "AI feedback" }).click();
  // The shared server key is Anthropic-only, so OpenAI needs its own key.
  await expect(page.getByTestId("server-key")).toBeVisible();
  await page.getByRole("radio", { name: /OpenAI/ }).click();
  await expect(page.getByTestId("server-key")).toHaveCount(0);
  await expect(page.getByText("OpenAI API key", { exact: true })).toBeVisible();
  // An Anthropic key in the OpenAI box is caught.
  await page.getByLabel("Your OpenAI API key").fill(KEY);
  await expect(page.getByText("An sk-ant- key is an Anthropic key")).toBeVisible();
  await page.getByLabel("Your OpenAI API key").fill(OPENAI_KEY);
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("Your key is saved")).toBeVisible();
  // Switching back to Claude shows the Anthropic key box again (that key is still empty).
  await page.getByRole("radio", { name: /Claude Haiku/ }).click();
  await expect(page.getByText("Your key is saved")).toHaveCount(0);
  await page.getByRole("radio", { name: /OpenAI/ }).click();
  await expect(page.getByText("Your key is saved")).toBeVisible();

  await typedAttempt(page);
  const card = page.getByTestId("ai-feedback");
  await card.getByRole("button", { name: "Get AI feedback" }).click();
  await expect(card.getByText("A calm, caring start.")).toBeVisible();
  await expect(card.getByText(/From OpenAI/)).toBeVisible();
  expect(sent!.headers["x-user-api-key"]).toBe(OPENAI_KEY);
  expect(sent!.body.model).toBe("openai");
});

test("AI feedback shows a friendly error from the server", async ({ page }) => {
  await page.route("**/api/feedback", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ json: { serverKey: true } })
      : route.fulfill({ status: 429, json: { error: "rate_limited", message: "That’s a lot of feedback for now. Try again in 40 seconds." } }),
  );
  await onboard(page);
  await page.goto("/settings");
  await page.getByRole("switch", { name: "AI feedback" }).click();
  await expect(page.getByTestId("server-key")).toBeVisible();
  await typedAttempt(page);
  await page.getByRole("button", { name: "Get AI feedback" }).click();
  await expect(page.getByTestId("ai-feedback").getByRole("alert")).toContainText("Try again in 40 seconds");
});

test("model answer is available on review", async ({ page }) => {
  await onboard(page);
  await typedAttempt(page);
  const m = page.getByTestId("model-answer");
  await m.getByText("See a strong example answer").click();
  await expect(m.getByText("Why it works")).toBeVisible();
});

test("interview bank: notes save, timed out-loud practice, then follow-ups", async ({ page }) => {
  await onboard(page);
  await page.goto("/learn");
  await page.getByRole("link", { name: /Interview questions/ }).click();
  await expect(page.getByRole("heading", { name: "About you" })).toBeVisible();
  await page.getByRole("link", { name: /Why do you want to be a vet\?/ }).click();
  await expect(page.getByText("What they’re listening for")).toBeVisible();
  await page.getByLabel("Your notes").fill("Lambing on my uncle’s farm");
  await expect(page.getByTestId("draft-status")).toHaveText("Saved on this phone");

  await page.getByRole("button", { name: "Practise out loud" }).click();
  await expect(page.getByTestId("timer")).toBeVisible();
  await page.getByRole("button", { name: "Start speaking" }).click();
  await expect(page.getByText("Say it out loud")).toBeVisible();
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page.getByTestId("interview-after")).toBeVisible();
  await expect(page.getByTestId("interview-after").getByTestId("dig-deeper")).toContainText("What if that didn’t work?");
  await expect(page.getByLabel("Your notes")).toHaveValue("Lambing on my uncle’s farm");

  await page.goto("/interview");
  await expect(page.getByText(/1 of \d+ practised/)).toBeVisible();
  await expect(page.getByText(/Practised .* · Notes saved/)).toBeVisible();
});

test("know the profession: sourced explainers with a checked date", async ({ page }) => {
  await onboard(page);
  await page.goto("/learn");
  await page.getByRole("link", { name: /Know the profession/ }).click();
  await expect(page.getByTestId("checked")).toContainText("9 December 2026");
  await expect(page.getByRole("heading", { name: "The vet shortage" })).toBeVisible();
  const links = page.getByRole("link", { name: /NZVA|MPI|VCNZ|Massey|Act/ });
  expect(await links.count()).toBeGreaterThan(8);
});

test.describe("iPhone Safari, not installed", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
  });
  test("home suggests adding to the Home Screen, and remembers a dismissal", async ({ page }) => {
    await onboard(page);
    await page.goto("/");
    const hint = page.getByTestId("install-hint");
    await expect(hint).toContainText("Add to Home Screen");
    await hint.getByRole("button", { name: "Dismiss" }).click();
    await expect(hint).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId("countdown").or(page.getByText("Add your test date"))).toBeVisible();
    await expect(page.getByTestId("install-hint")).toHaveCount(0);
  });
});

test("no install hint on Android", async ({ page }, info) => {
  test.skip(info.project.name !== "android-chrome", "The iPhone-size project uses an iPhone user agent.");
  await onboard(page);
  await page.goto("/");
  await expect(page.getByText(/Ready for a wander|Nice work today/)).toBeVisible();
  await expect(page.getByTestId("install-hint")).toHaveCount(0);
});

test("timed practice keeps the screen awake, and lets go afterwards", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __locks: { active: number; requested: number } };
    w.__locks = { active: 0, requested: 0 };
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        request: async () => {
          w.__locks.requested++;
          w.__locks.active++;
          const s = { released: false, release: async () => { if (!s.released) { s.released = true; w.__locks.active--; } } };
          return s;
        },
      },
    });
  });
  await onboard(page);
  await page.goto("/session/vet-001");
  await page.getByRole("button", { name: "Start the clock" }).click();
  await expect(page.getByTestId("timer")).toBeVisible();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __locks: { active: number } }).__locks.active)).toBe(1);
  await page.getByRole("button", { name: "I’m ready" }).click();
  await page.getByLabel("Answer to question 1").fill("Listen first.");
  await page.getByRole("button", { name: "I’m done" }).click();
  await expect(page).toHaveURL(/\/review/);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __locks: { active: number } }).__locks.active)).toBe(0);
});

test("Learn reminds about STAT", async ({ page }) => {
  await onboard(page);
  await page.goto("/learn");
  await expect(page.getByTestId("stat-note")).toContainText("STAT");
  await expect(page.getByRole("link", { name: /STAT on ACER/ })).toHaveAttribute("href", "https://stat.acer.org/");
});

test("a double tap doesn't skip two steps", async ({ page }) => {
  await onboard(page);
  await page.goto("/session/vet-001");
  await page.getByRole("button", { name: "Start the clock" }).click();
  const ready = page.getByRole("button", { name: "I’m ready" });
  await expect(ready).not.toHaveAttribute("aria-disabled", "true");
  // Two taps 80 ms apart: the second lands where "I'm done" appears.
  await ready.evaluate(async (el) => {
    (el as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 80));
    [...document.querySelectorAll("button")].find((b) => b.textContent?.includes("I’m done"))?.click();
  });
  // Still answering: the session didn't end, and the clock is still running.
  await page.waitForTimeout(2000);
  await expect(page).toHaveURL(/\/session\//);
  await expect(page.getByRole("button", { name: "I’m done" })).toBeVisible();
  await expect(page.getByLabel("Answer to question 1")).toBeEditable();
});

test("Practise points to Acuity's official practice test", async ({ page }) => {
  await onboard(page);
  await page.goto("/practice");
  const card = page.getByTestId("official-practice");
  await expect(card).toContainText("never released");
  await expect(card.getByRole("link")).toHaveAttribute("href", "https://acuityinsights.app/test-prep-casper/");
});
