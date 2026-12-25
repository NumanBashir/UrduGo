import { describe, expect, it } from "vitest";

import invalidLessonMissingAnswer from "../../../docs/curriculum/fixtures/invalid/lesson-missing-correct-answer.json";
import invalidLessonType from "../../../docs/curriculum/fixtures/invalid/lesson-unknown-exercise-type.json";
import invalidSectionOrder from "../../../docs/curriculum/fixtures/invalid/section-duplicate-order.json";
import validLesson from "../../../docs/curriculum/fixtures/valid/lesson.json";
import validSection from "../../../docs/curriculum/fixtures/valid/section.json";

import {
  exerciseImportSchema,
  lessonImportSchema,
  sectionImportSchema,
} from "./import-schema";

describe("curriculum import schemas", () => {
  it("accepts protected alternatives and restricted keyboard authoring", () => {
    expect(
      exerciseImportSchema.safeParse({
        slug: "write-book",
        order: 0,
        difficulty: 1,
        type: "type_short_answer",
        prompt: { english: "Write book" },
        hint: "Try kitaab",
        config: {
          masteryKey: "word:book",
          skillArea: "vocabulary",
          inputMode: "urdu",
          keyboard: ["ک", "ت", "ا", "ب"],
        },
        acceptedAnswers: ["کتب"],
        answers: [{ order: 0, urdu: "کتاب", correct: true }],
      }).success,
    ).toBe(true);
  });
  it("rejects mismatched matching pair counts", () => {
    expect(
      exerciseImportSchema.safeParse({
        slug: "match-words",
        order: 0,
        difficulty: 1,
        type: "match_urdu_english",
        prompt: { english: "Match words" },
        config: { pairCount: 3 },
        pairs: [
          { left: "کتاب", right: "Book" },
          { left: "پانی", right: "Water" },
        ],
        answers: [
          { order: 0, english: "Book", correct: true },
          { order: 1, english: "Water", correct: false },
        ],
      }).success,
    ).toBe(false);
  });
  it("accepts the canonical lesson fixture", () => {
    expect(lessonImportSchema.safeParse(validLesson).success).toBe(true);
  });

  it("accepts stories, checkpoints, and bosses in a section fixture", () => {
    expect(sectionImportSchema.safeParse(validSection).success).toBe(true);
  });

  it.each([
    ["an exercise without a correct answer", invalidLessonMissingAnswer],
    ["an unsupported exercise type", invalidLessonType],
  ])("rejects %s", (_description, fixture) => {
    expect(lessonImportSchema.safeParse(fixture).success).toBe(false);
  });

  it("rejects duplicate sibling order values", () => {
    expect(sectionImportSchema.safeParse(invalidSectionOrder).success).toBe(
      false,
    );
  });
});
