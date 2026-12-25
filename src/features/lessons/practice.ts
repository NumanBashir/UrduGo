import { z } from "zod";

export const practiceMode = z.enum(["mistakes", "weak", "general"]);
export const practiceNames = {
  mistakes: "Review mistakes",
  weak: "Weak words and letters",
  general: "General practice",
} as const;
export const practiceSummary = z.object({
  mistakes: z.number().int().nonnegative(),
  weak: z.number().int().nonnegative(),
  general: z.number().int().nonnegative(),
  skills: z.array(
    z.object({ category: z.string(), items: z.number(), score: z.number() }),
  ),
  active: z
    .object({ id: z.uuid(), lessonId: z.uuid(), mode: practiceMode })
    .nullable(),
  rewarded: z.array(practiceMode),
});

export function studyTime(seconds: number) {
  return `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;
}
