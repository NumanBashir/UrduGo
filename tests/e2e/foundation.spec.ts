import { expect, test } from "@playwright/test";

test("foundation routes are reachable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("UrduGo");

  await page.getByRole("link", { name: "Learner home" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Your learning path" }),
  ).toBeVisible();
});
