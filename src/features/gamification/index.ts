import { z } from "zod";

export const rewardsSchema = z.object({
  zone: z.string().nullable(),
  today: z.iso.date(),
  minutes: z.number(),
  seconds: z.number(),
  goalAttempt: z.uuid().nullable(),
  current: z.number(),
  best: z.number(),
  xp: z.number(),
  joined: z.boolean(),
  days: z.array(z.object({ date: z.iso.date(), met: z.boolean() })),
  badges: z.array(
    z.object({
      code: z.string(),
      title: z.string(),
      description: z.string(),
      bonus: z.number(),
      earned: z.string().nullable(),
      attempt: z.uuid().nullable(),
    }),
  ),
});
export type Rewards = z.infer<typeof rewardsSchema>;
export type Standing = { display_name: string; xp: number; place: number };
