import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { period, rate, totals, adminSchema, learnerSchema } from "./index";
import { LearnerInsights, Vocabulary } from "./insights";
import { AdminReport } from "./admin";

afterEach(cleanup);
const id = "10000000-0000-4000-8000-000000000001";
const row = {
  lesson_id: id,
  track_id: id,
  title: "First story",
  track: "Foundations",
  kind: "story",
  starts: 2,
  completed: 1,
  ongoing: 1,
  exhausted: 0,
  lives: 1,
  timed: 1,
  seconds: 61,
  reports: 0,
  questions: [
    {
      id,
      label: "What does آم mean?",
      answers: 3,
      errors: 1,
      hints: 1,
      roman: 0,
    },
  ],
};
const lessons = adminSchema.parse([
  row,
  {
    ...row,
    lesson_id: "10000000-0000-4000-8000-000000000002",
    title: "Boss lesson",
    kind: "boss",
    starts: 8,
    completed: 8,
    questions: [],
  },
]);
it("uses weighted totals instead of averaging percentages", () => {
  const t = totals(lessons);
  expect(rate(t.completed, t.starts)).toBe("90% (9/10)");
  expect(rate(t.errors, t.answers)).toBe("33% (1/3)");
  expect(t.timed).toBe(2);
  expect(rate(0, 0)).toBe("No data");
});
it("restricts all-time filters to admins and rejects ambiguous windows", () => {
  expect(period("0")).toBe(7);
  expect(period("0", true)).toBe(0);
  expect(period(["7", "28"], true)).toBe(28);
  expect(period("84")).toBe(84);
});
it("filters question counts and completion together and flags low volume", () => {
  render(<AdminReport lessons={lessons} query={{ kind: "story" }} days={7} />);
  expect(screen.getByText("1 of 2 attempts completed")).toBeVisible();
  expect(screen.getByText(/A single attempt/)).toBeVisible();
  expect(screen.queryByText("Boss lesson")).toBeNull();
  expect(screen.getByText("What does آم mean?")).toBeInTheDocument();
});
it("does not silently widen an empty track selection", () => {
  render(
    <AdminReport
      lessons={lessons}
      query={{ track: "10000000-0000-4000-8000-000000000008" }}
      days={7}
    />,
  );
  expect(screen.getByText(/No attempts match/)).toBeVisible();
});
it("exposes score evidence through native disclosure controls and shows dates without activity", async () => {
  const user = userEvent.setup();
  const data = learnerSchema.parse({
    zone: "UTC",
    skills: [
      {
        skill: "reading",
        score: 0,
        answers: 1,
        correct: 0,
        exercises: 1,
        roman: 0,
        hints: 1,
        slower: 0,
        previous: null,
        prior_count: 0,
        mistakes: [{ label: "Find Alif", misses: 1 }],
      },
    ],
    daily: [
      { day: "2026-12-30", answers: 0, correct: 0, seconds: 0, target: null },
    ],
    weekly: [{ start_day: "2026-12-28", xp: 0 }],
    words: [],
    sections: [],
  });
  render(<LearnerInsights data={data} />);
  expect(screen.getByText("0 / 100")).toBeVisible();
  expect(screen.getByText("No data")).toBeVisible();
  const summary = screen.getByText("reading").closest("summary")!;
  summary.focus();
  expect(summary).toHaveFocus();
  await user.click(summary);
  expect(screen.getByText("Find Alif")).toBeVisible();
  expect(screen.getByText(/Hints used 1/)).toBeVisible();
});
it("includes every vocabulary item once at mastery boundaries", () => {
  render(
    <Vocabulary
      words={[74, 75, 89, 90].map((mastery, i) => ({
        id: String(i),
        label: "آم",
        roman: "aam",
        mastery,
      }))}
    />,
  );
  expect(screen.getAllByText("1 / 4")).toHaveLength(2);
  expect(screen.getByText("2 / 4")).toBeVisible();
  expect(screen.getAllByText("آم")[0]).toHaveAttribute("lang", "ur");
});
