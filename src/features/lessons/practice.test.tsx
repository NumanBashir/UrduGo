import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Practice from "@/app/(learner)/practice/page";
import { practiceMode, studyTime } from "./practice";

const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: () => ({ rpc }),
}));
vi.mock("@/features/auth/data-access", () => ({
  requireViewer: async () => ({ onboardingCompletedAt: "today" }),
}));
vi.mock("@/features/lessons/actions", () => ({
  startPracticeAction: async () => {},
}));
afterEach(cleanup);

async function show(extra: Record<string, unknown>) {
  rpc.mockResolvedValue({
    data: {
      mistakes: 0,
      weak: 0,
      general: 0,
      skills: [],
      active: null,
      rewarded: [],
      ...extra,
    },
    error: null,
  });
  render(await Practice({ searchParams: Promise.resolve({}) }));
}
it("sends a new learner back to the path", async () => {
  await show({});
  expect(screen.getByRole("link", { name: "Go to your path" })).toHaveAttribute(
    "href",
    "/home",
  );
  expect(screen.queryByRole("button")).toBeNull();
});
it("offers only eligible modes and limits a set to ten", async () => {
  await show({
    general: 28,
    weak: 1,
    skills: [{ category: "letters", items: 4, score: 62 }],
  });
  expect(screen.queryByRole("button", { name: /mistakes/i })).toBeNull();
  expect(screen.getByRole("button", { name: /Weak words/ })).toBeEnabled();
  expect(screen.getByText(/10 questions/)).toBeVisible();
  expect(screen.getByRole("progressbar", { name: /Letters/ })).toHaveAttribute(
    "aria-valuenow",
    "62",
  );
});
it("resumes a set even if the remaining pool has changed", async () => {
  const id = "00000000-0000-4000-8000-000000000001";
  const lessonId = "00000000-0000-4000-8000-000000000002";
  await show({
    general: 3,
    active: { id, lessonId, mode: "mistakes" },
    rewarded: ["general"],
  });
  expect(screen.getByRole("link", { name: /Resume/ })).toHaveAttribute(
    "href",
    `/learn/${lessonId}/session?attempt=${id}`,
  );
  expect(screen.getByText(/Today’s XP earned/)).toBeVisible();
});
it("rejects a path lesson as a practice mode", () => {
  expect(practiceMode.safeParse("checkpoint").success).toBe(false);
});
it("shows seconds until the first minute and keeps partial minutes", () => {
  expect(studyTime(59)).toBe("0 min 59 sec");
  expect(studyTime(301)).toBe("5 min 1 sec");
});
