import { expect, type Page } from "@playwright/test";

export async function onboard(page: Page, name = "Sam") {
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
