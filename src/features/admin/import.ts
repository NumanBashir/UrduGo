import {
  lessonImportSchema,
  sectionImportSchema,
  type LessonImport,
} from "@/features/curriculum/import-schema";
import { createRow, siblings, stage, type Catalog, type Row } from "./catalog";

type Lesson = LessonImport["lesson"];
export function planImport(base: Catalog, source: string, unitId: string) {
  const raw = JSON.parse(source);
  const parsed = raw?.section
    ? sectionImportSchema.safeParse(raw)
    : lessonImportSchema.safeParse(raw);
  if (!parsed.success)
    throw Error(
      parsed.error.issues
        .map((i) => i.path.join(".") + " — " + i.message)
        .join("\n"),
    );
  const data = structuredClone(base);
  const changes: string[] = [];
  function find(table: string, slug?: string, owner?: unknown) {
    if (!slug) return null;
    const row = siblings(data, table, owner).find((r) => r.slug === slug);
    if (!row) throw Error(`Missing reference in ${table} — ${slug}`);
    return row;
  }
  function media(slug: string | undefined, kind: string) {
    const asset = find("media_assets", slug);
    if (asset && asset.asset_type !== kind)
      throw Error("Wrong media type for " + slug + ". Expected " + kind + ".");
    return asset?.id ?? null;
  }
  function audio(item: {
    normalAudioMediaSlug?: string;
    slowAudioMediaSlug?: string;
  }) {
    return {
      normal_audio_asset_id: media(item.normalAudioMediaSlug, "audio_normal"),
      slow_audio_asset_id: media(item.slowAudioMediaSlug, "audio_slow"),
    };
  }
  function upsert(
    table: string,
    owner: Row,
    item: {
      slug: string;
      order: number;
      title?: string;
      urduTitle?: string;
      description?: string;
    },
  ) {
    const group = siblings(data, table, owner.id);
    const old = group.find((r) => r.slug === item.slug);
    const row = old ?? createRow(data, table, owner);
    const rest = group.filter((r) => r !== row);
    rest.splice(item.order, 0, row);
    rest.forEach((r, i) => (r.sort_order = i));
    Object.assign(row, { slug: item.slug, status: "draft" });
    if (item.title)
      Object.assign(row, {
        title: item.title,
        urdu_title: item.urduTitle ?? null,
        description: item.description ?? null,
      });
    changes.push(`${old ? "Update" : "Add"} · ${table} · ${item.slug}`);
    return row;
  }
  function replace(table: string, owner: Row, values: Row[]) {
    const old = siblings(data, table, owner.id);
    data[table] = data[table].filter((r) => !old.includes(r));
    values.forEach((v, i) => {
      const row = createRow(data, table, owner);
      if (old[i]?.id) row.id = old[i].id;
      if (old[i]?.right_key) row.right_key = old[i].right_key;
      Object.assign(row, v);
    });
  }
  function lesson(item: Lesson, unit: Row) {
    const row = upsert("lessons", unit, item);
    if (
      row.lesson_kind !== item.kind &&
      (siblings(data, "stories", row.id).length ||
        siblings(data, "assessments", row.id).length)
    )
      throw Error(
        "Keep the existing story or assessment kind when updating a lesson.",
      );
    Object.assign(row, {
      objective: item.objective,
      lesson_kind: item.kind,
      estimated_minutes: item.estimatedMinutes,
      xp_reward: item.xpReward,
      difficulty: item.difficulty,
    });
    replace(
      "lesson_skills",
      row,
      item.skills.map((s) => ({
        skill_area: s.area,
        is_primary: s.primary,
        weight: s.weight,
      })),
    );
    replace(
      "lesson_letters",
      row,
      item.letterSlugs.map((slug) => ({
        letter_id: find("letters", slug)?.id,
      })),
    );
    replace(
      "lesson_vocabulary",
      row,
      item.vocabularySlugs.map((slug) => ({
        vocabulary_item_id: find("vocabulary_items", slug)?.id,
        is_new: item.newVocabularySlugs.includes(slug),
      })),
    );
    replace(
      "lesson_grammar_concepts",
      row,
      item.grammarConceptSlugs.map((slug) => ({
        grammar_concept_id: find("grammar_concepts", slug)?.id,
        is_new: item.newGrammarConceptSlugs.includes(slug),
      })),
    );
    for (const old of siblings(data, "exercises", row.id))
      if (!item.exercises.some((e) => e.slug === old.slug)) {
        stage(data, "exercises", old, false);
        changes.push("Unpublish omitted exercise · " + old.slug);
      }
    for (const ex of [...item.exercises].sort((a, b) => a.order - b.order)) {
      const e = upsert("exercises", row, ex);
      Object.assign(e, {
        exercise_type: ex.type,
        difficulty: ex.difficulty,
        prompt_urdu: ex.prompt.urdu ?? null,
        prompt_roman_urdu: ex.prompt.romanUrdu ?? null,
        prompt_english: ex.prompt.english ?? null,
        instructions: ex.instructions ?? null,
        config: { ...ex.config, ...(ex.hint ? { hint: ex.hint } : {}) },
        ...audio(ex.prompt),
      });
      replace(
        "answer_options",
        e,
        [...ex.answers]
          .sort((a, b) => a.order - b.order)
          .map((a) => ({
            urdu_text: a.urdu ?? null,
            roman_urdu: a.romanUrdu ?? null,
            english_text: a.english ?? null,
            image_asset_id: media(a.imageMediaSlug, "image"),
            is_correct: a.correct,
            feedback: a.feedback ?? null,
            ...audio(a),
          })),
      );
      replace(
        "exercise_pairs",
        e,
        (ex.pairs ?? []).map((pair) => ({
          left_text: pair.left,
          right_text: pair.right,
        })),
      );
      replace(
        "exercise_accepted_answers",
        e,
        (ex.acceptedAnswers ?? []).map((answer) => ({ answer })),
      );
    }
    if (item.story) {
      const story = item.story;
      const r =
        siblings(data, "stories", row.id)[0] ?? createRow(data, "stories", row);
      Object.assign(r, {
        slug: story.slug,
        title: story.title,
        urdu_title: story.urduTitle ?? null,
        description: story.description ?? null,
        difficulty: item.difficulty,
        status: "draft",
      });
      replace(
        "story_segments",
        r,
        [...story.segments]
          .sort((a, b) => a.order - b.order)
          .map((seg) => ({
            urdu_text: seg.urdu,
            roman_urdu: seg.romanUrdu ?? null,
            english_text: seg.english ?? null,
            ...audio(seg),
          })),
      );
      replace(
        "story_questions",
        r,
        story.comprehensionExerciseSlugs.map((slug) => ({
          exercise_id: find("exercises", slug, row.id)?.id,
        })),
      );
    }
    if (item.assessment) {
      const a = item.assessment;
      const r =
        siblings(data, "assessments", row.id)[0] ??
        createRow(data, "assessments", row);
      const section = data.sections.find((s) => s.id === unit.section_id);
      Object.assign(r, {
        slug: a.slug,
        title: a.title,
        assessment_kind: a.kind,
        passing_percentage: a.passingPercentage,
        max_lives: a.maxLives,
        failure_guidance: a.failureGuidance ?? null,
        unlocks_section_id:
          find("sections", a.unlocksSectionSlug, section?.track_id)?.id ?? null,
        status: "draft",
      });
      replace(
        "assessment_coverage",
        r,
        a.coverage.map((c) => ({
          skill_area: c.area,
          minimum_questions: c.minimumQuestions,
          weight: c.weight,
        })),
      );
      replace(
        "assessment_exercises",
        r,
        a.exerciseSlugs.map((slug) => ({
          exercise_id: find("exercises", slug, row.id)?.id,
        })),
      );
    }
  }
  const input = parsed.data;
  if ("section" in input) {
    const section = input.section;
    const batch = input.batch;
    const first = section.units[0];
    if (batch && section.units.length !== 1)
      throw Error("A unit batch must contain exactly one unit.");
    let track = data.tracks.find((t) => t.slug === section.trackSlug);
    if (batch?.newTrackTitle) {
      if (track || first.order || section.order)
        throw Error("A new track must start with its first section and unit.");
      track = Object.assign(createRow(data, "tracks"), {
        slug: section.trackSlug,
        title: batch.newTrackTitle,
      });
      changes.push("Add · tracks · " + section.trackSlug);
    }
    if (!track)
      throw Error("Missing reference in tracks — " + section.trackSlug);
    const sections = siblings(data, "sections", track.id);
    const existing = sections.find((r) => r.slug === section.slug);
    if (existing && !batch)
      throw Error(
        "This section already exists. Import individual lessons to update it.",
      );
    if (batch) {
      const units = existing ? siblings(data, "units", existing.id) : [];
      if (
        units.length !== first.order ||
        (units.at(-1)?.slug ?? null) !== batch.previousUnitSlug ||
        units.some((u) => u.slug === first.slug) ||
        !!existing !== !!first.order
      )
        throw Error(
          "Import the next unit in order. Existing units cannot be replaced.",
        );
      if (
        batch.previousSectionSlug &&
        (sections.at(-1)?.slug !== batch.previousSectionSlug ||
          !data.assessments.some(
            (a) =>
              a.section_id === sections.at(-1)?.id &&
              a.assessment_kind === "boss",
          ))
      )
        throw Error("Import the preceding section first.");
      if (
        existing &&
        data.assessments.some((a) => a.section_id === existing.id)
      )
        throw Error("Cannot append a unit after section assessments.");
    }
    const s =
      existing ??
      upsert(
        "sections",
        track,
        batch ? { ...section, order: sections.length } : section,
      );
    for (const u of section.units.toSorted((a, b) => a.order - b.order)) {
      const unit = upsert("units", s, u);
      for (const item of u.lessons.toSorted((a, b) => a.order - b.order))
        lesson(item, unit);
    }
  } else {
    const unit = data.units.find((r) => r.id === unitId);
    if (!unit) throw Error("Choose a destination unit.");
    lesson(input.lesson, unit);
  }
  return { data, changes, operation: "section" in input ? "bulk" : "import" };
}
