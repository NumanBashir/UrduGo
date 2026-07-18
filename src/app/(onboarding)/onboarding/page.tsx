import { redirect } from "next/navigation";

import { requireViewer } from "@/features/auth/data-access";
import {
  saveConfidenceAction,
  saveDailyGoalAction,
  saveLearningGoalAction,
} from "@/features/learner-profile/onboarding-actions";
import { OnboardingChoiceForm } from "@/features/learner-profile/onboarding-choice-form";
import { getOnboardingData } from "@/features/learner-profile/onboarding-data";
import { OnboardingFrame } from "@/features/learner-profile/onboarding-frame";
import {
  confidenceOptions,
  dailyGoalOptions,
  learningGoalOptions,
} from "@/features/learner-profile/onboarding-options";
import { RecommendationForm } from "@/features/learner-profile/recommendation-form";
import { recommendStartingPoint } from "@/features/learner-profile/recommendation";

export default async function OnboardingPage() {
  const viewer = await requireViewer("/onboarding");

  if (viewer.onboardingCompletedAt) redirect("/home");

  const onboarding = await getOnboardingData(viewer.id);

  if (onboarding.onboardingStep === 1) {
    return (
      <OnboardingFrame
        step={1}
        aside="There’s no wrong answer. This simply helps UrduGo find a comfortable starting point for you."
      >
        <OnboardingChoiceForm
          action={saveConfidenceAction}
          name="confidenceLevel"
          title="How familiar are you with Urdu?"
          description="Choose the answer that feels closest. You can change this later."
          options={confidenceOptions}
        />
      </OnboardingFrame>
    );
  }

  if (onboarding.onboardingStep === 2) {
    return (
      <OnboardingFrame
        step={2}
        aside="Your main goal helps UrduGo explain why a particular starting point may suit you."
      >
        <OnboardingChoiceForm
          action={saveLearningGoalAction}
          name="learningGoal"
          title="What’s your main reason for learning Urdu?"
          description="Pick one main goal for now. Other lessons and tracks will still remain available."
          options={learningGoalOptions}
        />
      </OnboardingFrame>
    );
  }

  if (onboarding.onboardingStep === 3) {
    return (
      <OnboardingFrame
        step={3}
        aside="A realistic daily target is more useful than an ambitious goal that is hard to maintain."
      >
        <OnboardingChoiceForm
          action={saveDailyGoalAction}
          name="dailyGoalMinutes"
          title="How much Urdu would you like to study each day?"
          description="Choose a comfortable target. Lessons and practice will count toward it."
          options={dailyGoalOptions}
        />
      </OnboardingFrame>
    );
  }

  if (!onboarding.learningGoal) {
    throw new Error(
      "Onboarding learning goal is missing at recommendation step.",
    );
  }

  const recommendation = recommendStartingPoint(
    onboarding.confidenceLevel,
    onboarding.learningGoal,
  );

  return (
    <OnboardingFrame
      step={4}
      aside="This is a recommendation, not a restriction. You always choose where to begin."
    >
      <RecommendationForm
        onboarding={onboarding}
        recommendation={recommendation}
        ageConfirmed13Plus={viewer.ageConfirmed13Plus}
      />
    </OnboardingFrame>
  );
}
