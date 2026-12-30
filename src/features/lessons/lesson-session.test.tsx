import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { exerciseExamples } from "./exercise-examples";
import { LessonSession } from "./lesson-session";
import type { AttemptSnapshot } from "./types";

const submit = vi.hoisted(() => vi.fn());
vi.mock("./actions", () => ({
  submitLessonAnswerAction: submit,
  reportContentAction: vi.fn(),
}));
afterEach(cleanup);

const first = exerciseExamples.find((q) => q.type === "select_missing_word")!;
const initial: AttemptSnapshot = {
  attemptId: "test",
  practiceMode: null,
  status: "in_progress",
  livesRemaining: 3,
  initialLives: 3,
  livesLost: 0,
  totalAnswers: 0,
  correctAnswers: 0,
  accuracy: null,
  elapsedSeconds: null,
  xpEarned: 0,
  lesson: {
    id: "lesson",
    title: "Test",
    urduTitle: null,
    kind: "standard",
    objective: null,
    romanSupportAllowed: true,
  },
  progress: { answeredCount: 0, queueTotal: 2, originalQuestionCount: 2 },
  currentQuestion: first,
  lastFeedback: null,
  failureGuidance: null,
};

it("keeps the answer on error and continues locally with a fresh question after grading", async () => {
  const user = userEvent.setup();
  submit.mockResolvedValueOnce("Try again").mockResolvedValueOnce({
    ...initial,
    livesRemaining: 2,
    currentQuestion: {
      ...first,
      questionId: "second",
      promptEnglish: "Next prompt",
    },
    lastFeedback: {
      questionId: first.questionId,
      correct: false,
      correctAnswer: "Water",
      feedback: "Look again.",
    },
  });
  render(<LessonSession initial={initial} feedback={false} />);
  await user.click(screen.getAllByRole("radio")[0]);
  await user.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByText("Try again")).toBeVisible();
  expect(screen.getAllByRole("radio")[0]).toBeChecked();
  await user.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByText("Not quite")).toBeVisible();
  expect(screen.getByLabelText("2 lives remaining")).toBeVisible();
  expect(screen.queryByText("Next prompt")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Continue" }));
  expect(screen.getByText("Next prompt")).toBeVisible();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
  expect(submit).toHaveBeenCalledTimes(2);
});

it("keeps the letter visible without an empty recording panel", () => {
  const question = {
    ...first,
    type: "identify_letter_sound" as const,
    promptUrdu: "چ",
    transcript: "چ",
  };
  render(
    <LessonSession
      initial={{ ...initial, currentQuestion: question }}
      feedback={false}
    />,
  );
  expect(screen.getByText("چ")).toBeVisible();
  expect(screen.queryByText(/reviewed recording not available/i)).toBeNull();
  expect(screen.queryByRole("button", { name: /device speech/i })).toBeNull();
  expect(screen.queryByText("Show transcript")).toBeNull();
});

it("retains the transcript as the prompt when a listening exercise has no audio or Urdu prompt", () => {
  const question = {
    ...first,
    type: "listen_choose" as const,
    promptUrdu: null,
    transcript: "سلام",
  };
  render(
    <LessonSession
      initial={{ ...initial, currentQuestion: question }}
      feedback={false}
    />,
  );
  expect(screen.getByText("سلام")).toBeVisible();
});

it("keeps playback for a reviewed recording", () => {
  const question = {
    ...first,
    normalAudio: { bucket: "public-media", path: "normal.mp3" },
  };
  render(
    <LessonSession
      initial={{ ...initial, currentQuestion: question }}
      feedback={false}
    />,
  );
  expect(screen.getByRole("button", { name: "Play audio" })).toBeVisible();
});
