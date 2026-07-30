"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const lessonIdSchema = z.uuid();
const answerSubmissionSchema = z.object({
  attemptId: z.uuid(),
  lessonId: z.uuid(),
  exerciseId: z.uuid(),
  answerOptionId: z.uuid(),
  responseTimeMs: z.coerce.number().int().min(0).max(3_600_000).default(0),
  usedRomanSupport: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .default(false),
});

function getString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function startLessonAction(formData: FormData) {
  const lessonId = lessonIdSchema.parse(getString(formData, "lessonId"));
  const viewer = await requireViewer(`/learn/${lessonId}`);
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const supabase = await createServerSupabaseClient();
  const { data: attemptId, error } = await supabase.rpc(
    "start_lesson_attempt",
    { target_lesson_id: lessonId },
  );

  if (error) throw error;

  revalidatePath("/home");
  redirect(`/learn/${lessonId}/session?attempt=${attemptId}`);
}

export async function submitLessonAnswerAction(formData: FormData) {
  const parsed = answerSubmissionSchema.parse({
    attemptId: getString(formData, "attemptId"),
    lessonId: getString(formData, "lessonId"),
    exerciseId: getString(formData, "exerciseId"),
    answerOptionId: getString(formData, "answerOptionId"),
    responseTimeMs: getString(formData, "responseTimeMs"),
    usedRomanSupport: getString(formData, "usedRomanSupport"),
  });

  const viewer = await requireViewer(
    `/learn/${parsed.lessonId}/session?attempt=${parsed.attemptId}`,
  );
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("submit_lesson_answer", {
    target_attempt_id: parsed.attemptId,
    target_exercise_id: parsed.exerciseId,
    target_answer_option_id: parsed.answerOptionId,
    response_time_ms: parsed.responseTimeMs,
    used_hint: false,
    used_roman_support: parsed.usedRomanSupport,
  });

  if (error) throw error;

  const result = z
    .object({ status: z.enum(["in_progress", "completed", "failed"]) })
    .parse(data);

  revalidatePath("/home");
  revalidatePath(`/learn/${parsed.lessonId}`);

  if (result.status === "completed") {
    redirect(`/learn/${parsed.lessonId}/complete?attempt=${parsed.attemptId}`);
  }

  if (result.status === "failed") {
    redirect(`/learn/${parsed.lessonId}/result?attempt=${parsed.attemptId}`);
  }

  redirect(
    `/learn/${parsed.lessonId}/session?attempt=${parsed.attemptId}&feedback=1`,
  );
}
