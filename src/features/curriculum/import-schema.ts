import { z } from "zod";

const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase kebab-case slug.");
const shortTextSchema = z.string().trim().min(1).max(500);
const longTextSchema = z.string().trim().min(1).max(5000);
const difficultySchema = z.number().int().min(1).max(5);
const orderSchema = z.number().int().min(0);
const mediaSlugSchema = slugSchema;

export const exerciseTypeSchema = z.enum([
  "choose_image",
  "match_urdu_english",
  "match_urdu_roman",
  "arrange_sentence",
  "select_missing_word",
  "listen_choose",
  "hear_word_select_meaning",
  "identify_letter_sound",
  "type_short_answer",
  "passage_comprehension",
]);

export const skillAreaSchema = z.enum([
  "reading",
  "listening",
  "vocabulary",
  "grammar",
  "comprehension",
]);

const promptSchema = z
  .object({
    urdu: longTextSchema.optional(),
    romanUrdu: longTextSchema.optional(),
    english: longTextSchema.optional(),
    normalAudioMediaSlug: mediaSlugSchema.optional(),
    slowAudioMediaSlug: mediaSlugSchema.optional(),
  })
  .strict()
  .refine(
    (prompt) =>
      Boolean(prompt.urdu ?? prompt.romanUrdu ?? prompt.english) ||
      Boolean(prompt.normalAudioMediaSlug),
    "An exercise prompt needs visible text or normal audio.",
  );

const answerOptionSchema = z
  .object({
    order: orderSchema,
    urdu: longTextSchema.optional(),
    romanUrdu: longTextSchema.optional(),
    english: longTextSchema.optional(),
    imageMediaSlug: mediaSlugSchema.optional(),
    normalAudioMediaSlug: mediaSlugSchema.optional(),
    slowAudioMediaSlug: mediaSlugSchema.optional(),
    correct: z.boolean(),
    feedback: longTextSchema.optional(),
  })
  .strict()
  .refine(
    (answer) =>
      Boolean(answer.urdu ?? answer.romanUrdu ?? answer.english) ||
      Boolean(answer.imageMediaSlug ?? answer.normalAudioMediaSlug),
    "An answer option needs text, an image, or normal audio.",
  );

const exerciseBaseSchema = z
  .object({
    slug: slugSchema,
    order: orderSchema,
    difficulty: difficultySchema,
    prompt: promptSchema,
    instructions: shortTextSchema.optional(),
    answers: z.array(answerOptionSchema).min(1),
    hint: shortTextSchema.optional(),
    acceptedAnswers: z.array(shortTextSchema).max(30).optional(),
    pairs: z
      .array(
        z.object({ left: shortTextSchema, right: shortTextSchema }).strict(),
      )
      .min(2)
      .max(20)
      .optional(),
  })
  .strict();

const itemMetadata = {
  variantGroup: slugSchema.optional(),
  masteryKey: z
    .string()
    .regex(/^[a-z0-9][a-z0-9:_-]{0,119}$/)
    .optional(),
  skillArea: skillAreaSchema.optional(),
};

const chooseImageExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("choose_image"),
  config: z
    .object({
      ...itemMetadata,
      promptMode: z.enum(["text", "audio"]),
    })
    .strict(),
});

const matchUrduEnglishExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("match_urdu_english"),
  config: z
    .object({
      ...itemMetadata,
      pairCount: z.number().int().min(2),
    })
    .strict(),
});

const matchUrduRomanExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("match_urdu_roman"),
  config: z
    .object({
      ...itemMetadata,
      pairCount: z.number().int().min(2),
    })
    .strict(),
});

const arrangeSentenceExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("arrange_sentence"),
  config: z
    .object({
      ...itemMetadata,
      tokens: z.array(shortTextSchema).min(2),
      tokenAudio: z
        .record(
          z.string().regex(/^\d+$/),
          z
            .url()
            .refine(
              (value) => value.startsWith("https://"),
              "Word audio must use HTTPS.",
            ),
        )
        .optional(),
    })
    .strict(),
});

const selectMissingWordExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("select_missing_word"),
  config: z
    .object({
      ...itemMetadata,
      sentenceTemplate: longTextSchema.refine(
        (value) => value.includes("___"),
        "The missing-word template must contain ___.",
      ),
    })
    .strict(),
});

const listenChooseExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("listen_choose"),
  config: z
    .object({
      ...itemMetadata,
      audioMode: z.enum(["normal", "slow", "both"]),
    })
    .strict(),
});

const hearWordMeaningExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("hear_word_select_meaning"),
  config: z
    .object({
      ...itemMetadata,
      answerMode: z.enum(["text", "image", "both"]),
    })
    .strict(),
});

const identifyLetterSoundExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("identify_letter_sound"),
  config: z
    .object({
      ...itemMetadata,
      direction: z.enum(["letter_to_sound", "sound_to_letter"]),
    })
    .strict(),
});

const typeShortAnswerExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("type_short_answer"),
  config: z
    .object({
      ...itemMetadata,
      inputMode: z.enum(["urdu", "roman_urdu", "either"]),
      keyboard: z.array(z.string().min(1).max(4)).min(1).max(80).optional(),
    })
    .strict(),
});

const passageComprehensionExerciseSchema = exerciseBaseSchema.extend({
  type: z.literal("passage_comprehension"),
  config: z
    .object({
      ...itemMetadata,
      passageUrdu: longTextSchema,
      passageEnglish: longTextSchema.optional(),
    })
    .strict(),
});

const choiceExerciseTypes = new Set([
  "choose_image",
  "match_urdu_english",
  "match_urdu_roman",
  "select_missing_word",
  "listen_choose",
  "hear_word_select_meaning",
  "identify_letter_sound",
  "passage_comprehension",
]);

export const exerciseImportSchema = z
  .discriminatedUnion("type", [
    chooseImageExerciseSchema,
    matchUrduEnglishExerciseSchema,
    matchUrduRomanExerciseSchema,
    arrangeSentenceExerciseSchema,
    selectMissingWordExerciseSchema,
    listenChooseExerciseSchema,
    hearWordMeaningExerciseSchema,
    identifyLetterSoundExerciseSchema,
    typeShortAnswerExerciseSchema,
    passageComprehensionExerciseSchema,
  ])
  .superRefine((exercise, context) => {
    if (exercise.pairs && !exercise.type.startsWith("match_"))
      context.addIssue({
        code: "custom",
        path: ["pairs"],
        message: "Pairs belong only to matching exercises.",
      });
    if (
      exercise.acceptedAnswers &&
      !["type_short_answer", "arrange_sentence"].includes(exercise.type)
    )
      context.addIssue({
        code: "custom",
        path: ["acceptedAnswers"],
        message:
          "Accepted alternatives belong only to typed or sentence answers.",
      });
    if (
      exercise.pairs &&
      "pairCount" in exercise.config &&
      exercise.pairs.length !== exercise.config.pairCount
    )
      context.addIssue({
        code: "custom",
        path: ["pairs"],
        message: "Pair count must match config.pairCount.",
      });
    if (!exercise.answers.some((answer) => answer.correct)) {
      context.addIssue({
        code: "custom",
        path: ["answers"],
        message: "Every exercise needs at least one correct answer.",
      });
    }

    if (choiceExerciseTypes.has(exercise.type) && exercise.answers.length < 2) {
      context.addIssue({
        code: "custom",
        path: ["answers"],
        message: "Choice and matching exercises need at least two answers.",
      });
    }

    if (
      exercise.type === "choose_image" &&
      exercise.answers.some((answer) => !answer.imageMediaSlug)
    ) {
      context.addIssue({
        code: "custom",
        path: ["answers"],
        message: "Every choose-image answer needs imageMediaSlug.",
      });
    }

    addUniqueOrderIssues(exercise.answers, context, ["answers"]);
  });

const lessonSkillSchema = z
  .object({
    area: skillAreaSchema,
    weight: z.number().int().min(1).max(100),
    primary: z.boolean(),
  })
  .strict();

const storySchema = z
  .object({
    slug: slugSchema,
    title: shortTextSchema,
    urduTitle: shortTextSchema.optional(),
    description: longTextSchema.optional(),
    segments: z
      .array(
        z
          .object({
            order: orderSchema,
            urdu: longTextSchema,
            romanUrdu: longTextSchema.optional(),
            english: longTextSchema.optional(),
            normalAudioMediaSlug: mediaSlugSchema.optional(),
            slowAudioMediaSlug: mediaSlugSchema.optional(),
          })
          .strict(),
      )
      .min(1),
    comprehensionExerciseSlugs: z.array(slugSchema).min(1),
  })
  .strict()
  .superRefine((story, context) => {
    addUniqueOrderIssues(story.segments, context, ["segments"]);
    addUniqueStringIssues(story.comprehensionExerciseSlugs, context, [
      "comprehensionExerciseSlugs",
    ]);
  });

