import { z } from "zod";

const serverEnvironmentSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_GOOGLE_AUTH_ENABLED: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

const supabaseEnvironmentSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(20)
    .regex(/^sb_publishable_[A-Za-z0-9_-]+$/),
});

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;
export type SupabaseEnvironment = z.infer<typeof supabaseEnvironmentSchema>;

export function parseServerEnvironment(
  environment: NodeJS.ProcessEnv,
): ServerEnvironment {
  const result = serverEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    throw new Error(
      `Invalid server environment: ${z.prettifyError(result.error)}`,
    );
  }

  return result.data;
}

export function parseSupabaseEnvironment(
  environment: Partial<
    Pick<
      NodeJS.ProcessEnv,
      "NEXT_PUBLIC_SUPABASE_URL" | "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
    >
  >,
): SupabaseEnvironment {
  const result = supabaseEnvironmentSchema.safeParse(environment);

  if (!result.success) {
    throw new Error(
      `Invalid Supabase environment: ${z.prettifyError(result.error)}`,
    );
  }

  return result.data;
}
