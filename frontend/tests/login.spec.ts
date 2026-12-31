import { test, expect } from "@playwright/test";

test("customer can open the login page", async ({ page }) => {
  await page.goto("/login");

  await expect(
    page.getByRole("heading", { name: "Help Desk Assistant" })
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: /login/i })
  ).toBeVisible();
});