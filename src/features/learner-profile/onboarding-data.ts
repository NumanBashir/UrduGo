import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

import type {
  ConfidenceLevel,
  DailyGoalMinutes,
  LearningGoal,
  OnboardingStep,
  StartingPoint,
} from "./onboarding-options";

export type OnboardingData = {
  confidenceLevel: ConfidenceLevel;
  learningGoal: LearningGoal | null;
  dailyGoalMinutes: DailyGoalMinutes;
  onboardingStep: OnboardingStep;
  recommendedStartingPoint: StartingPoint | null;
  startingPoint: StartingPoint | null;
};

function asOnboardingStep(value: number): OnboardingStep {
  return value === 2 || value === 3 || value === 4 ? value : 1;
}

function asDailyGoal(value: number): DailyGoalMinutes {
  return value === 10 || value === 15 ? value : 5;
}

export async function getOnboardingData(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("learner_preferences")
    .select(
      "confidence_level, learning_goal, daily_goal_minutes, onboarding_step, recommended_starting_point, starting_point",
    )
    .eq("user_id", userId)
    .single();

  if (error) throw new Error("UrduGo data is temporarily unavailable.");

  return {
    confidenceLevel: data.confidence_level,
    learningGoal: data.learning_goal as LearningGoal | null,
    dailyGoalMinutes: asDailyGoal(data.daily_goal_minutes),
    onboardingStep: asOnboardingStep(data.onboarding_step),
    recommendedStartingPoint: data.recommended_starting_point,
    startingPoint: data.starting_point,
  } satisfies OnboardingData;
}
