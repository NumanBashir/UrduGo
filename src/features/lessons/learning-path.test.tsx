import userEvent from "@testing-library/user-event";
import { createClient } from "@supabase/supabase-js";
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LearningPath } from "./learning-path";
import { getLearningDashboard, getStories, getReview } from "./data-access";

const client = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: client,
}));
afterEach(cleanup);

function setup(done: string[], extra: Record<string, unknown> = {}) {
  const lesson = (id: string, sort_order = 0) => ({
    id,
    title: id,
    sort_order,
    lesson_kind: "standard",
  });
  const sections = [
    {
      id: "second",
      title: "Joining",
      sort_order: 2,
      units: [{ id: "c", title: "Pairs", lessons: [lesson("Join")] }],
    },
    {
      id: "first",
      title: "Alphabet",
      sort_order: 1,
      units: [
        {
          id: "b",
          title: "Words",
          urdu_title: "الفاظ",
          sort_order: 2,
          lessons: [lesson("Read", 2), lesson("Listen", 1)],
        },
        { id: "a", title: "Letters", sort_order: 1, lessons: [lesson("Alif")] },
        { id: "empty", title: "Draft", sort_order: 3, lessons: [] },
      ],
    },
  ];
  const rows: Record<string, unknown> = {
    tracks: { title: "Foundations", sections },
    learner_preferences: { daily_goal_minutes: 5 },
    learner_stats: [],
    lesson_attempts: [],
    learning_access: ["Alif", "Listen", "Read", "Join"].map((lesson_id, i) => ({
      lesson_id,
      track_slug: "urdu-foundations",
      track_title: "Foundations",
      path_state: done.includes(lesson_id)
        ? "completed"
        : i === (done.includes("Read") ? 3 : 1)
          ? "active"
          : "locked",
    })),
    ...extra,
  };
  client.mockReturnValue(
    createClient("https://example.test", "test", {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        storageKey: crypto.randomUUID(),
      },
      global: {
        fetch: async (input) => {
          const url = new URL(String(input));
          const table = url.pathname.split("/").pop()!;
          if (table === "tracks") {
            expect(url.searchParams.get("slug")).toBe("eq.urdu-foundations");
            for (const prefix of [
              "",
              "sections.",
              "sections.units.",
              "sections.units.lessons.",
            ])
              expect(url.searchParams.get(prefix + "status")).toBe(
                "eq.published",
              );
          }
          return Response.json(rows[table]);
        },
      },
    }),
  );
}

it.each([
  [["Alif", "elsewhere"], "Listen", "b", 1],
  [["Alif", "Listen", "Read"], "Join", "c", 3],
] as const)(
  "moves across units and sections after %j",
  async (done, next, unit, count) => {
    setup([...done]);
    const dashboard = await getLearningDashboard("user");
    expect(dashboard.completedLessons).toBe(count);
    expect(dashboard.totalLessons).toBe(4);
    expect(dashboard.currentLesson?.id).toBe(next);
    render(<LearningPath sections={dashboard.sections} />);
    expect(screen.getAllByRole("button", { name: /^Section / })).toHaveLength(
      2,
    );
    const user = userEvent.setup();
    const firstSection = screen.getByRole("button", { name: /^Section 1/ });
    expect(firstSection).toHaveAttribute("aria-expanded", String(unit === "b"));
    expect(
      screen.getByRole("button", { name: /^Section .*You’re here/ }),
    ).toHaveAttribute("aria-expanded", "true");
    if (unit !== "b") await user.click(firstSection);
    expect(screen.queryByText("Alif")).toBeNull();
    await user.click(screen.getByRole("button", { name: /Letters/ }));
    expect(screen.getByRole("link", { name: /Alif/ })).toHaveAttribute(
      "href",
      "/learn/Alif",
    );
    await user.click(screen.getByRole("button", { name: /Letters/ }));
    expect(screen.queryByText("Alif")).toBeNull();
    expect(screen.getByRole("link", { current: "step" })).toHaveAttribute(
      "href",
      "/learn/" + next,
    );
    if (unit === "b")
      expect(screen.getByText("الفاظ")).toHaveAttribute("dir", "rtl");
    expect(screen.queryByText("Draft")).toBeNull();
  },
);

it("keeps skipped lessons available without increasing the count", async () => {
  const access = ["skipped", "skipped", "completed", "active"].map(
    (path_state, i) => ({
      lesson_id: ["Alif", "Listen", "Read", "Join"][i],
      track_slug: "urdu-foundations",
      track_title: "Foundations",
      path_state,
    }),
  );
  setup([], { learning_access: access });
  const path = await getLearningDashboard("user");
  expect(path.completedLessons).toBe(1);
  expect(path.currentLesson?.id).toBe("Join");
  render(<LearningPath sections={path.sections} />);
  const user = userEvent.setup();
  for (const name of [/^Section 1/, /Letters/, /Words/])
    await user.click(screen.getByRole("button", { name }));
  expect(screen.getAllByRole("link", { name: /Skipped/ })).toHaveLength(2);
});

