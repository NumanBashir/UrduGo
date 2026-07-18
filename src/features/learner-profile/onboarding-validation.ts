import { z } from "zod";

export const confidenceSchema = z.object({
  confidenceLevel: z.enum(["new", "beginner", "intermediate", "advanced"], {
    error: "Choose the answer that best matches your Urdu confidence.",
  }),
});

export const learningGoalSchema = z.object({
  learningGoal: z.enum(
    [
      "read",
      "conversation",
      "family",
      "improve",
      "advanced",
      "islamic-academic",
    ],
    { error: "Choose your main reason for learning Urdu." },
  ),
});

export const dailyGoalSchema = z.object({
  dailyGoalMinutes: z
    .enum(["5", "10", "15"], {
      error: "Choose a daily goal of 5, 10, or 15 minutes.",
    })
    .transform((value) => Number(value) as 5 | 10 | 15),
});

export const startingPointSchema = z.object({
  startingPoint: z.enum(["alphabet", "checkpoint"], {
    error: "Choose where you want to begin.",
  }),
  ageConfirmed: z.literal("true", {
    error: "Confirm that you are at least 13 years old.",
  }),
});

export const onboardingPreferencesSchema = confidenceSchema
  .extend(learningGoalSchema.shape)
  .extend({
    dailyGoalMinutes: dailyGoalSchema.shape.dailyGoalMinutes,
    startingPoint: startingPointSchema.shape.startingPoint,
  });