const assessmentSchema = z
  .object({
    slug: slugSchema,
    kind: z.enum(["checkpoint", "boss"]),
    title: shortTextSchema,
    passingPercentage: z.number().int().min(50).max(100),
    maxLives: z.number().int().min(1).max(10).default(3),
    unlocksSectionSlug: slugSchema.optional(),
    failureGuidance: longTextSchema.optional(),
    coverage: z
      .array(
        z
          .object({
            area: skillAreaSchema,
            minimumQuestions: z.number().int().positive(),
            weight: z.number().int().min(1).max(100),
          })
          .strict(),
      )
      .min(1),
    exerciseSlugs: z.array(slugSchema).min(1),
  })
  .strict()
  .superRefine((assessment, context) => {
    addUniqueByKeyIssues(assessment.coverage, "area", context, ["coverage"]);
    addUniqueStringIssues(assessment.exerciseSlugs, context, ["exerciseSlugs"]);

    const totalWeight = assessment.coverage.reduce(
      (sum, coverage) => sum + coverage.weight,
      0,
    );
    if (totalWeight !== 100) {
      context.addIssue({
        code: "custom",
        path: ["coverage"],
        message: "Assessment coverage weights must total 100.",
      });
    }
  });

const lessonContentBaseSchema = z
  .object({
    slug: slugSchema,
    title: shortTextSchema,
    urduTitle: shortTextSchema.optional(),
    description: longTextSchema.optional(),
    objective: shortTextSchema,
    kind: z.enum(["standard", "story", "checkpoint", "boss"]),
    order: orderSchema,
    difficulty: difficultySchema,
    estimatedMinutes: z.number().int().min(1).max(60),
    xpReward: z.number().int().min(0).max(1000),
    status: z.literal("draft"),
    skills: z.array(lessonSkillSchema).min(1).max(5),
    vocabularySlugs: z.array(slugSchema).default([]),
    newVocabularySlugs: z.array(slugSchema).default([]),
    grammarConceptSlugs: z.array(slugSchema).default([]),
    newGrammarConceptSlugs: z.array(slugSchema).default([]),
    letterSlugs: z.array(slugSchema).default([]),
    exercises: z.array(exerciseImportSchema).min(1),
    story: storySchema.optional(),
    assessment: assessmentSchema.optional(),
  })
  .strict();

export const lessonContentSchema = lessonContentBaseSchema.superRefine(
  (lesson, context) => {
    addUniqueByKeyIssues(lesson.skills, "area", context, ["skills"]);
    addUniqueOrderIssues(lesson.exercises, context, ["exercises"]);
    addUniqueByKeyIssues(lesson.exercises, "slug", context, ["exercises"]);
    addUniqueStringIssues(lesson.vocabularySlugs, context, ["vocabularySlugs"]);
    addUniqueStringIssues(lesson.newVocabularySlugs, context, [
      "newVocabularySlugs",
    ]);
    addUniqueStringIssues(lesson.grammarConceptSlugs, context, [
      "grammarConceptSlugs",
    ]);
    addUniqueStringIssues(lesson.newGrammarConceptSlugs, context, [
      "newGrammarConceptSlugs",
    ]);
    addUniqueStringIssues(lesson.letterSlugs, context, ["letterSlugs"]);

    const skillWeight = lesson.skills.reduce(
      (sum, skill) => sum + skill.weight,
      0,
    );
    if (skillWeight !== 100) {
      context.addIssue({
        code: "custom",
        path: ["skills"],
        message: "Lesson skill weights must total 100.",
      });
    }

    if (lesson.skills.filter((skill) => skill.primary).length !== 1) {
      context.addIssue({
        code: "custom",
        path: ["skills"],
        message: "A lesson needs exactly one primary skill.",
      });
    }

    if (lesson.kind === "story") {
      if (!lesson.story) {
        context.addIssue({
          code: "custom",
          path: ["story"],
          message: "A story lesson needs story content.",
        });
      }
      if (lesson.assessment) {
        context.addIssue({
          code: "custom",
          path: ["assessment"],
          message: "A story lesson cannot also be an assessment.",
        });
      }
    } else if (lesson.story) {
      context.addIssue({
        code: "custom",
        path: ["story"],
        message: "Only a story lesson can contain story content.",
      });
    }

    if (lesson.kind === "checkpoint" || lesson.kind === "boss") {
      if (!lesson.assessment || lesson.assessment.kind !== lesson.kind) {
        context.addIssue({
          code: "custom",
          path: ["assessment"],
          message: "The assessment kind must match the lesson kind.",
        });
      }
    } else if (lesson.assessment) {
      context.addIssue({
        code: "custom",
        path: ["assessment"],
        message: "Only checkpoint and boss lessons can contain assessments.",
      });
    }

    if (
      lesson.kind !== "standard" &&
      lesson.exercises.some((e) => e.config.variantGroup)
    ) {
      context.addIssue({
        code: "custom",
        path: ["exercises"],
        message: "Only standard lessons can rotate questions.",
      });
    }
    const exerciseBySlug = new Map(
      lesson.exercises.map((exercise) => [exercise.slug, exercise]),
    );

    lesson.story?.comprehensionExerciseSlugs.forEach((slug, index) => {
      if (exerciseBySlug.get(slug)?.type !== "passage_comprehension") {
        context.addIssue({
          code: "custom",
          path: ["story", "comprehensionExerciseSlugs", index],
          message:
            "Story questions must reference passage-comprehension exercises in this lesson.",
        });
      }
    });

    lesson.assessment?.exerciseSlugs.forEach((slug, index) => {
      if (!exerciseBySlug.has(slug)) {
        context.addIssue({
          code: "custom",
          path: ["assessment", "exerciseSlugs", index],
          message: "Assessment exercises must exist in this lesson.",
        });
      }
    });
  },
);

