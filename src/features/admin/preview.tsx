"use client";
import { useState } from "react";
import { AudioReplay } from "@/features/lessons/audio-replay";
import { ExerciseRenderer } from "@/features/lessons/exercise-renderer";
import {
  exerciseSchema,
  type ExerciseAnswer,
} from "@/features/lessons/exercise-contract";
import { UrduText } from "@/components/typography/urdu-text";
import { Button, Card } from "@/components/ui";
import { siblings, title, type Catalog, type Row } from "./catalog";

function asset(data: Catalog, id: unknown) {
  const m = data.media_assets.find((r) => r.id === id);
  return m
    ? {
        bucket: String(m.storage_bucket),
        path: String(m.storage_path),
        transcript: m.transcript ? String(m.transcript) : null,
        alt: m.alt_text ? String(m.alt_text) : null,
      }
    : null;
}
function Question({ data, e }: { data: Catalog; e: Row }) {
  const [answer, setAnswer] = useState<ExerciseAnswer>({ optionId: "" });
  const [roman, setRoman] = useState(false);
  const pairs = siblings(data, "exercise_pairs", e.id);
  const parsed = exerciseSchema.safeParse({
    id: e.id,
    questionId: e.id,
    type: e.exercise_type,
    promptUrdu: e.prompt_urdu,
    promptRomanUrdu: e.prompt_roman_urdu,
    promptEnglish: e.prompt_english,
    instructions: e.instructions,
    transcript: e.prompt_urdu,
    hint: (e.config as Row)?.hint ?? null,
    isChallenge: false,
    romanSupportAllowed: true,
    config: e.config,
    normalAudio: asset(data, e.normal_audio_asset_id),
    slowAudio: asset(data, e.slow_audio_asset_id),
    options: siblings(data, "answer_options", e.id).map((a) => ({
      id: a.id,
      urduText: a.urdu_text,
      romanUrdu: a.roman_urdu,
      englishText: a.english_text,
      image: asset(data, a.image_asset_id),
    })),
    leftItems: pairs.map((p) => ({ id: p.id, text: p.left_text })),
    rightItems: pairs
      .map((p) => ({ id: p.right_key, text: p.right_text }))
      .reverse(),
  });
  if (!parsed.success)
    return <p>Finish the prompt and answer fields to preview this exercise.</p>;
  const q = parsed.data;
  return (
    <div className="grid gap-4">
      {typeof q.config.variantGroup === "string" && (
        <p className="text-caption">
          Learners see one question from group {q.config.variantGroup} per
          attempt.
        </p>
      )}
      <p className="text-muted">{q.instructions}</p>
      {q.promptUrdu && <UrduText className="text-3xl">{q.promptUrdu}</UrduText>}
      <h3 className="text-heading">{q.promptEnglish}</h3>
      {(q.normalAudio ||
        [
          "listen_choose",
          "hear_word_select_meaning",
          "identify_letter_sound",
        ].includes(q.type)) && (
        <AudioReplay
          normalAudio={q.normalAudio}
          slowAudio={q.slowAudio}
          text={q.promptUrdu ?? ""}
          transcript={q.normalAudio?.transcript ?? q.promptUrdu ?? ""}
        />
      )}
      <label>
        <input
          type="checkbox"
          checked={roman}
          onChange={(event) => setRoman(event.target.checked)}
        />{" "}
        Show Roman Urdu
      </label>
      {roman && <p>{q.promptRomanUrdu}</p>}
      <ExerciseRenderer
        exercise={q}
        answer={answer}
        onChange={setAnswer}
        showRoman={roman}
      />
      {q.hint && (
        <details>
          <summary>Hint</summary>
          {q.hint}
        </details>
      )}
    </div>
  );
}
export function Preview({
  data,
  lesson,
  exercise,
}: {
  data: Catalog;
  lesson: Row;
  exercise?: Row;
}) {
  const story = siblings(data, "stories", lesson.id)[0];
  const items = siblings(data, "exercises", lesson.id);
  const assessment = siblings(data, "assessments", lesson.id)[0];
  const queue = assessment
    ? siblings(data, "assessment_exercises", assessment.id).flatMap((a) =>
        items.filter((e) => e.id === a.exercise_id),
      )
    : items;
  const [index, setIndex] = useState(() =>
    exercise ? Math.max(0, queue.indexOf(exercise)) : 0,
  );
  const e = queue[index] ?? queue[0];
  return (
    <Card className="grid min-w-0 gap-4">
      <p className="text-caption text-primary font-bold">
        Learner preview · No grading or XP
      </p>
      <h2 className="text-heading">{title(lesson)}</h2>
      {story &&
        siblings(data, "story_segments", story.id).map((r) => (
          <div key={String(r.id)} className="grid gap-1">
            <UrduText className="text-2xl">
              {String(r.urdu_text ?? "")}
            </UrduText>
            <p>{String(r.roman_urdu ?? "")}</p>
            <p>{String(r.english_text ?? "")}</p>
            {r.normal_audio_asset_id != null && (
              <AudioReplay
                normalAudio={asset(data, r.normal_audio_asset_id)}
                slowAudio={asset(data, r.slow_audio_asset_id)}
                text={String(r.urdu_text)}
                transcript={String(r.urdu_text)}
              />
            )}
          </div>
        ))}
      {assessment && (
        <p>
          Pass at {String(assessment.passing_percentage)}% ·{" "}
          {String(assessment.max_lives)} lives
        </p>
      )}
      {e ? (
        <>
          <Question key={String(e.id)} data={data} e={e} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="secondary"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              Previous
            </Button>
            <span>
              {index + 1} / {queue.length}
            </span>
            <Button
              disabled={index >= queue.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              Next
            </Button>
          </div>
        </>
      ) : (
        <p>Add a question to preview this lesson.</p>
      )}
    </Card>
  );
}
