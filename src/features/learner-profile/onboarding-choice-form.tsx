"use client";

import { useActionState } from "react";

import { Button, Feedback, Icon } from "@/components/ui";

import type { ChoiceOption } from "./onboarding-options";
import {
  initialOnboardingActionState,
  type OnboardingActionState,
} from "./onboarding-types";

type ChoiceValue = string | number;

export function OnboardingChoiceForm({
  action,
  name,
  title,
  description,
  options,
  submitLabel = "Continue",
  defaultValue,
}: {
  action: (
    state: OnboardingActionState,
    formData: FormData,
  ) => Promise<OnboardingActionState>;
  name: string;
  title: string;
  description: string;
  options: ReadonlyArray<ChoiceOption<ChoiceValue>>;
  submitLabel?: string;
  defaultValue?: ChoiceValue;
}) {
  const [state, formAction, pending] = useActionState(
    action,
    initialOnboardingActionState,
  );
  const helpId = `${name}-help`;
  const errorId = `${name}-error`;

  return (
    <form action={formAction} className="grid gap-6">
      <fieldset
        aria-describedby={state.fieldError ? `${helpId} ${errorId}` : helpId}
        className="grid gap-5"
        disabled={pending}
      >
        <legend className="text-title tracking-tight">{title}</legend>
        <p id={helpId} className="text-body-lg text-muted -mt-3">
          {description}
        </p>

        <div className="grid gap-3">
          {options.map((option) => (
            <label key={option.value} className="group relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={String(option.value)}
                defaultChecked={defaultValue === option.value}
                required
                className="peer sr-only"
              />
              <span className="rounded-card border-border bg-surface ease-standard shadow-resting hover:border-primary hover:bg-primary-soft peer-checked:border-primary peer-checked:bg-primary-soft peer-checked:shadow-raised peer-focus-visible:ring-primary flex min-h-24 items-center gap-4 border-2 p-4 transition-[background-color,border-color,box-shadow,transform] duration-[var(--motion-duration-fast)] peer-checked:-translate-y-0.5 peer-focus-visible:ring-[3px] peer-focus-visible:ring-offset-2 sm:p-5">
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
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="text-body-lg font-bold">{option.title}</span>
                  <span className="text-body text-muted">
                    {option.description}
                  </span>
                </span>
                <span className="text-label text-primary invisible hidden shrink-0 group-has-[:checked]:visible sm:block">
                  Selected
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {state.fieldError ? (
        <p id={errorId} className="text-label text-danger" role="alert">
          {state.fieldError}
        </p>
      ) : state.message ? (
        <Feedback tone="danger" title="Answer not saved">
          {state.message}
        </Feedback>
      ) : null}

      <Button
        type="submit"
        size="lg"
        loading={pending}
        className="w-full sm:w-fit sm:min-w-44"
      >
        {submitLabel}
        <Icon name="chevron-right" />
      </Button>
    </form>
  );
}
