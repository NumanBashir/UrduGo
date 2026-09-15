import { useState } from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { exerciseExamples } from "./exercise-examples";
import { ExerciseRenderer } from "./exercise-renderer";
import {
  answerIsReady,
  exerciseSchema,
  type Exercise,
  type ExerciseAnswer,
} from "./exercise-contract";
afterEach(cleanup);

function Harness({ exercise }: { exercise: Exercise }) {
  const [answer, setAnswer] = useState<ExerciseAnswer>({ optionId: "" });
  return (
    <>
      <ExerciseRenderer
        exercise={exercise}
        answer={answer}
        onChange={setAnswer}
        showRoman={false}
      />
      <output aria-label="Answer payload">{JSON.stringify(answer)}</output>
      <button disabled={!answerIsReady(exercise, answer)}>Submit</button>
    </>
  );
}
describe("Exercise engine", () => {
  it.each(exerciseExamples)(
    "renders accessible controls for $type",
    async (exercise) => {
      expect(exerciseSchema.safeParse(exercise).success).toBe(true);
      render(<Harness exercise={exercise} />);
      expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
      const user = userEvent.setup();
      if (exercise.type === "type_short_answer") {
        await user.type(
          screen.getByRole("textbox", { name: "Your answer" }),
          "کتاب",
        );
      } else if (exercise.type === "arrange_sentence") {
        await user.click(screen.getByRole("button", { name: "یہ" }));
        await user.click(screen.getByRole("button", { name: "کتاب" }));
        await user.click(screen.getByRole("button", { name: "ہے۔" }));
        expect(
          screen.getByRole("group", { name: "Your sentence" }),
        ).toHaveAttribute("dir", "rtl");
      } else if (exercise.type.startsWith("match_")) {
        await user.selectOptions(
          screen.getByRole("combobox", { name: "Match کتاب" }),
          "book-match",
        );
        await user.selectOptions(
          screen.getByRole("combobox", { name: "Match پانی" }),
          "water-match",
        );
      } else {
        const radios = screen.getAllByRole("radio");
        radios[0].focus();
        await user.keyboard(" ");
        expect(radios[0]).toBeChecked();
      }
      expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
    },
  );
  it("supports restricted keyboard insertion and backspace", async () => {
    const exercise = exerciseExamples.find(
      (e) => e.type === "type_short_answer",
    )!;
    render(
      <Harness
        exercise={{
          ...exercise,
          config: { inputMode: "urdu", keyboard: ["ک", "ت"] },
        }}
      />,
    );
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Insert ک" }));
    expect(screen.getByRole("textbox")).toHaveValue("ک");
    expect(
      screen.queryByRole("button", { name: "Insert ب" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Backspace" }));
    expect(screen.getByRole("textbox")).toHaveValue("");
  });
  it("distinguishes duplicate tiles and allows corrections", () => {
    const exercise = exerciseExamples.find(
      (e) => e.type === "arrange_sentence",
    )!;
    render(
      <Harness
        exercise={{ ...exercise, config: { tokens: ["ہاں", "ہاں"] } }}
      />,
    );
    const tiles = screen.getAllByRole("button", { name: "ہاں" });
    fireEvent.click(tiles[0]);
    fireEvent.click(tiles[1]);
    expect(screen.getByLabelText("Answer payload")).toHaveTextContent(
      '"text":"ہاں ہاں"',
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove word 1: ہاں" }));
    expect(screen.getByLabelText("Answer payload")).toHaveTextContent(
      '"text":"ہاں"',
    );
  });
});
