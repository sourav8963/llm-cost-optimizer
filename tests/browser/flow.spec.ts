import { expect, test } from "@playwright/test";

test("manual form to shareable report, with the form surviving a reload", async ({ page }) => {
  await page.goto("/");
  const requests = page.getByLabel("Requests per month");
  await requests.fill("120000");
  await page.reload();
  await expect(page.getByLabel("Requests per month")).toHaveValue("120000");

  await page.getByRole("button", { name: "Calculate my savings" }).click();
  await page.waitForURL(/\/r\/[a-z0-9]{10}$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("You spend today")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Where the savings come from" })).toBeVisible();
});

test("AI intake being off falls back to the form with a clear message", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Use an example" }).click();
  await page.getByRole("button", { name: "Fill the form for me" }).click();
  await expect(page.getByText(/Use the form below/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Calculate my savings" })).toBeEnabled();
});
