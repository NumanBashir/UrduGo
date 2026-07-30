import { describe, expect, it } from "vitest";

import invalidLessonMissingAnswer from "../../../docs/curriculum/fixtures/invalid/lesson-missing-correct-answer.json";
import invalidLessonType from "../../../docs/curriculum/fixtures/invalid/lesson-unknown-exercise-type.json";
import invalidSectionOrder from "../../../docs/curriculum/fixtures/invalid/section-duplicate-order.json";
import validLesson from "../../../docs/curriculum/fixtures/valid/lesson.json";
import validSection from "../../../docs/curriculum/fixtures/valid/section.json";

import { lessonImportSchema, sectionImportSchema } from "./import-schema";

describe("curriculum import schemas", () => {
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
