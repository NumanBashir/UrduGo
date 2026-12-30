# UrduGo curriculum JSON format

**Schema version:** 1

UrduGo supports two import envelopes:

- A single lesson: `{ "schemaVersion": 1, "lesson": { ... } }`
- A complete section: `{ "schemaVersion": 1, "section": { ... } }`

The executable canonical definitions live in
`src/features/curriculum/import-schema.ts`. Imports must pass those Zod schemas
before a preview or database transaction is created. Unknown fields, missing
required fields, invalid slugs, unsupported exercise types, and duplicate
sibling order values are rejected.

## Shared conventions

- `slug` and every `*Slug` reference use lowercase kebab case.
- `order` is a zero-based integer unique among siblings.
- Imports always create draft content, so importable content uses
  `"status": "draft"`.
- Difficulty uses `1` through `5`.
- Lesson skill weights total `100` and exactly one skill is primary.
- Every exercise contains at least one correct answer.
- Choice and matching exercises contain at least two answer options.
- Media fields reference `media_assets.slug`; vocabulary, grammar, letter,
  track, and section fields reference the corresponding stable content slug.
- Urdu is stored in Urdu fields, beginner Roman Urdu in `romanUrdu`, and
  translation or instructions in English fields.

## Exercise types and configuration

| Type                         | Required `config` field |
| ---------------------------- | ----------------------- |
| `choose_image`               | `promptMode`            |
| `match_urdu_english`         | `pairCount`             |
| `match_urdu_roman`           | `pairCount`             |
| `arrange_sentence`           | `tokens`                |
| `select_missing_word`        | `sentenceTemplate`      |
| `listen_choose`              | `audioMode`             |
| `hear_word_select_meaning`   | `answerMode`            |
| `identify_letter_sound`      | `direction`             |
| `type_short_answer`          | `inputMode`             |
| `passage_comprehension`      | `passageUrdu`           |

`sentenceTemplate` uses `___` for the missing word. A choose-image exercise
requires an `imageMediaSlug` on every answer. A story question references a
passage-comprehension exercise in the same lesson.

## Story and assessment records

A lesson with `"kind": "story"` includes `story`, at least one ordered segment,
and at least one comprehension exercise reference.

A lesson with `"kind": "checkpoint"` or `"kind": "boss"` includes an
`assessment` with the matching kind, passing percentage, three-life-compatible
limit, weighted skill coverage, and references to exercises in that lesson.
Assessment coverage weights total `100`.

## Fixtures

The `docs/curriculum/fixtures/valid` directory contains accepted lesson and
section examples. The `invalid` directory intentionally demonstrates:

- a missing correct answer;
- an unsupported exercise type;
- duplicate sibling order values.

Automated tests parse every fixture so the examples and executable format stay
aligned. See [curriculum administration](CURRICULUM_ADMIN.md) for reference dependencies, imports and release review.

## Ordered unit batches

A version 1 section envelope may include a top-level `batch` object for [broad curriculum drafts](BROAD_CURRICULUM.md). Include exactly one unit. Set `previousUnitSlug` to null to append a new section or to the current final unit slug to append to an existing section. Unit order must equal the existing unit count. Optional `previousSectionSlug` requires the final section of the track to match and have a boss. Optional `newTrackTitle` creates a draft track at section and unit order zero. The importer refuses duplicates and appending after assessments. Ordinary section imports retain their existing behaviour.

## Alternative exercises

Standard lessons can give multiple exercises the same optional kebab-case `config.variantGroup` within one lesson. One published exercise occupies the group’s earliest position in a new attempt. Each alternative retains its own grading and mastery data. Leave this field unset for required questions. Stories and assessments cannot use it. Deploy the lesson_variants migration before importing grouped content.
