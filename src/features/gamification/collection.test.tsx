import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { Board, Celebration, Collection } from "./collection";
import { rewardsSchema } from "./index";
import { isProtectedRoute, sanitizePostAuthPath } from "@/features/auth/routes";
afterEach(cleanup);
const id = "00000000-0000-4000-8000-000000001201";
const r = rewardsSchema.parse({
  today: "2026-12-30",
  zone: "Europe/Copenhagen",
  seconds: 310,
  minutes: 5,
  goalAttempt: id,
  current: 7,
  best: 9,
  xp: 55,
  joined: false,
  days: [],
  badges: [
    {
      code: "week",
      title: "Seven in a row",
      description: "Seven daily goals",
      earned: "2026-12-29T23:15:00Z",
      attempt: id,
      bonus: 10,
    },
    {
      code: "boss",
      title: "Summit reached",
      description: "Finish a boss",
      earned: null,
      attempt: null,
      bonus: 0,
    },
  ],
});
it("celebrates only the triggering attempt", () => {
  const view = render(<Celebration rewards={r} attempt="different" />);
  expect(view.container).toBeEmptyDOMElement();
  view.rerender(<Celebration rewards={r} attempt={id} />);
  expect(screen.getByText(/Daily goal reached/)).toBeVisible();
  expect(screen.getByText(/Seven in a row · \+10 XP/)).toBeVisible();
  expect(screen.getByRole("link")).toHaveAttribute("href", "/progress");
});
it("distinguishes locked badges and dates unlocks in the learner timezone", () => {
  render(<Collection rewards={r} />);
  expect(screen.getByText("Locked")).toBeVisible();
  expect(screen.getByText("Earned 30 Dec 2026")).toBeVisible();
  expect(screen.getByText("1 of 2 earned")).toBeVisible();
});
it("renders tied ranks and mixed direction names", () => {
  render(
    <Board
      rows={[
        { display_name: "نعمان", place: 1, xp: 10 },
        { display_name: "Ali", place: 1, xp: 10 },
      ]}
    />,
  );
  expect(screen.getAllByText("#1")).toHaveLength(2);
  expect(screen.getByText("نعمان").tagName).toBe("BDI");
});
it("keeps the leaderboard empty state distinct from errors", () => {
  const view = render(<Board rows={[]} />);
  expect(screen.getByText(/No scores/)).toBeVisible();
  view.rerender(<Board rows={null} />);
  expect(screen.getByRole("alert")).toBeVisible();
});
it("protects the progress route and preserves sign-in return", () => {
  expect(isProtectedRoute("/progress")).toBe(true);
  expect(sanitizePostAuthPath("/progress#settings")).toBe("/progress#settings");
});
