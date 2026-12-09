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
