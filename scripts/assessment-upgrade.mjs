// One-time, offline expansion of the original published course, including the pilot.
// Accept a catalog snapshot and emit a candidate for review. No database access.
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { assessmentAdditions, assessmentOrder } from "../curriculum/build.ts";
import { exerciseImportSchema } from "../src/features/curriculum/import-schema.ts";

const catalog = JSON.parse(readFileSync(process.argv[2], "utf8"));
assert.equal(catalog.assessments.length, 32);
assert.equal(catalog.assessment_exercises.length, 249);
const links = [];
for (const a of catalog.assessments) {
  const kind = a.assessment_kind;
  assert(["checkpoint", "boss"].includes(kind));
  const section = a.slug.slice(0, -kind.length - 1).replace(/^course-/, "");
  const pilot = section === "alphabet";
  const lesson = catalog.lessons.find((l) => l.id === a.lesson_id);
  const coverage = catalog.assessment_coverage.filter(
    (c) => c.assessment_id === a.id,
  );
  const ids = catalog.assessment_exercises
    .filter((x) => x.assessment_id === a.id)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((x) => x.exercise_id);
  const existing = catalog.exercises.filter((e) => e.lesson_id === a.lesson_id);
  assert.equal(existing.length, ids.length);
  assert(
    existing.every((e) => ids.includes(e.id) && !e.slug.startsWith("apply-")),
  );
  const additions = assessmentAdditions(
    section,
    kind,
    ids.length,
    lesson.difficulty,
    pilot ? "reading" : coverage[0].skill_area,
  );
  const newIds = additions.map((item) => {
    const q = exerciseImportSchema.parse(item);
    const id = randomUUID();
    const audio = { normal_audio_asset_id: null, slow_audio_asset_id: null };
    catalog.exercises.push({
      id,
      lesson_id: a.lesson_id,
      slug: q.slug,
      sort_order: q.order,
      status: "published",
      difficulty: q.difficulty,
      exercise_type: q.type,
      config: q.config,
      prompt_english: q.prompt.english,
      prompt_urdu: null,
      prompt_roman_urdu: null,
      instructions: q.instructions ?? null,
      ...audio,
    });
    q.answers.forEach((opt) =>
      catalog.answer_options.push({
        id: randomUUID(),
        exercise_id: id,
        sort_order: opt.order,
        feedback: opt.feedback ?? null,
        is_correct: opt.correct,
        urdu_text: opt.urdu ?? null,
        english_text: opt.english ?? null,
        roman_urdu: null,
        image_asset_id: null,
        ...audio,
      }),
    );
    q.pairs?.forEach((pair, i) =>
      catalog.exercise_pairs.push({
        id: randomUUID(),
        exercise_id: id,
        sort_order: i,
        left_text: pair.left,
        right_text: pair.right,
        right_key: randomUUID(),
      }),
    );
    return id;
  });
  const order = assessmentOrder(ids, newIds);
  order.forEach((exercise_id, sort_order) =>
    links.push({ assessment_id: a.id, exercise_id, sort_order }),
  );
  if (!pilot) {
    assert.equal(coverage.length, 1);
    coverage[0].minimum_questions = order.length;
  }
  lesson.estimated_minutes = kind === "boss" ? (pilot ? 6 : 9) : pilot ? 4 : 7;
}
catalog.assessment_exercises = links;
process.stdout.write(JSON.stringify(catalog));
