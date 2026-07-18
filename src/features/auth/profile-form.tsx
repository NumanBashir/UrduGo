"use client";

import { useActionState } from "react";

import { Button, Feedback, Input } from "@/components/ui";

import { updateProfileAction } from "./actions";
import { initialProfileFormState } from "./types";

export function ProfileForm({
  displayName,
  ageConfirmed13Plus,
}: {
  displayName: string;
  ageConfirmed13Plus: boolean;
}) {
  const [state, action, pending] = useActionState(
    updateProfileAction,
    initialProfileFormState,
  );

  return (
    <form action={action} className="grid gap-5" noValidate>
      <Input
        name="displayName"
        label="Display name"
        autoComplete="name"
        defaultValue={displayName}
        maxLength={80}
        required
        error={state.fieldErrors?.displayName}
        hint="This is how UrduGo will greet you."
      />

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
                ? "Age eligibility is confirmed for this account."
                : "UrduGo personal v1 is intended for learners aged 13 and older."}
            </span>
          </span>
        </label>
        {state.fieldErrors?.ageConfirmed ? (
          <p className="text-label text-danger" role="alert">
            {state.fieldErrors.ageConfirmed}
          </p>
        ) : null}
      </div>

      <Button type="submit" loading={pending} className="w-full sm:w-fit">
        Save profile
      </Button>

      {state.status === "success" ? (
        <Feedback tone="success" title="Profile updated">
          <p>{state.message}</p>
        </Feedback>
      ) : state.status === "error" && state.message ? (
        <Feedback tone="danger" title="Profile not saved">
          <p>{state.message}</p>
        </Feedback>
      ) : null}
    </form>
  );
}
