import type { APIRequestContext, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";

type MailpitMessage = {
  ID: string;
  To: Array<{ Address: string }>;
};

async function waitForEmailOtp(request: APIRequestContext, recipient: string) {
  let otp = "";

  await expect
    .poll(
      async () => {
        const inboxResponse = await request.get(
          "http://127.0.0.1:54324/api/v1/messages",
        );
        expect(inboxResponse.ok()).toBe(true);

        const inbox = (await inboxResponse.json()) as {
          messages: MailpitMessage[];
        };
        const message = inbox.messages.find((candidate) =>
          candidate.To.some((address) => address.Address === recipient),
        );

        if (!message) return "";

        const messageResponse = await request.get(
          `http://127.0.0.1:54324/api/v1/message/${message.ID}`,
        );
        expect(messageResponse.ok()).toBe(true);

        const detail = (await messageResponse.json()) as {
          HTML?: string;
          Text?: string;
        };
        otp =
          `${detail.HTML ?? ""} ${detail.Text ?? ""}`.match(
            /\b(\d{6})\b/,
          )?.[1] ?? "";
        return otp;
      },
      { message: `OTP email for ${recipient}`, timeout: 15_000 },
    )
    .toMatch(/^\d{6}$/);

  return otp;
}

// A full navigation can show the server-rendered controls before React attaches.
// PreferencesProvider applies the text size in its first client effect.
async function waitForClient(page: Page) {
  await expect(page.locator("html")).toHaveAttribute(
    "data-urdu-size",
    /^(small|medium|large)$/,
  );
}

async function submitAndWaitForSave(page: Page, button: string) {
  const submit = page.getByRole("button", { name: button, exact: true });
  await expect(submit).toBeEnabled();
  // Keep the submit target clear of the fixed mobile navigation during layout changes.
  await submit.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  // Allow outstanding route requests to settle before the action invalidates
  // the current route. Still require the redirect and the visible saved state.
  await page.waitForLoadState("networkidle", { timeout: 10_000 });
  const path = new URL(page.url()).pathname;
  const [response] = await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === path &&
        response.request().method() === "POST" &&
        Boolean(response.request().headers()["next-action"]),
      { timeout: 15_000 },
    ),
    submit.click(),
  ]);
  expect(response.status(), button + " server action").toBeLessThan(400);
  const redirect = response.headers()["x-action-redirect"];
  const destination = redirect
    ? new URL(redirect.split(";")[0], page.url()).pathname
    : undefined;
  if (button !== "Check answer") {
    expect(destination, button + " did not redirect").toBe(path);
  }
  return destination;
}

async function saveOnboardingChoice(page: Page, title: string) {
  await page.getByText(title, { exact: true }).click();
  await expect(page.getByRole("radio", { name: title })).toBeChecked();
  await submitAndWaitForSave(page, "Continue");
}

