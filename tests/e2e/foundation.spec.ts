import { expect, test } from "@playwright/test";

test("foundation routes are reachable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Learn Urdu with clarity and confidence.",
  );

  await page.getByRole("link", { name: "Open learner home" }).click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Your learning path" }),
  ).toBeVisible();
});

test("showcase remains usable on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/showcase");

  await expect(
    page.getByRole("heading", { level: 1, name: "Component showcase" }),
  ).toBeVisible();
  await expect(
    page.getByText("آپ کیسے ہیں؟ میں بالکل ٹھیک ہوں۔"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Open accessible dialog" }).click();
  await expect(
    page.getByRole("dialog", { name: "Pause this lesson?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep learning" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.getByLabel("Urdu text size").selectOption("large");
  await expect(page.locator("html")).toHaveAttribute("data-urdu-size", "large");

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("admin shell exposes its responsive navigation", async ({ page }) => {
  await page.goto("/admin");

  await expect(
    page.getByRole("heading", { level: 1, name: "Curriculum workspace" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Admin navigation" }),
  ).toBeVisible();
});
