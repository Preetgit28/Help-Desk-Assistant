import { test, expect } from "@playwright/test";

test("customer can open the login page", async ({ page }) => {
  await page.goto("http://localhost:3000/login");

  await expect(
    page.getByRole("heading", { name: /login/i })
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: /login/i })
  ).toBeVisible();
});