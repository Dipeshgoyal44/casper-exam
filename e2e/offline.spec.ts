import { expect, test } from "@playwright/test";
import { onboard } from "./helpers";

test("works fully offline after the first visit", async ({ page, context }) => {
  test.setTimeout(90_000);
  await onboard(page, "Aroha");
  // The service worker precaches every page before it activates.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);

  // Cold reload while offline.
  await page.reload();
  await expect(page.getByText(", Aroha")).toBeVisible();

  // Move around with the tab bar.
  await page.getByRole("link", { name: "Learn" }).click();
  await expect(page.getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Practise" }).click();
  await expect(page.getByRole("heading", { name: "Practise", exact: true })).toBeVisible();

  // Drive & hike, the mode most likely used with no signal.
  await page.getByRole("link", { name: /Drive & hike/ }).click();
  await expect(page.getByText("The passenger holds the phone.")).toBeVisible();

  // A session page with a query string.
  await page.goto("/session/vet-001?mode=video");
  await expect(page.getByRole("radio", { name: "Video" })).toBeChecked();

  // Fonts came from the cache too.
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const c = await caches.open(keys.find((k) => k.startsWith("pt-"))!);
    return (await c.keys()).map((r) => new URL(r.url).pathname);
  });
  expect(cached.some((p) => p.endsWith(".woff2"))).toBe(true);
  expect(cached).toContain("/session/vet-001");
});