async function completeLesson(
  page: Page,
  title: string,
  questionCount: number,
) {
  await expect(
    page.getByRole("heading", { level: 1, name: title }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start lesson" }).click();

  for (let index = 0; index < questionCount; index += 1) {
    const choice = page.getByRole("radio").first();
    await choice.check();
    await expect(choice).toBeChecked();
    const destination = await submitAndWaitForSave(page, "Check answer");

    if (index < questionCount - 1) {
      await expect(page.getByText("Correct", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Continue" }).click();
    } else {
      expect(destination, title + " final answer").toMatch(/\/complete$/);
      await expect(page).toHaveURL(/\/complete\?attempt=/, { timeout: 15_000 });
    }
  }

  await expect(
    page.getByText("Lesson complete", { exact: true }),
  ).toBeVisible();
}

test("email learner lifecycle is protected and isolated from admin", async ({
  page,
  request,
}) => {
  test.setTimeout(120_000);
  page.on("pageerror", (error) => {
    console.warn("Learner page error", error.name, error.message.slice(0, 180));
  });
  page.on("requestfailed", (request) => {
    if (request.method() === "POST") {
      console.warn("Learner POST failed", request.failure()?.errorText);
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  const email = `phase4-${Date.now()}@urdugo.test`;

  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fprofile$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Sign in and learn" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();

  await page.getByLabel("Email address").fill(email);
  await page
    .getByRole("button", { name: "Email me a sign-in link or code" })
    .click();
  await expect(page.getByText("Check your inbox")).toBeVisible();

  const otp = await waitForEmailOtp(request, email);
  await page.getByLabel("Six-digit code").fill(otp);
  await page.getByRole("button", { name: "Verify and continue" }).click();

  await expect(page).toHaveURL(/\/profile$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Profile" }),
  ).toBeVisible();

  await page.getByLabel("Display name").fill("Phase Four Learner");
  await page.getByLabel("I am at least 13 years old").check();
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Your profile has been saved.")).toBeVisible();

  await page.goto("/home");
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(
    page.getByRole("group", { name: "How familiar are you with Urdu?" }),
  ).toBeVisible();
  await waitForClient(page);
  await saveOnboardingChoice(page, "I know a little Urdu");

  await expect(
    page.getByRole("group", {
      name: "What’s your main reason for learning Urdu?",
    }),
  ).toBeVisible();
  await saveOnboardingChoice(page, "Understand family conversations");

  // Wait for the saved step before testing navigation away and resumption.
  await expect(
    page.getByRole("group", {
      name: "How much Urdu would you like to study each day?",
    }),
  ).toBeVisible();

  await page.goto("/profile");
  await expect(
    page.getByRole("heading", { level: 1, name: "Profile" }),
  ).toBeVisible();
  await page.goto("/home");
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(
    page.getByRole("group", {
      name: "How much Urdu would you like to study each day?",
    }),
  ).toBeVisible();
  await waitForClient(page);
  await saveOnboardingChoice(page, "10 minutes a day");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /recommend begin with the Urdu alphabet/i,
    }),
  ).toBeVisible();
  await expect(page.getByText("How the rule works")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
  ).toBe(false);
  await page
    .getByText("Try the next suitable checkpoint", { exact: true })
    .click();
  await page.getByRole("button", { name: "Finish onboarding" }).click();

  await expect(page).toHaveURL(/\/home\?notice=onboarding-complete$/);
  await expect(page.getByText("Your learning plan is ready")).toBeVisible();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Welcome, Phase Four Learner",
    }),
  ).toBeVisible();
  await expect(page.getByText("10 min", { exact: true })).toBeVisible();
  // Keep the short seed path offscreen like later sections in the full course.
  // The rounded shell clips overflow, so document width alone misses this bug.
  const spacer = await page.addStyleTag({
    content:
      'section[aria-labelledby="learning-path-heading"] { margin-top: 500vh; }',
  });
  const originalViewport = page.viewportSize();
  for (const width of [320, 425, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(
        () =>
          page
            .locator("main")
            .evaluate((main) => main.scrollWidth - main.clientWidth),
        { message: "Dashboard overflow at " + width + "px" },
      )
      .toBeLessThanOrEqual(1);
  }
  await spacer.evaluate((element) => {
    element.parentNode?.removeChild(element);
  });
  if (originalViewport) await page.setViewportSize(originalViewport);
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "Learn from letters to stories",
    }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Start next lesson" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Meet Alif" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start lesson" }).click();

  await page.setViewportSize({ width: 360, height: 800 });
  const prompt = page.locator("h1 [data-urdu]");
  await expect(prompt).toBeVisible();
  expect(
    await prompt.evaluate((node) =>
      parseFloat(getComputedStyle(node).fontSize),
    ),
  ).toBeGreaterThanOrEqual(26);
  expect(
    await page
      .locator("main")
      .evaluate((node) => node.scrollWidth - node.clientWidth),
  ).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Not quite", { exact: true })).toBeVisible();
  await expect(page).not.toHaveURL(/feedback=1/);
  await expect(page.getByText(/question will return later/i)).toBeVisible();
  await expect(page.getByLabel("2 lives remaining")).toBeVisible();

  await page.goto("/home");
  await page.getByRole("link", { name: "Resume lesson" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Meet Alif" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Resume lesson" }).click();
  await expect(page).toHaveURL(/\/session\?attempt=/);

  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Correct", { exact: true })).toBeVisible();
  // Feedback already delivered the next question. Continue must work offline.
  await page.context().setOffline(true);
  try {
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("radio").first()).toBeVisible();
  } finally {
    await page.context().setOffline(false);
  }
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page).toHaveURL(/\/complete\?attempt=/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Meet Alif" }),
  ).toBeVisible();
  await expect(page.getByText("67%", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Next: First Words" }).click();
  await completeLesson(page, "First Words", 3);

  await page.getByRole("link", { name: "Next: Script Partners" }).click();
  await completeLesson(page, "Script Partners", 3);

  await page.getByRole("link", { name: "Next: A Mango at Home" }).click();
  await completeLesson(page, "A Mango at Home", 1);

  await page.getByRole("link", { name: "Next: Alphabet Checkpoint" }).click();
  await completeLesson(page, "Alphabet Checkpoint", 2);

  await page.getByRole("link", { name: "Next: Alphabet Boss" }).click();
  await completeLesson(page, "Alphabet Boss", 3);
  await expect(
    page.getByText("Boss cleared — Joining Letters is now unlocked."),
  ).toBeVisible();

  await page.getByRole("link", { name: "Return to path" }).click();
  await expect(page.getByText("90 XP", { exact: true })).toBeVisible();
  const nextStep = page.getByRole("link", {
    name: /Up next.*Joining Preview/i,
  });
  await expect(nextStep).toBeInViewport();
  await expect(nextStep).toBeFocused();
  await expect(
    page.getByRole("button", { name: /^Section 1 / }),
  ).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByRole("button", { name: /^Section 2 .*You’re here/ }),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "UrduGo home" })).toHaveAttribute(
    "href",
    "/home",
  );
  await nextStep.click();
  await page.getByRole("link", { name: "Back to path" }).click();
  await expect(nextStep).toBeInViewport();
  await expect(nextStep).toBeFocused();

  await page.goto("/stories");
  await expect(
    page.getByRole("heading", { name: "A Mango at Home" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Read again/ }).click();
  await expect(
    page.getByRole("heading", { name: "Comprehension history" }),
  ).toBeVisible();
  await page.goto("/home");
  await expect(page.getByText("90 XP", { exact: true })).toBeVisible();
  await page.goto("/practice");
  await page.getByRole("button", { name: "Start Review mistakes" }).click();
  await page
    .getByRole("link", { name: "Pause and return to practice" })
    .click();
  await page.getByRole("link", { name: /Resume · Review mistakes/ }).click();
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(
    page.getByRole("heading", { name: "Practice complete" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Return to path" }).click();
  await expect(page.getByText("91 XP", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Up next.*Joining Preview/i }),
  ).toBeVisible();
  // Check the frozen daily target before changing zones. UTC and Copenhagen
  // can be on different calendar dates even within the same test run.
  await page.goto("/profile");
  await page.getByLabel("Urdu confidence").selectOption("advanced");
  await page.getByLabel("Main learning goal").selectOption("advanced");
  await page.getByLabel("Daily study target").selectOption("15");
  await page.getByLabel("Chosen starting point").selectOption("alphabet");
  await page.getByRole("button", { name: "Save learning preferences" }).click();
  await expect(
    page.getByText("Your learning preferences have been saved."),
  ).toBeVisible();

  await page.goto("/home");
  // The first answer freezes today’s target. The new preference starts tomorrow.
  await expect(page.getByText("10 min", { exact: true })).toBeVisible();

  await page.goto("/progress");
  await expect(
    page.getByRole("heading", { name: "Your progress" }),
  ).toBeVisible();
  await expect(page.getByText(/91 total XP/)).toBeVisible();
  await waitForClient(page);
  await page.getByLabel("Study time zone").selectOption("Europe/Copenhagen");
  await expect(page.getByLabel("Study time zone")).toHaveValue(
    "Europe/Copenhagen",
  );
  await submitAndWaitForSave(page, "Save time zone");
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/progress" &&
      url.searchParams.get("notice") === "zone-saved",
  );
  await expect(page.getByText("Time zone saved.")).toBeVisible();
  await submitAndWaitForSave(page, "Join leaderboard");
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/progress" &&
      url.searchParams.get("notice") === "joined",
  );
  await expect(page.getByText("You joined the weekly board.")).toBeVisible();
  await submitAndWaitForSave(page, "Leave leaderboard");
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === "/progress" && url.searchParams.get("notice") === "left",
  );
  await expect(page.getByText("You are no longer listed.")).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Join leaderboard" }),
  ).toBeVisible();
  await expect(page.getByLabel("Study time zone")).toHaveValue(
    "Europe/Copenhagen",
  );
  await page.getByRole("link", { name: "Skills and trends" }).click();
  await expect(
    page.getByRole("heading", { name: "Your skills" }),
  ).toBeVisible();
  await page.getByLabel("Period").selectOption("28");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page.getByText(/Last 28 days including practice/)).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await page
    .locator("summary")
    .filter({ hasText: /reading/i })
    .first()
    .press("Enter");
  await expect(page.getByText(/Accuracy .* across/).first()).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/admin/analytics");
  await expect(page).toHaveURL(/\/home\?notice=admin-required$/);
  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/home$/);

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/home\?notice=admin-required$/);
  await expect(page.getByText("Learner access only")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in\?notice=signed-out$/);
  await expect(
    page.getByText("Your UrduGo session ended safely."),
  ).toBeVisible();

  await page.goto("/home");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fhome$/);
});

