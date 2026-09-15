"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { ExerciseRendererProps, Exercise } from "./exercise-contract";
import { UrduKeyboard } from "./urdu-keyboard";

export function mediaUrl(media: NonNullable<Exercise["normalAudio"]>) {
  if (media.url) return media.url;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${encodeURIComponent(media.bucket)}/${media.path.split("/").map(encodeURIComponent).join("/")}`;
}

function TypedAnswer({ exercise, answer, onChange }: ExerciseRendererProps) {
  const input = useRef<HTMLInputElement>(null);
  const value = "text" in answer ? answer.text : "";
  function edit(text: string, backspace = false) {
    const start = input.current?.selectionStart ?? value.length;
    const end = input.current?.selectionEnd ?? value.length;
    const from = backspace && start === end ? Math.max(0, start - 1) : start;
    onChange({ text: value.slice(0, from) + text + value.slice(end) });
    requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.setSelectionRange(from + text.length, from + text.length);
    });
  }
  return (
    <div className="grid gap-4">
      <label className="grid gap-2">
        Your answer
        <input
          ref={input}
          dir={exercise.config.inputMode === "roman_urdu" ? "ltr" : "auto"}
          lang={exercise.config.inputMode === "roman_urdu" ? "en" : "ur"}
          className="rounded-control border-border min-h-14 w-full border-2 p-3 text-xl"
          maxLength={1000}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange({ text: event.target.value })}
        />
      </label>
      {exercise.config.inputMode !== "roman_urdu" && (
        <UrduKeyboard
          keys={exercise.config.keyboard}
          onInsert={(text) => edit(text)}
          onBackspace={() => edit("", true)}
        />
      )}
    </div>
  );
}

function SentenceAnswer({ exercise, onChange }: ExerciseRendererProps) {
  const [selected, setSelected] = useState<number[]>([]);
  const tokens = exercise.config.tokens ?? [];
  function update(next: number[]) {
    setSelected(next);
    onChange({ text: next.map((index) => tokens[index]).join(" ") });
  }
  return (
    <div className="grid gap-4">
      <div
        role="group"
        aria-label="Your sentence"
        dir="rtl"
        className="border-border flex min-h-20 flex-wrap gap-2 rounded-xl border-2 p-3"
      >
        {selected.map((index, position) => (
          <Button
            key={index}
            type="button"
            variant="secondary"
            aria-label={`Remove word ${position + 1}: ${tokens[index]}`}
            onClick={() => update(selected.filter((_, i) => i !== position))}
          >
            {tokens[index]}
          </Button>
        ))}
        {!selected.length && (
          <p className="text-muted">Select words in sentence order.</p>
        )}
      </div>
      <div
        role="group"
        aria-label="Available words"
        dir="rtl"
        className="flex flex-wrap gap-2"
      >
        {tokens.map((token, index) => (
          <div key={index}>
            <Button
              type="button"
              variant="secondary"
              disabled={selected.includes(index)}
              onClick={() => update([...selected, index])}
            >
              {token}
            </Button>
            {exercise.config.tokenAudio?.[String(index)] && (
              <audio
                controls
                aria-label={`Listen to ${token}`}
                src={exercise.config.tokenAudio[String(index)]}
                className="max-w-48"
              />
            )}
          </div>
        ))}
      </div>
      <Button type="button" variant="ghost" onClick={() => update([])}>
        Clear sentence
      </Button>
    </div>
  );
}

export function ExerciseRenderer(props: ExerciseRendererProps) {
  const { exercise, answer, onChange, showRoman } = props;
  if (exercise.type === "type_short_answer") return <TypedAnswer {...props} />;
  if (exercise.type === "arrange_sentence")
    return <SentenceAnswer {...props} />;
  if (exercise.type.startsWith("match_") && exercise.leftItems.length) {
    const pairs = "pairs" in answer ? answer.pairs : {};
    return (
      <fieldset className="grid gap-4">
        <legend className="text-label">Match each item</legend>
        {exercise.leftItems.map((item) => (
          <label key={item.id} className="grid gap-2">
            <span lang="ur" dir="rtl" className="text-2xl">
              {item.text}
            </span>
            <select
              aria-label={`Match ${item.text}`}
              className="border-border min-h-12 max-w-full rounded-lg border p-3"
              value={pairs[item.id] ?? ""}
              onChange={(event) =>
                onChange({ pairs: { ...pairs, [item.id]: event.target.value } })
              }
            >
              <option value="">Choose a match</option>
              {exercise.rightItems.map((right) => (
                <option
                  key={right.id}
                  value={right.id}
                  disabled={Object.entries(pairs).some(
                    ([left, value]) => left !== item.id && value === right.id,
                  )}
                >
                  {right.text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </fieldset>
    );
  }
  return (
    <div className="grid gap-4">
      {exercise.type === "passage_comprehension" && (
        <section
          aria-label="Reading passage"
          className="bg-surface-subtle rounded-xl p-4"
        >
          <p lang="ur" dir="rtl" className="text-2xl leading-loose">
            {exercise.config.passageUrdu}
          </p>
          {exercise.config.passageEnglish && (
            <p>{exercise.config.passageEnglish}</p>
          )}
        </section>
      )}
      {exercise.type === "select_missing_word" && (
        <p lang="ur" dir="rtl" className="text-2xl">
          {exercise.config.sentenceTemplate}
        </p>
      )}
      <fieldset className="grid gap-3">
        <legend className="sr-only">Choose one answer</legend>
        {exercise.options.map((option) => (
          <label
            key={option.id}
            className="border-border has-[:checked]:border-primary flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border-2 p-4"
          >
            <input
              type="radio"
              name="choice"
              className="size-5 shrink-0"
              checked={"optionId" in answer && answer.optionId === option.id}
              onChange={() => onChange({ optionId: option.id })}
            />
            {(exercise.type === "choose_image" ||
              exercise.type === "hear_word_select_meaning") &&
              option.image && (
                // Native images also support short-lived signed Storage URLs.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={mediaUrl(option.image)}
                  alt={
                    option.image.alt ??
                    option.englishText ??
                    "Answer illustration"
                  }
                  width={100}
                  height={100}
                  className="size-24 object-contain"
                />
              )}
            <span className="grid gap-1">
              <span dir="auto" className="text-xl">
                {exercise.type === "hear_word_select_meaning" ||
                exercise.type === "match_urdu_english"
                  ? (option.englishText ?? option.urduText ?? option.romanUrdu)
                  : exercise.type === "match_urdu_roman"
                    ? (option.romanUrdu ??
                      option.urduText ??
                      option.englishText)
                    : (option.urduText ??
                      option.englishText ??
                      option.romanUrdu)}
              </span>
              {showRoman && option.urduText && <span>{option.romanUrdu}</span>}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
