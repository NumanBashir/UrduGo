"use client";

import { useActionState } from "react";

import { Button, Card, Feedback, Icon } from "@/components/ui";

import { completeOnboardingAction } from "./onboarding-actions";
import type { OnboardingData } from "./onboarding-data";
import {
  learningGoalLabel,
  startingPointLabel,
  type StartingPoint,
} from "./onboarding-options";
import type { StartingPointRecommendation } from "./recommendation";
import { initialOnboardingActionState } from "./onboarding-types";

const startingPointDescriptions: Record<StartingPoint, string> = {
  alphabet:
    "Build a complete foundation in Urdu letters, sounds, and connected forms.",
  checkpoint:
    "Take a short assessment to find the closest comfortable place in the path.",
};

export function RecommendationForm({
  onboarding,
  recommendation,
  ageConfirmed13Plus,
}: {
  onboarding: OnboardingData;
  recommendation: StartingPointRecommendation;
  ageConfirmed13Plus: boolean;
}) {
  const [state, action, pending] = useActionState(
    completeOnboardingAction,
    initialOnboardingActionState,
  );
  const initialChoice =
    onboarding.startingPoint ?? recommendation.startingPoint;

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="text-label text-primary tracking-[0.18em] uppercase">
          Your starting plan
        </p>
        <h1 className="text-title tracking-tight">
          We recommend {startingPointLabel(recommendation.startingPoint)}
        </h1>
        <p className="text-body-lg text-muted">{recommendation.explanation}</p>
      </div>

      <Card className="grid gap-3">
        <h2 className="text-heading">How the rule works</h2>
        <ul className="text-body text-muted grid list-disc gap-2 pl-5">
          <li>New and beginner learners are guided to the alphabet.</li>
          <li>
            Intermediate learners focused on reading also receive the alphabet
            recommendation.
          </li>
          <li>
            Other intermediate and advanced learners receive a checkpoint.
          </li>
        </ul>
        <p className="text-caption text-muted">
          Your main goal: {learningGoalLabel(onboarding.learningGoal!)} · Daily
          target: {onboarding.dailyGoalMinutes} minutes
        </p>
      </Card>

      <form action={action} className="grid gap-6">
        <fieldset className="grid gap-3" disabled={pending}>
          <legend className="text-heading mb-1">
            Where would you like to begin?
          </legend>
          <p className="text-body text-muted mb-2">
            The recommendation is guidance. Your choice is final.
          </p>
          {(["alphabet", "checkpoint"] as const).map((startingPoint) => (
            <label
              key={startingPoint}
              className="group relative cursor-pointer"
            >
              <input
                type="radio"
                name="startingPoint"
                value={startingPoint}
                defaultChecked={initialChoice === startingPoint}
                required
                className="peer sr-only"
              />
              <span className="rounded-card border-border bg-surface hover:border-primary peer-checked:border-primary peer-checked:bg-primary-soft peer-focus-visible:ring-primary shadow-resting flex min-h-24 items-center gap-4 border-2 p-4 transition peer-focus-visible:ring-[3px] peer-focus-visible:ring-offset-2 sm:p-5">
                <span
                  aria-hidden="true"
                  className="border-border-strong bg-surface group-has-[:checked]:border-primary group-has-[:checked]:bg-primary flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-white"
                >
                  <Icon
                    name="check"
                    size={16}
                    className="opacity-0 group-has-[:checked]:opacity-100"
                  />
                </span>
                <span className="grid flex-1 gap-1">
                  <span className="flex flex-wrap items-center gap-2 font-bold">
                    {startingPointLabel(startingPoint)}
                    {recommendation.startingPoint === startingPoint ? (
                      <span className="rounded-pill bg-primary px-2.5 py-1 text-xs text-white">
                        Recommended
                      </span>
                    ) : null}
                  </span>
                  <span className="text-body text-muted">
                    {startingPointDescriptions[startingPoint]}
                  </span>
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="grid gap-2">
          {ageConfirmed13Plus ? (
            <input type="hidden" name="ageConfirmed" value="true" />
          ) : null}
          <label className="rounded-control border-border bg-surface-subtle flex min-h-14 cursor-pointer items-start gap-3 border p-4">
            <input
              type="checkbox"
              name={ageConfirmed13Plus ? undefined : "ageConfirmed"}
              value="true"
              defaultChecked={ageConfirmed13Plus}
              disabled={ageConfirmed13Plus}
              required={!ageConfirmed13Plus}
              className="accent-primary mt-1 size-5 shrink-0"
            />
            <span>
              <span className="font-semibold">I am at least 13 years old</span>
              <span className="text-caption text-muted mt-1 block">
                {ageConfirmed13Plus
                  ? "Age eligibility is already confirmed for this account."
                  : "UrduGo personal v1 is intended for learners aged 13 and older."}
              </span>
            </span>
          </label>
        </div>

        {state.fieldError ? (
          <p className="text-label text-danger" role="alert">
            {state.fieldError}
          </p>
        ) : state.message ? (
          <Feedback tone="danger" title="Onboarding not completed">
            {state.message}
          </Feedback>
        ) : null}

        <Button
          type="submit"
          size="lg"
          loading={pending}
          className="w-full sm:w-fit"
        >
          Finish onboarding
          <Icon name="chevron-right" />
        </Button>
      </form>
    </div>
  );
}
