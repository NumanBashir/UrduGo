"use client";

import { useRef, useState } from "react";

import { UrduText } from "@/components/typography/urdu-text";
import { Button } from "@/components/ui";
import { submitLessonAnswerAction } from "@/features/lessons/actions";
import { cn } from "@/lib/cn";

import type { AttemptQuestion } from "./types";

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
  const [startedAt] = useState(() => Date.now());
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [showRoman, setShowRoman] = useState(false);
  const responseTimeInput = useRef<HTMLInputElement>(null);

  return (
    <form
      action={submitLessonAnswerAction}
      className="grid gap-6"
      onSubmit={() => {
        if (responseTimeInput.current) {
          responseTimeInput.current.value = String(
            Math.max(0, Date.now() - startedAt),
          );
        }
      }}
    >
      <input type="hidden" name="attemptId" value={attemptId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="exerciseId" value={question.id} />
      <input
        ref={responseTimeInput}
        type="hidden"
        name="responseTimeMs"
        defaultValue="0"
      />
      <input
        type="hidden"
        name="usedRomanSupport"
        value={showRoman ? "true" : "false"}
      />

      {romanSupportAllowed && question.promptRomanUrdu ? (
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={showRoman}
            onClick={() => setShowRoman((visible) => !visible)}
          >
            {showRoman ? "Hide Roman Urdu" : "Reveal Roman Urdu"}
          </Button>
          {showRoman ? (
            <p className="text-body text-muted mt-2">
              {question.promptRomanUrdu}
            </p>
          ) : null}
        </div>
      ) : null}

      <fieldset className="grid gap-3">
        <legend className="sr-only">Choose one answer</legend>
        {question.options.map((option, index) => {
          const label =
            option.urduText ?? option.englishText ?? option.romanUrdu ?? "";
          return (
            <label
              key={option.id}
              className={cn(
                "rounded-control border-border bg-surface flex min-h-16 cursor-pointer items-center gap-4 border-2 p-4 transition-[border-color,background-color] duration-[var(--motion-duration-fast)]",
                selectedAnswer === option.id &&
                  "border-primary bg-primary-soft",
              )}
            >
              <input
                type="radio"
                name="answerOptionId"
                value={option.id}
                checked={selectedAnswer === option.id}
                onChange={() => setSelectedAnswer(option.id)}
                className="accent-primary size-5 shrink-0"
              />
              <span className="rounded-control bg-surface-subtle text-label flex size-8 shrink-0 items-center justify-center">
                {index + 1}
              </span>
              <span className="grid gap-0.5">
                {option.urduText ? (
                  <UrduText className="text-2xl font-bold">
                    {option.urduText}
                  </UrduText>
                ) : (
                  <span className="text-body-lg font-semibold">{label}</span>
                )}
                {showRoman && option.romanUrdu ? (
                  <span className="text-caption text-muted">
                    {option.romanUrdu}
                  </span>
                ) : null}
                {option.urduText && option.englishText ? (
                  <span className="text-caption text-muted">
                    {option.englishText}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </fieldset>

      <Button type="submit" size="lg" disabled={!selectedAnswer}>
        Check answer
      </Button>
    </form>
  );
}
