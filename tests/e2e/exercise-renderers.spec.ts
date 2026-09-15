import { expect, test } from "@playwright/test";
import { exerciseTypes } from "../../src/features/lessons/exercise-contract";

for (const colorScheme of ["light", "dark"] as const) {
  test(`exercise preview text contrast in ${colorScheme} system mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/showcase/exercises");
    for (const locator of [
      page.getByRole("heading", { level: 1 }),
      page.getByRole("combobox", { name: "Exercise type" }),
      page.getByText("کتاب", { exact: true }),
    ]) {
      const contrast = await locator.evaluate((element) => {
        const rgb = (value: string) =>
          (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
        const luminance = (color: number[]) =>
          color
            .map((value) => {
              const v = value / 255;
              return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            })
            .reduce(
              (sum, value, index) =>
                sum + value * [0.2126, 0.7152, 0.0722][index],
              0,
            );
        let node: Element | null = element;
        let background = "";
        while (node) {
          const color = getComputedStyle(node).backgroundColor;
          if (color !== "rgba(0, 0, 0, 0)" && color !== "transparent") {
            background = color;
            break;
          }
          node = node.parentElement;
        }
        const foreground = luminance(rgb(getComputedStyle(element).color));
        const behind = luminance(rgb(background));
        return (
          (Math.max(foreground, behind) + 0.05) /
          (Math.min(foreground, behind) + 0.05)
        );
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
    }
    await page.screenshot({
      path: `test-results/exercise-preview-${colorScheme}.png`,
      fullPage: true,
    });
  });
}

for (const type of exerciseTypes) {
  test(`${type}: narrow screen, reduced motion, and keyboard controls`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/showcase/exercises");
    await page
      .getByRole("combobox", { name: "Exercise type" })
      .selectOption({ label: type });
    if (type === "type_short_answer") {
      await page.getByRole("textbox", { name: "Your answer" }).fill("کتاب");
      await page.getByLabel("Restricted beginner keyboard").check();
      await expect(
        page.getByRole("button", { name: "Insert ک" }),
      ).toBeVisible();
    } else if (type === "arrange_sentence") {
      await page.getByRole("button", { name: "یہ", exact: true }).focus();
      await page.keyboard.press("Enter");
      await page.getByRole("button", { name: "کتاب", exact: true }).click();
      await page.getByRole("button", { name: "ہے۔", exact: true }).click();
      await expect(
        page.getByRole("group", { name: "Your sentence" }),
      ).toHaveAttribute("dir", "rtl");
    } else if (type.startsWith("match_")) {
      await page
        .getByRole("combobox", { name: "Match کتاب" })
        .selectOption("book-match");
      await page
        .getByRole("combobox", { name: "Match پانی" })
        .selectOption("water-match");
    } else {
      await page.getByRole("radio").first().focus();
      await page.keyboard.press("Space");
    }
    await page.getByRole("button", { name: "Check preview answer" }).click();
    await expect(page.getByRole("status").last()).toContainText(
      "Answer captured",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
}