test("sign-in and learner navigation fit a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/sign-in");

  await expect(
    page.getByRole("heading", { level: 1, name: "Sign in and learn" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

test("component showcase remains usable", async ({ page }) => {
  await page.goto("/showcase");
  await expect(
    page.getByRole("heading", { level: 1, name: "Component showcase" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Open accessible dialog" }).click();
  await expect(
    page.getByRole("dialog", { name: "Pause this lesson?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Keep learning" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("a disposable learner can export and erase only their own account", async ({
  page,
  request,
  baseURL,
}) => {
  test.skip(baseURL !== "http://127.0.0.1:3100", "Local Supabase only");
  test.setTimeout(60000);
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: "ok" });
  const email = `privacy-${crypto.randomUUID()}@urdugo.test`;
  await page.goto("/sign-in?next=%2Fprofile");
  await page.getByLabel("Email address").fill(email);
  await page
    .getByRole("button", { name: "Email me a sign-in link or code" })
    .click();
  await expect(page.getByText("Check your inbox")).toBeVisible();
  await page
    .getByLabel("Six-digit code")
    .fill(await waitForEmailOtp(request, email));
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page).toHaveURL(/\/profile$/);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my data" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("urdugo-data.json");
  const stream = await file.createReadStream();
  let body = "";
  stream.setEncoding("utf8");
  for await (const chunk of stream) body += chunk;
  expect(JSON.parse(body).identity.email).toBe(email);
  expect(body).not.toContain("access_token");
  await file.delete();
  await page
    .getByRole("button", { name: "Delete account and learning history" })
    .click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page
    .getByRole("button", { name: "Delete account and learning history" })
    .click();
  await page.getByLabel(/I understand that my account/).check();
  await page.getByLabel("Type DELETE MY ACCOUNT").fill("DELETE MY ACCOUNT");
  await page
    .getByRole("button", { name: "Permanently delete account" })
    .click();
  await expect(
    page.getByText("Account deleted", { exact: true }),
  ).toBeVisible();
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fprofile$/);
});
