import { exerciseImportSchema } from "@/features/curriculum/import-schema";
import {
  parent,
  references,
  siblings,
  title,
  type Catalog,
  type Row,
} from "./catalog";

export function checkRelease(data: Catalog) {
  const errors: string[] = [];
  for (const [table, rows] of Object.entries(data)) {
    for (const row of rows) {
      const relation = parent[table];
      const owner =
        relation &&
        data[relation[0]].find((item) => item.id === row[relation[1]]);
      const visible = (row.status ?? owner?.status) === "published";
      for (const [field, collection] of Object.entries(references)) {
        if (
          !row[field] ||
          field === relation?.[1] ||
          field === "unlocks_section_id"
        )
          continue;
        const linked = data[collection].find((item) => item.id === row[field]);
        if (!linked) {
          errors.push(title(row) + " has a missing " + field + " reference.");
          continue;
        }
        if (collection === "media_assets") {
          const kind =
            field === "image_asset_id"
              ? "image"
              : field === "slow_audio_asset_id"
                ? "audio_slow"
                : "audio_normal";
          if (
            linked.asset_type !== kind ||
            (visible && linked.status !== "published")
          )
            errors.push(title(row) + " needs published " + kind + " media.");
        } else if (visible && linked.status && linked.status !== "published") {
          errors.push(
            title(owner ?? row) +
              " references unpublished " +
              title(linked) +
              ".",
          );
        }
      }
    }
  }
  for (const lesson of data.lessons.filter((r) => r.status === "published")) {
    const skills = siblings(data, "lesson_skills", lesson.id);
    if (
      skills.reduce((n, r) => n + Number(r.weight), 0) !== 100 ||
      skills.filter((s) => s.is_primary).length !== 1
    )
      errors.push(
        title(lesson) +
          " needs exactly one primary skill and weights totaling 100.",
      );
    const required =
      lesson.lesson_kind === "story"
        ? "stories"
        : ["boss", "checkpoint"].includes(String(lesson.lesson_kind))
          ? "assessments"
          : null;
    if (
      required &&
      !siblings(data, required, lesson.id).some((r) => r.status === "published")
    )
      errors.push(
        title(lesson) + " needs a published " + lesson.lesson_kind + " record.",
      );
  }
  for (const assessment of data.assessments.filter(
    (r) => r.status === "published",
  )) {
    const coverage = siblings(data, "assessment_coverage", assessment.id);
    if (coverage.reduce((n, r) => n + Number(r.weight), 0) !== 100)
      errors.push(title(assessment) + " needs coverage weights totaling 100.");
  }
  for (const table of ["story_questions", "assessment_exercises"]) {
    for (const item of data[table]) {
      const owner =
        table === "story_questions"
          ? data.stories.find((s) => s.id === item.story_id)
          : data.assessments.find((a) => a.id === item.assessment_id);
      if (
        !owner ||
        !data.exercises.some(
          (e) =>
            e.id === item.exercise_id &&
            e.lesson_id === owner.lesson_id &&
            (owner.status !== "published" || e.status === "published"),
        )
      )
        errors.push(
          "Link questions to exercises in their own lesson and publish them together.",
        );
    }
  }
  for (const e of data.exercises) {
    const media = (id: unknown) =>
      id ? data.media_assets.find((m) => m.id === id)?.slug : undefined;
    const content = (row: Row, prefix: string) => ({
      urdu: row[prefix ? "prompt_urdu" : "urdu_text"] ?? undefined,
      romanUrdu: row[prefix ? "prompt_roman_urdu" : "roman_urdu"] ?? undefined,
      english: row[prefix ? "prompt_english" : "english_text"] ?? undefined,
      normalAudioMediaSlug: media(row.normal_audio_asset_id),
      slowAudioMediaSlug: media(row.slow_audio_asset_id),
    });
    const { hint, ...config } = e.config as Row;
    if (
      config.variantGroup &&
      !data.lessons.some(
        (l) => l.id === e.lesson_id && l.lesson_kind === "standard",
      )
    )
      errors.push("Only standard lessons can rotate questions.");
    const pairs = siblings(data, "exercise_pairs", e.id);
    const alternatives = siblings(data, "exercise_accepted_answers", e.id);
    const parsed = exerciseImportSchema.safeParse({
      slug: e.slug,
      type: e.exercise_type,
      order: e.sort_order,
      difficulty: e.difficulty,
      prompt: content(e, "prompt"),
      hint,
      instructions: e.instructions ?? undefined,
      config,
      answers: siblings(data, "answer_options", e.id).map((a) => ({
        ...content(a, ""),
        order: a.sort_order,
        correct: a.is_correct,
        imageMediaSlug: media(a.image_asset_id),
        feedback: a.feedback ?? undefined,
      })),
      pairs: pairs.length
        ? pairs.map((p) => ({ left: p.left_text, right: p.right_text }))
        : undefined,
      acceptedAnswers: alternatives.length
        ? alternatives.map((a) => a.answer)
        : undefined,
    });
    if (!parsed.success)
      errors.push(
        ...parsed.error.issues.map(
          (i) => title(e) + " · " + i.path.join(".") + " — " + i.message,
        ),
      );
  }
  if (errors.length) throw Error(errors.slice(0, 12).join("\n"));
}