it("shows only completed stories with a visible lesson and its matching track", async () => {
  setup(["Alif"], {
    story_progress: ["Alif", "Join", "hidden"].map((lesson_id) => ({
      stories: { lesson_id, title: lesson_id },
      best_accuracy: 90,
    })),
  });
  expect(await getStories("user")).toEqual([
    {
      lesson_id: "Alif",
      title: "Alif",
      slug: "urdu-foundations",
      track: "Foundations",
      best_accuracy: 90,
    },
  ]);
});

it("recommends earlier lessons by weakness and preserves locks", async () => {
  setup([], {
    assessment_attempts: { weak_areas: ["reading"] },
    lesson_skills: [
      { lesson_id: "Alif", skill_area: "reading", weight: 80 },
      { lesson_id: "Read", skill_area: "reading", weight: 90 },
    ],
  });
  const result = await getReview("user", "Read", "attempt");
  expect(result.lessons.map((l) => l.id)).toEqual(["Alif"]);
});

it("keeps parallel tracks separate and offers only the server-approved challenge", async () => {
  const track = { track_slug: "urdu-foundations", track_title: "Foundations" };
  setup([], {
    learning_access: [
      { ...track, lesson_id: "Alif", path_state: "active" },
      {
        ...track,
        lesson_id: "Read",
        path_state: "challenge",
        pass_mark: 70,
        lives: 2,
      },
      {
        track_slug: "advanced",
        track_title: "Advanced",
        lesson_id: "other",
        path_state: "locked",
      },
    ],
  });
  const path = await getLearningDashboard("user");
  expect(path.tracks[1]).toMatchObject({ slug: "advanced", locked: true });
  render(<LearningPath sections={path.sections} />);
  const user = userEvent.setup();
  for (const name of [/Words/])
    await user.click(screen.getByRole("button", { name }));
  expect(screen.getByRole("link", { name: /Try ahead/ })).toHaveAttribute(
    "href",
    "/learn/Read",
  );
  expect(screen.queryByRole("link", { name: /Join/ })).toBeNull();
});

it("keeps a completed track browsable without expanding every unit", async () => {
  setup(["Alif", "Listen", "Read", "Join"]);
  const { sections } = await getLearningDashboard("user");
  render(<LearningPath sections={sections} />);
  expect(screen.queryByRole("link")).toBeNull();
  const user = userEvent.setup();
  for (const name of [/^Section 2/, /Pairs/])
    await user.click(screen.getByRole("button", { name }));
  expect(screen.getByRole("link", { name: /Join/ })).toHaveAttribute(
    "href",
    "/learn/Join",
  );
});

it("jumps back to the active lesson even when its section and unit were collapsed", async () => {
  setup(["Alif"]);
  const { sections } = await getLearningDashboard("user");
  const user = userEvent.setup();
  render(<LearningPath sections={sections} />);
  const scroll = vi.fn();
  const original = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = scroll;
  try {
    await user.click(screen.getByRole("button", { name: /Words/ }));
    await user.click(screen.getByRole("button", { name: /^Section 1/ }));
    expect(screen.queryByRole("link", { current: "step" })).toBeNull();
    await user.click(screen.getByRole("button", { name: /Jump to current/ }));
    await vi.waitFor(() => expect(scroll).toHaveBeenCalled());
    expect(screen.getByRole("link", { current: "step" })).toHaveFocus();
  } finally {
    HTMLElement.prototype.scrollIntoView = original;
  }
});
it.each(["link", "history"])(
  "opens the earlier lesson on %s return",
  async (mode) => {
    setup(["Alif", "Listen", "Read"]);
    const { sections } = await getLearningDashboard("user");
    const original = HTMLElement.prototype.scrollIntoView;
    const previous = history.state;
    HTMLElement.prototype.scrollIntoView = vi.fn();
    try {
      if (mode === "history")
        history.replaceState({ urduGoLesson: "Alif" }, "");
      render(
        <LearningPath
          sections={sections}
          returnLesson={mode === "link" ? "Alif" : undefined}
        />,
      );
      await vi.waitFor(() =>
        expect(screen.getByRole("link", { name: /Alif/ })).toHaveFocus(),
      );
      expect(screen.getByRole("link", { current: "step" })).toHaveAttribute(
        "href",
        "/learn/Join",
      );
    } finally {
      history.replaceState(previous, "");
      HTMLElement.prototype.scrollIntoView = original;
    }
  },
);
