"use client";
import { useState } from "react";
import { Button } from "@/components/ui";
import { exerciseExamples } from "@/features/lessons/exercise-examples";
import { ExerciseRenderer } from "@/features/lessons/exercise-renderer";
import { AudioReplay } from "@/features/lessons/audio-replay";
import {
  answerIsReady,
  type ExerciseAnswer,
} from "@/features/lessons/exercise-contract";

export function ExerciseShowcase() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<ExerciseAnswer>({ optionId: "" });
  const [roman, setRoman] = useState(false);
  const [restricted, setRestricted] = useState(false);
  const [message, setMessage] = useState("");
  const exercise = {
    ...exerciseExamples[index],
    config: {
      ...exerciseExamples[index].config,
      ...(restricted ? { keyboard: ["ک", "ت", "ا", "ب"] } : {}),
    },
  };
  return (
    <div className="grid gap-5">
      <label className="grid gap-2">
        Exercise type
        <select
          className="border-border min-h-12 max-w-full rounded-lg border p-3"
          value={index}
          onChange={(event) => {
            setIndex(Number(event.target.value));
            setAnswer({ optionId: "" });
            setMessage("");
          }}
        >
          {exerciseExamples.map((item, index) => (
            <option key={item.type} value={index}>
              {item.type}
            </option>
          ))}
        </select>
      </label>
      <label>
        <input
          type="checkbox"
          checked={roman}
          onChange={(event) => setRoman(event.target.checked)}
        />{" "}
        Show Roman Urdu
      </label>
      {exercise.type === "type_short_answer" && (
        <label>
          <input
            type="checkbox"
            checked={restricted}
            onChange={(event) => setRestricted(event.target.checked)}
          />{" "}
          Restricted beginner keyboard
        </label>
      )}
      <h2 className="text-subheading">{exercise.promptEnglish}</h2>
      {exercise.type.includes("listen") ||
      exercise.type.includes("hear") ||
      exercise.type === "identify_letter_sound" ? (
        <AudioReplay
          text={exercise.promptUrdu ?? ""}
          transcript={exercise.transcript ?? ""}
        />
      ) : null}
      <ExerciseRenderer
        key={exercise.type}
        exercise={exercise}
        answer={answer}
        onChange={setAnswer}
        showRoman={roman}
      />
      <Button
        disabled={!answerIsReady(exercise, answer)}
        onClick={() =>
          setMessage(
            "Answer captured. Real lessons check correctness on the server.",
          )
        }
      >
        Check preview answer
      </Button>
      <p role="status">{message}</p>
    </div>
  );
}
