import { exerciseTypes } from "@/features/lessons/exercise-contract";
import { skillAreaSchema } from "@/features/curriculum/import-schema";

export type Row = Record<string, unknown>;
export type Catalog = Record<string, Row[]>;
export type PickRow = { table: string; index: number };
export type Workspace = {
  revision: number;
  release: number;
  catalog: Catalog;
  history: {
    revision: number;
    operation: string;
    note: string;
    saved_at: string;
  }[];
  imports?: {
    id: number;
    source_name: string;
    revision: number | null;
    created_at: string;
    result: string;
    details: string[];
  }[];
  reports: {
    id: string;
    date: string;
    exercise: string;
    reason: string;
    details: string;
    resolution: string | null;
  }[];
};
export const tree = ["tracks", "sections", "units", "lessons", "exercises"];
export const library = [
  "vocabulary_items",
  "letters",
  "grammar_concepts",
  "media_assets",
  "tags",
];
const common = "title slug urdu_title description";
const audio = "normal_audio_asset_id slow_audio_asset_id";
const text = "urdu_text roman_urdu english_text";
export const fields: Record<string, string> = {
  tracks: common,
  sections: common,
  units: common,
  lessons:
    common + " lesson_kind objective estimated_minutes xp_reward difficulty",
  exercises:
    "slug exercise_type prompt_urdu prompt_roman_urdu prompt_english instructions difficulty " +
    audio,
  answer_options: text + " is_correct feedback image_asset_id " + audio,
  exercise_pairs: "left_text right_text",
  exercise_accepted_answers: "answer",
  vocabulary_items:
    "slug urdu_text preferred_roman_urdu english_meaning part_of_speech difficulty image_asset_id " +
    audio,
  vocabulary_alternatives: "alternative_kind value",
  letters:
    "slug character urdu_name roman_name joining_behavior isolated_form initial_form medial_form final_form difficulty",
  letter_sounds: "label ipa romanization " + audio,
  letter_examples: "vocabulary_item_id",
  grammar_concepts: "slug name short_explanation difficulty",
  grammar_examples: text + " explanation " + audio,
  stories: common + " difficulty",
  story_segments: text + " " + audio,
  story_questions: "exercise_id story_segment_id",
  assessments:
    "slug title assessment_kind passing_percentage max_lives unlocks_section_id failure_guidance",
  assessment_coverage: "skill_area weight minimum_questions",
  assessment_exercises: "exercise_id",
  lesson_skills: "skill_area weight is_primary",
  lesson_vocabulary: "vocabulary_item_id is_new",
  lesson_letters: "letter_id",
  lesson_grammar_concepts: "grammar_concept_id is_new",
  tags: "slug label description",
  vocabulary_tags: "tag_id",
  media_assets: "slug alt_text transcript",
};
export const parent: Record<string, [string, string]> = {
  sections: ["tracks", "track_id"],
  units: ["sections", "section_id"],
  lessons: ["units", "unit_id"],
  exercises: ["lessons", "lesson_id"],
  answer_options: ["exercises", "exercise_id"],
  exercise_pairs: ["exercises", "exercise_id"],
  exercise_accepted_answers: ["exercises", "exercise_id"],
  stories: ["lessons", "lesson_id"],
  assessments: ["lessons", "lesson_id"],
  story_segments: ["stories", "story_id"],
  story_questions: ["stories", "story_id"],
  assessment_coverage: ["assessments", "assessment_id"],
  assessment_exercises: ["assessments", "assessment_id"],
  lesson_skills: ["lessons", "lesson_id"],
  lesson_vocabulary: ["lessons", "lesson_id"],
  lesson_letters: ["lessons", "lesson_id"],
  lesson_grammar_concepts: ["lessons", "lesson_id"],
  grammar_examples: ["grammar_concepts", "grammar_concept_id"],
  letter_sounds: ["letters", "letter_id"],
  letter_examples: ["letters", "letter_id"],
  vocabulary_alternatives: ["vocabulary_items", "vocabulary_item_id"],
  vocabulary_tags: ["vocabulary_items", "vocabulary_item_id"],
};
export const references: Record<string, string> = {
  exercise_id: "exercises",
  story_segment_id: "story_segments",
  tag_id: "tags",
  unlocks_section_id: "sections",
  vocabulary_item_id: "vocabulary_items",
  letter_id: "letters",
  grammar_concept_id: "grammar_concepts",
  image_asset_id: "media_assets",
  normal_audio_asset_id: "media_assets",
  slow_audio_asset_id: "media_assets",
};
export const options: Record<string, readonly string[]> = {
  exercise_type: exerciseTypes,
  lesson_kind: ["standard", "story", "checkpoint", "boss"],
  assessment_kind: ["checkpoint", "boss"],
  skill_area: skillAreaSchema.options,
  skillArea: ["", ...skillAreaSchema.options],
  joining_behavior: ["joining", "non_joining", "conditional"],
  alternative_kind: ["urdu", "roman_urdu", "english"],
  promptMode: ["text", "audio"],
  audioMode: ["normal", "slow", "both"],
  answerMode: ["text", "image", "both"],
  direction: ["sound_to_letter", "letter_to_sound"],
  inputMode: ["urdu", "roman_urdu", "either"],
};
export const configDefaults: Record<string, Row> = {
  choose_image: { promptMode: "text" },
  match_urdu_english: { pairCount: 2 },
  match_urdu_roman: { pairCount: 2 },
  arrange_sentence: { tokens: [] },
  select_missing_word: { sentenceTemplate: "___" },
  listen_choose: { audioMode: "both" },
  hear_word_select_meaning: { answerMode: "text" },
  identify_letter_sound: { direction: "sound_to_letter" },
  type_short_answer: { inputMode: "urdu" },
  passage_comprehension: { passageUrdu: "" },
};
const composite = new Set([
  "lesson_letters",
  "lesson_vocabulary",
  "lesson_grammar_concepts",
  "lesson_skills",
  "vocabulary_tags",
  "letter_examples",
  "exercise_accepted_answers",
  "story_questions",
  "assessment_exercises",
  "assessment_coverage",
]);
export const ordered = new Set([
  ...tree,
  "letter_sounds",
  "letter_examples",
  "answer_options",
  "exercise_pairs",
  "story_segments",
  "story_questions",
  "assessment_exercises",
  "grammar_examples",
  "lesson_vocabulary",
  "lesson_grammar_concepts",
]);
export const label = (key: string) =>
  key
    .replace(/_id$/, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replaceAll("_", " ")
    .replace(/^./, (l) => l.toUpperCase());
export function title(row: Row) {
  return String(
    row.title ||
      row.name ||
      row.label ||
      row.prompt_english ||
      row.prompt_urdu ||
      row.urdu_text ||
      row.urdu_name ||
      row.english_text ||
      row.roman_urdu ||
      row.left_text ||
      row.answer ||
      row.value ||
      row.skill_area ||
      row.slug ||
      "Untitled",
  );
}
export function siblings(data: Catalog, table: string, owner?: unknown) {
  return data[table]
    .filter((r) => !parent[table] || r[parent[table][1]] === owner)
    .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
}
export function createRow(data: Catalog, table: string, owner?: Row) {
  const row: Row = {};
  if (!composite.has(table)) row.id = crypto.randomUUID();
  if (parent[table]) row[parent[table][1]] = owner?.id;
  if (ordered.has(table))
    row.sort_order =
      Math.max(
        -1,
        ...siblings(data, table, owner?.id).map((r) => Number(r.sort_order)),
      ) + 1;
  if ([...tree, ...library, "stories", "assessments"].includes(table))
    row.status = "draft";
  const defaults: Row = {
    difficulty: 1,
    estimated_minutes: 5,
    xp_reward: 10,
    weight: 100,
    minimum_questions: 1,
    passing_percentage: 70,
    max_lives: 3,
    is_primary: true,
    is_correct: false,
    is_new: false,
  };
  for (const k of fields[table].split(" "))
    row[k] = defaults[k] ?? options[k]?.[0] ?? null;
  if (table === "exercises") {
    row.exercise_type = "identify_letter_sound";
    row.config = { ...configDefaults.identify_letter_sound };
  }
  if (table === "exercise_pairs") row.right_key = crypto.randomUUID();
  if (table === "assessments") {
    row.assessment_kind = owner?.lesson_kind === "boss" ? "boss" : "checkpoint";
    row.section_id = data.units.find(
      (u) => u.id === owner?.unit_id,
    )?.section_id;
  }
  data[table].push(row);
  return row;
}
export function move(data: Catalog, table: string, row: Row, offset: number) {
  const group = siblings(data, table, row[parent[table]?.[1]]);
  const other = group[group.indexOf(row) + offset];
  if (other)
    [other.sort_order, row.sort_order] = [row.sort_order, other.sort_order];
}
export function children(data: Catalog, table: string, row: Row) {
  return Object.entries(parent)
    .filter(([, p]) => p[0] === table)
    .flatMap(([key]) =>
      siblings(data, key, row.id).map((item) => ({ table: key, row: item })),
    );
}
export function stage(
  data: Catalog,
  table: string,
  row: Row,
  publish: boolean,
) {
  if (!publish)
    for (const child of children(data, table, row))
      stage(data, child.table, child.row, false);
  if (row.status) row.status = publish ? "published" : "draft";
  if (publish && parent[table]) {
    const [key, fk] = parent[table];
    const owner = data[key].find((r) => r.id === row[fk]);
    if (owner) stage(data, key, owner, true);
  }
}
export function stageBranch(data: Catalog, table: string, row: Row) {
  stage(data, table, row, true);
  for (const child of children(data, table, row))
    stageBranch(data, child.table, child.row);
}
export function removeRow(data: Catalog, table: string, row: Row) {
  if (
    row.id &&
    Object.values(data).some((list) =>
      list.some((r) => r !== row && Object.values(r).includes(row.id)),
    )
  )
    throw Error(
      "Remove child records and references first, or unpublish this item.",
    );
  data[table].splice(data[table].indexOf(row), 1);
}
export function differences(before: Catalog, after: Catalog) {
  return Object.keys(after).flatMap((table) => {
    const key = (r: Row) =>
      String(
        r.id ??
          JSON.stringify(
            Object.entries(r)
              .filter(
                ([k]) =>
                  k.endsWith("_id") || ["skill_area", "answer"].includes(k),
              )
              .sort(),
          ),
      );
    const from = new Map(before[table].map((r) => [key(r), r])),
      to = new Map(after[table].map((r) => [key(r), r]));
    return [...new Set([...from.keys(), ...to.keys()])].flatMap((id) => {
      const a = from.get(id),
        b = to.get(id);
      const changed = [
        ...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})]),
      ].filter(
        (k) =>
          JSON.stringify(a?.[k] ?? null) !== JSON.stringify(b?.[k] ?? null),
      );
      return changed.length
        ? [{ table, name: title(b ?? a!), changed, a, b }]
        : [];
    });
  });
}
