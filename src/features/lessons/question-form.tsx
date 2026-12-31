"use client";

import { startTransition, useActionState, useState } from "react";
import { Button } from "@/components/ui";
import { submitLessonAnswerAction } from "./actions";
import {
  answerIsReady,
  isLetterQuestion,
  type ExerciseAnswer,
} from "./exercise-contract";
import { ExerciseRenderer } from "./exercise-renderer";
import type { AttemptQuestion, AttemptSnapshot } from "./types";

export function QuestionForm({
  attemptId,
  lessonId,
  question,
  romanSupportAllowed,
  onGraded,
}: {
  attemptId: string;
  lessonId: string;
  question: AttemptQuestion;
  romanSupportAllowed: boolean;
  onGraded: (next: AttemptSnapshot) => void;
}) {
  const [message, action, pending] = useActionState(
    async (_: string, form: FormData) => {
      const result = await submitLessonAnswerAction(form);
      if (typeof result === "string") return result;
      onGraded(result);
      return "";
    },
    "",
  );
  const [startedAt] = useState(() => Date.now());
  const [answer, setAnswer] = useState<ExerciseAnswer>({ optionId: "" });
  const [showRoman, setShowRoman] = useState(false);
  const [usedRoman, setUsedRoman] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const allowHelp = !question.isChallenge && !isLetterQuestion(question);
  const canReveal =
    romanSupportAllowed && question.romanSupportAllowed && allowHelp;
  const canHint = !!question.hint && allowHelp;
  const ready = answerIsReady(question, answer);
  return (
    <form
      className="grid gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || !ready) return;
        // Keep the learner's selection intact if the server asks them to retry.
        const form = new FormData(event.currentTarget);
        form.set(
          "responseTimeMs",
          String(Math.min(3_600_000, Math.max(0, Date.now() - startedAt))),
        );
        startTransition(() => action(form));
      }}
    >
      <input type="hidden" name="attemptId" value={attemptId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="questionId" value={question.questionId} />
      <input type="hidden" name="answer" value={JSON.stringify(answer)} />
      <input type="hidden" name="usedRomanSupport" value={String(usedRoman)} />
      <input type="hidden" name="usedHint" value={String(usedHint)} />
      {question.isChallenge && (
        <p className="text-label text-primary">
          Final challenge — try without hints or Roman Urdu.
        </p>
      )}
      <ExerciseRenderer
        exercise={question}
        answer={answer}
        onChange={setAnswer}
        showRoman={showRoman}
      />
      {(canReveal || canHint) && (
        <div className="grid gap-2">
          <div className="flex flex-wrap justify-center gap-1">
            {canReveal && (
              <Button
                size="sm"
                variant="ghost"
                aria-expanded={showRoman}
                onClick={() => {
                  setShowRoman(!showRoman);
                  setUsedRoman(true);
                }}
              >
                {showRoman ? "Hide Roman Urdu" : "Reveal Roman Urdu"}
              </Button>
            )}
            {canHint && (
              <Button
                size="sm"
                variant="ghost"
                aria-expanded={usedHint}
                onClick={() => setUsedHint(true)}
              >
                Show hint
              </Button>
            )}
          </div>
          {showRoman && question.promptRomanUrdu && (
            <p className="text-center" role="status">
              {question.promptRomanUrdu}
            </p>
          )}
          {usedHint && (
            <p className="text-center" role="status">
              {question.hint}
            </p>
          )}
        </div>
      )}
      <Button type="submit" size="lg" disabled={!ready || pending}>
        {pending ? "Checking…" : "Check answer"}
      </Button>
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
