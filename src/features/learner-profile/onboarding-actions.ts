"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { getOnboardingData } from "./onboarding-data";
import type { OnboardingStep } from "./onboarding-options";
import { recommendStartingPoint } from "./recommendation";
import type { OnboardingActionState } from "./onboarding-types";
import {
  confidenceSchema,
  dailyGoalSchema,
  learningGoalSchema,
  onboardingPreferencesSchema,
  startingPointSchema,
} from "./onboarding-validation";

async function requireActiveOnboarding(expectedStep: OnboardingStep) {
  const viewer = await requireViewer("/onboarding");

  if (viewer.onboardingCompletedAt) redirect("/home");

  const onboarding = await getOnboardingData(viewer.id);
  if (onboarding.onboardingStep !== expectedStep) redirect("/onboarding");

  return { viewer, onboarding };
}

function invalidChoice(error: { issues: Array<{ message: string }> }) {
  return {
    status: "error" as const,
    fieldError: error.issues[0]?.message ?? "Choose an answer to continue.",
  };
}

function saveError(): OnboardingActionState {
  return {
    status: "error",
    message: "Your answer could not be saved. Please try again.",
  };
}

export async function saveConfidenceAction(
  _previousState: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const parsed = confidenceSchema.safeParse({
    confidenceLevel: formData.get("confidenceLevel"),
  });

  if (!parsed.success) return invalidChoice(parsed.error);

  const { viewer } = await requireActiveOnboarding(1);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("learner_preferences")
    .update({
      confidence_level: parsed.data.confidenceLevel,
      onboarding_step: 2,
    })
    .eq("user_id", viewer.id);

  if (error) return saveError();

  revalidatePath("/onboarding");
  redirect("/onboarding");
}

export async function saveLearningGoalAction(
  _previousState: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const parsed = learningGoalSchema.safeParse({
    learningGoal: formData.get("learningGoal"),
  });

  if (!parsed.success) return invalidChoice(parsed.error);

  const { viewer } = await requireActiveOnboarding(2);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("learner_preferences")
    .update({
      learning_goal: parsed.data.learningGoal,
      onboarding_step: 3,
    })
    .eq("user_id", viewer.id);

  if (error) return saveError();

  revalidatePath("/onboarding");
  redirect("/onboarding");
}

export async function saveDailyGoalAction(
  _previousState: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const parsed = dailyGoalSchema.safeParse({
    dailyGoalMinutes: formData.get("dailyGoalMinutes"),
  });

  if (!parsed.success) return invalidChoice(parsed.error);

  const { viewer, onboarding } = await requireActiveOnboarding(3);
  if (!onboarding.learningGoal) {
    return {
      status: "error",
      message: "Your learning goal is missing. Refresh and try again.",
    };
  }

  const recommendation = recommendStartingPoint(
    onboarding.confidenceLevel,
    onboarding.learningGoal,
  );
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("learner_preferences")
    .update({
      daily_goal_minutes: parsed.data.dailyGoalMinutes,
      recommended_starting_point: recommendation.startingPoint,
      onboarding_step: 4,
    })
    .eq("user_id", viewer.id);

  if (error) return saveError();

  revalidatePath("/onboarding");
  redirect("/onboarding");
}

export async function completeOnboardingAction(
  _previousState: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const parsed = startingPointSchema.safeParse({
    startingPoint: formData.get("startingPoint"),
    ageConfirmed: formData.get("ageConfirmed"),
  });

  if (!parsed.success) return invalidChoice(parsed.error);

  const { viewer } = await requireActiveOnboarding(4);
  const supabase = await createServerSupabaseClient();
  const { error: preferenceError } = await supabase
    .from("learner_preferences")
    .update({ starting_point: parsed.data.startingPoint })
    .eq("user_id", viewer.id);

  if (preferenceError) return saveError();

  const { error: profileError } = await supabase
    .from("learner_profiles")
    .update({
      age_confirmed_13_plus: true,
      onboarding_completed_at: new Date().toISOString(),
    })
    .eq("id", viewer.id);

  if (profileError) return saveError();

  revalidatePath("/onboarding");
  revalidatePath("/home");
  revalidatePath("/profile");
  redirect("/home?notice=onboarding-complete");
}

export async function updateOnboardingPreferencesAction(
  _previousState: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const parsed = onboardingPreferencesSchema.safeParse({
    confidenceLevel: formData.get("confidenceLevel"),
    learningGoal: formData.get("learningGoal"),
    dailyGoalMinutes: formData.get("dailyGoalMinutes"),
    startingPoint: formData.get("startingPoint"),
  });

  if (!parsed.success) return invalidChoice(parsed.error);

  const viewer = await requireViewer("/profile");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const recommendation = recommendStartingPoint(
    parsed.data.confidenceLevel,
    parsed.data.learningGoal,
  );
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("learner_preferences")
    .update({
      confidence_level: parsed.data.confidenceLevel,
      learning_goal: parsed.data.learningGoal,
      daily_goal_minutes: parsed.data.dailyGoalMinutes,
      recommended_starting_point: recommendation.startingPoint,
      starting_point: parsed.data.startingPoint,
    })
    .eq("user_id", viewer.id);

  if (error) return saveError();

  revalidatePath("/profile");
  revalidatePath("/home");

  return {
    status: "success",
    message: "Your learning preferences have been saved.",
  };
}
