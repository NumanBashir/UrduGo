"use client";

import { useActionState } from "react";

import { Button, Feedback } from "@/components/ui";

import { updateOnboardingPreferencesAction } from "./onboarding-actions";
import type { OnboardingData } from "./onboarding-data";
import {
  confidenceOptions,
  dailyGoalOptions,
  learningGoalOptions,
  startingPointLabel,
} from "./onboarding-options";
import { initialOnboardingActionState } from "./onboarding-types";

const selectClasses =
  "rounded-control border-border-strong bg-surface min-h-12 w-full border px-4 py-3";

export function OnboardingPreferencesForm({
  onboarding,
}: {
  onboarding: OnboardingData;
}) {
  const [state, action, pending] = useActionState(
    updateOnboardingPreferencesAction,
    initialOnboardingActionState,
  );
  const startingPoint =
    onboarding.startingPoint ??
    onboarding.recommendedStartingPoint ??
    "alphabet";

  return (
    <form action={action} className="grid gap-5" noValidate>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-label grid gap-2">
          Urdu confidence
          <select
            name="confidenceLevel"
            defaultValue={onboarding.confidenceLevel}
            className={selectClasses}
          >
            {confidenceOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.title}
              </option>
            ))}
          </select>
        </label>

        <label className="text-label grid gap-2">
          Main learning goal
          <select
            name="learningGoal"
            defaultValue={onboarding.learningGoal ?? "read"}
            className={selectClasses}
          >
            {learningGoalOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.title}
              </option>
            ))}
          </select>
        </label>

        <label className="text-label grid gap-2">
          Daily study target
          <select
            name="dailyGoalMinutes"
            defaultValue={String(onboarding.dailyGoalMinutes)}
            className={selectClasses}
          >
            {dailyGoalOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.title}
              </option>
            ))}
          </select>
        </label>

        <label className="text-label grid gap-2">
          Chosen starting point
          <select
            name="startingPoint"
            defaultValue={startingPoint}
            className={selectClasses}
          >
            <option value="alphabet">{startingPointLabel("alphabet")}</option>
            <option value="checkpoint">
              {startingPointLabel("checkpoint")}
            </option>
          </select>
        </label>
      </div>

      <p className="text-caption text-muted">
        Changing confidence or your main goal recalculates UrduGo’s transparent
        recommendation, but it never replaces your chosen starting point.
      </p>

      {state.fieldError ? (
        <p className="text-label text-danger" role="alert">
          {state.fieldError}
        </p>
      ) : state.status === "success" ? (
        <Feedback tone="success" title="Preferences updated">
          {state.message}
        </Feedback>
      ) : state.message ? (
        <Feedback tone="danger" title="Preferences not saved">
          {state.message}
        </Feedback>
      ) : null}

      <Button type="submit" loading={pending} className="w-full sm:w-fit">
        Save learning preferences
      </Button>
    </form>
  );
}
