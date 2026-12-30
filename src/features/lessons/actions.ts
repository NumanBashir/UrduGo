"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAttemptSnapshot } from "./data-access";
import { practiceMode } from "./practice";
import { z } from "zod";

import { requireViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const lessonIdSchema = z.uuid();
const answerSubmissionSchema = z.object({
  attemptId: z.uuid(),
  lessonId: z.uuid(),
  questionId: z.uuid(),
  answer: z.union([
    z.object({ optionId: z.uuid() }),
    z.object({ text: z.string().trim().min(1).max(1000) }),
    z.object({
      pairs: z
        .record(z.uuid(), z.uuid())
        .refine(
          (p) => Object.keys(p).length > 0 && Object.keys(p).length <= 100,
        ),
    }),
  ]),
  usedHint: z.enum(["true", "false"]).transform((value) => value === "true"),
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

export async function reportContentAction(
  _previous: string,
  formData: FormData,
) {
  const viewer = await requireViewer("/home");
  const parsed = z
    .object({
      questionId: z.uuid(),
      reason: z.enum(["answer", "translation", "audio", "other"]),
      details: z.string().trim().min(1).max(1000),
    })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return "Please choose a problem type and describe the issue (up to 1,000 characters).";
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("content_reports").insert({
    user_id: viewer.id,
    attempt_question_id: parsed.data.questionId,
    reason: parsed.data.reason,
    details: parsed.data.details,
  });
  if (error?.code === "PT429")
    return "Please wait a minute before sending more reports.";
  if (error?.code === "23505")
    return "Thank you — this question has already been reported.";
  if (error) return "We could not save your report. Please try again.";
  return "Thank you — your report was saved for review.";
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

  if (error) throw new Error("UrduGo data is temporarily unavailable.");

  revalidatePath("/home");
  redirect(`/learn/${lessonId}/session?attempt=${attemptId}`);
}

export async function submitLessonAnswerAction(formData: FormData) {
  let answer: unknown;
  try {
    answer = JSON.parse(getString(formData, "answer"));
  } catch {
    return "Please choose or enter an answer.";
  }
  const validation = answerSubmissionSchema.safeParse({
    attemptId: getString(formData, "attemptId"),
    lessonId: getString(formData, "lessonId"),
    questionId: getString(formData, "questionId"),
    answer,
    usedHint: getString(formData, "usedHint"),
    responseTimeMs: getString(formData, "responseTimeMs"),
    usedRomanSupport: getString(formData, "usedRomanSupport"),
  });

  if (!validation.success) return "Please complete your answer and try again.";
  const parsed = validation.data;

  const viewer = await requireViewer(
    `/learn/${parsed.lessonId}/session?attempt=${parsed.attemptId}`,
  );
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("submit_exercise_answer", {
    target_attempt_id: parsed.attemptId,
    target_question_id: parsed.questionId,
    submitted: parsed.answer,
    response_time_ms: parsed.responseTimeMs,
    used_hint: parsed.usedHint,
    used_roman_support: parsed.usedRomanSupport,
  });

  if (error?.code === "PT429")
    return "Please wait a minute before answering again.";
  if (error)
    return error.code === "22023" || error.code === "42501"
      ? "This question is no longer available or the answer was invalid. Refresh the lesson to continue."
      : "We could not check your answer. Please try again; refresh if the connection was interrupted.";

  const result = z
    .object({ status: z.enum(["in_progress", "completed", "failed"]) })
    .parse(data);

  // The write is committed. Never resubmit it if reading the next question fails.
  if (result.status === "in_progress") {
    try {
      const next = await getAttemptSnapshot(parsed.attemptId);
      if (
        next.lesson.id === parsed.lessonId &&
        next.status === "in_progress" &&
        next.currentQuestion &&
        next.lastFeedback?.questionId === parsed.questionId
      )
        return next;
    } catch {
      // Recover through the same authenticated session page as a manual reload.
    }
    redirect(
      `/learn/${parsed.lessonId}/session?attempt=${parsed.attemptId}&feedback=1`,
    );
  }

  revalidatePath("/home");
  revalidatePath("/practice");
  revalidatePath("/progress");
  revalidatePath(`/learn/${parsed.lessonId}`);
  const destination = result.status === "completed" ? "complete" : "result";
  redirect(
    `/learn/${parsed.lessonId}/${destination}?attempt=${parsed.attemptId}`,
  );
}

export async function startPracticeAction(form: FormData) {
  const viewer = await requireViewer("/practice");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");
  const mode = practiceMode.parse(form.get("mode"));
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("start_practice", { mode });
  if (error?.code === "22023") redirect("/practice?empty=1");
  if (error) throw new Error("UrduGo data is temporarily unavailable.");
  const { data: attempt, error: lookupError } = await db
    .from("lesson_attempts")
    .select("lesson_id")
    .eq("user_id", viewer.id)
    .eq("id", data)
    .single();
  if (lookupError) throw new Error("UrduGo data is temporarily unavailable.");
  redirect(`/learn/${attempt.lesson_id}/session?attempt=${data}`);
}
