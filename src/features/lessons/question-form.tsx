"use client";

import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui";
import { submitLessonAnswerAction } from "./actions";
import { answerIsReady, type ExerciseAnswer } from "./exercise-contract";
import { ExerciseRenderer } from "./exercise-renderer";
import type { AttemptQuestion } from "./types";

function Submit({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={!ready || pending}>
      {pending ? "Checking…" : "Check answer"}
    </Button>
  );
}
export function QuestionForm({
  attemptId,
  lessonId,
  question,
  romanSupportAllowed,
}: {
  attemptId: string;
  lessonId: string;
  question: AttemptQuestion;
  romanSupportAllowed: boolean;
}) {
  const [message, action] = useActionState(submitLessonAnswerAction, "");
  const [startedAt] = useState(() => Date.now());
  const [answer, setAnswer] = useState<ExerciseAnswer>({ optionId: "" });
  const [showRoman, setShowRoman] = useState(false);
  const [usedRoman, setUsedRoman] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const responseTimeInput = useRef<HTMLInputElement>(null);
  return (
    <form
      action={action}
      className="grid gap-6"
      onSubmit={() => {
        if (responseTimeInput.current)
          responseTimeInput.current.value = String(
            Math.min(3_600_000, Math.max(0, Date.now() - startedAt)),
          );
      }}
    >
      <input type="hidden" name="attemptId" value={attemptId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="questionId" value={question.questionId} />
      <input type="hidden" name="answer" value={JSON.stringify(answer)} />
      <input
        ref={responseTimeInput}
        type="hidden"
        name="responseTimeMs"
        defaultValue="0"
      />
      <input type="hidden" name="usedRomanSupport" value={String(usedRoman)} />
      <input type="hidden" name="usedHint" value={String(usedHint)} />
      {question.isChallenge && (
        <p className="text-label text-primary">
          Final challenge — try without hints or Roman Urdu.
        </p>
      )}
      {romanSupportAllowed && question.romanSupportAllowed && (
        <div>
          <Button
            type="button"
            variant="ghost"
            aria-expanded={showRoman}
            onClick={() => {
              setShowRoman(!showRoman);
              setUsedRoman(true);
            }}
          >
            {showRoman ? "Hide Roman Urdu" : "Reveal Roman Urdu"}
          </Button>
          {showRoman && <p>{question.promptRomanUrdu}</p>}
        </div>
      )}
      {question.hint && !question.isChallenge && (
        <div>
          <Button
            type="button"
            variant="ghost"
            aria-expanded={usedHint}
            onClick={() => setUsedHint(true)}
          >
            Show hint
          </Button>
          {usedHint && <p role="status">{question.hint}</p>}
        </div>
      )}
      <ExerciseRenderer
        exercise={question}
        answer={answer}
        onChange={setAnswer}
        showRoman={showRoman}
      />
      <Submit ready={answerIsReady(question, answer)} />
      {message && (
        <div role="alert">
          <p>{message}</p>
          <a
            className="text-primary underline"
            href={`/learn/${lessonId}/session?attempt=${attemptId}`}
          >
            Refresh lesson
          </a>
        </div>
      )}
    </form>
  );
}
