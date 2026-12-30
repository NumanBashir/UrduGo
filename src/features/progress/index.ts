import { z } from "zod";

const n = z.number().int().nonnegative();
export const learnerSchema = z.object({
  zone: z.string(),
  skills: z.array(
    z.object({
      skill: z.enum([
        "reading",
        "listening",
        "grammar",
        "vocabulary",
        "comprehension",
      ]),
      score: n.nullable(),
      previous: n.nullable(),
      prior_count: n,
      answers: n,
      correct: n,
      exercises: n,
      hints: n,
      roman: n,
      slower: n,
      mistakes: z.array(z.object({ label: z.string(), misses: n })),
    }),
  ),
  daily: z.array(
    z.object({
      day: z.iso.date(),
      answers: n,
      correct: n,
      seconds: n,
      target: n.nullable(),
    }),
  ),
  weekly: z.array(z.object({ start_day: z.iso.date(), xp: n })),
  words: z.array(
    z.object({
      id: z.uuid(),
      label: z.string(),
      roman: z.string().nullable(),
      mastery: n,
    }),
  ),
  sections: z.array(
    z.object({
      id: z.uuid(),
      title: z.string(),
      track: z.string(),
      track_id: z.uuid(),
      done: n,
      total: n,
    }),
  ),
});
export type Insights = z.infer<typeof learnerSchema>;
export const kinds = {
  standard: "Lessons",
  story: "Stories",
  checkpoint: "Checkpoints",
  boss: "Bosses",
};
export const adminSchema = z.array(
  z.object({
    lesson_id: z.uuid(),
    title: z.string(),
    track: z.string(),
    track_id: z.uuid(),
    kind: z.enum(["standard", "story", "checkpoint", "boss"]),
    starts: n,
    completed: n,
    ongoing: n,
    exhausted: n,
    lives: n,
    timed: n,
    seconds: n,
    reports: n,
    questions: z.array(
      z.object({
        id: z.uuid(),
        label: z.string(),
        answers: n,
        errors: n,
        hints: n,
        roman: n,
      }),
    ),
  }),
);
export type Lessons = z.infer<typeof adminSchema>;
export type Query = Record<string, string | string[] | undefined>;
export function period(value: Query[string], admin = false) {
  return typeof value === "string" &&
    (admin ? ["0", "7", "28", "84"] : ["7", "28", "84"]).includes(value)
    ? Number(value)
    : admin
      ? 28
      : 7;
}
export function rate(count: number, total: number) {
  return total
    ? `${Math.round((count * 100) / total)}% (${count}/${total})`
    : "No data";
}
export function totals(rows: Lessons) {
  const result = {
    starts: 0,
    completed: 0,
    ongoing: 0,
    exhausted: 0,
    lives: 0,
    timed: 0,
    seconds: 0,
    reports: 0,
    answers: 0,
    errors: 0,
    hints: 0,
    roman: 0,
  };
  for (const row of rows) {
    for (const key of [
      "starts",
      "completed",
      "ongoing",
      "exhausted",
      "lives",
      "timed",
      "seconds",
      "reports",
    ] as const)
      result[key] += row[key];
    for (const q of row.questions)
      for (const key of ["answers", "errors", "hints", "roman"] as const)
        result[key] += q[key];
  }
  return result;
}