export const lessonImportSchema = z
  .object({
    schemaVersion: z.literal(1),
    lesson: lessonContentSchema,
  })
  .strict();

const unitSchema = z
  .object({
    slug: slugSchema,
    title: shortTextSchema,
    urduTitle: shortTextSchema.optional(),
    description: longTextSchema.optional(),
    order: orderSchema,
    lessons: z.array(lessonContentSchema).min(1),
  })
  .strict()
  .superRefine((unit, context) => {
    addUniqueOrderIssues(unit.lessons, context, ["lessons"]);
    addUniqueByKeyIssues(unit.lessons, "slug", context, ["lessons"]);
  });

const sectionSchema = z
  .object({
    slug: slugSchema,
    trackSlug: slugSchema,
    title: shortTextSchema,
    urduTitle: shortTextSchema.optional(),
    description: longTextSchema.optional(),
    order: orderSchema,
    status: z.literal("draft"),
    units: z.array(unitSchema).min(1),
  })
  .strict()
  .superRefine((section, context) => {
    addUniqueOrderIssues(section.units, context, ["units"]);
    addUniqueByKeyIssues(section.units, "slug", context, ["units"]);

    const lessons = section.units.flatMap((unit) => unit.lessons);
    const checkpointCount = lessons.filter(
      (lesson) => lesson.kind === "checkpoint",
    ).length;
    const bossCount = lessons.filter((lesson) => lesson.kind === "boss").length;

    if (checkpointCount > 1) {
      context.addIssue({
        code: "custom",
        path: ["units"],
        message: "A section can define at most one checkpoint.",
      });
    }

    if (bossCount > 1) {
      context.addIssue({
        code: "custom",
        path: ["units"],
        message: "A section can define at most one boss.",
      });
    }
  });

export const sectionImportSchema = z
  .object({
    schemaVersion: z.literal(1),
    section: sectionSchema,
    batch: z
      .strictObject({
        previousUnitSlug: slugSchema.nullable(),
        previousSectionSlug: slugSchema.optional(),
        newTrackTitle: shortTextSchema.optional(),
      })
      .optional(),
  })
  .strict();

export type LessonImport = z.infer<typeof lessonImportSchema>;
export type SectionImport = z.infer<typeof sectionImportSchema>;

function addUniqueOrderIssues<T extends { order: number }>(
  values: T[],
  context: z.RefinementCtx,
  path: Array<string | number>,
) {
  addUniqueByKeyIssues(values, "order", context, path);
}

function addUniqueStringIssues(
  values: string[],
  context: z.RefinementCtx,
  path: Array<string | number>,
) {
  const seen = new Set<string>();
  values.forEach((value, index) => {
    if (seen.has(value)) {
      context.addIssue({
        code: "custom",
        path: [...path, index],
        message: `Duplicate value: ${value}.`,
      });
    }
    seen.add(value);
  });
}

function addUniqueByKeyIssues<
  T extends Record<K, string | number>,
  K extends keyof T,
>(values: T[], key: K, context: z.RefinementCtx, path: Array<string | number>) {
  const seen = new Set<string | number>();
  values.forEach((value, index) => {
    if (seen.has(value[key])) {
      context.addIssue({
        code: "custom",
        path: [...path, index, String(key)],
        message: `Duplicate ${String(key)}: ${String(value[key])}.`,
      });
    }
    seen.add(value[key]);
  });
}
