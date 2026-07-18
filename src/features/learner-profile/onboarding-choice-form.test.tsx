import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { confidenceOptions } from "./onboarding-options";
import { OnboardingChoiceForm } from "./onboarding-choice-form";

afterEach(cleanup);

const action = vi.fn(async () => ({ status: "success" as const }));

describe("OnboardingChoiceForm", () => {
  it("presents the confidence options as one required radio group", () => {
    render(
      <OnboardingChoiceForm
        action={action}
        name="confidenceLevel"
        title="How familiar are you with Urdu?"
        description="Choose the closest answer."
        options={confidenceOptions}
      />,
    );

    expect(
      screen.getByRole("group", { name: "How familiar are you with Urdu?" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(screen.getAllByRole("radio")[0]).toBeRequired();
  });

  it("allows exactly one selected answer", async () => {
    const user = userEvent.setup();
    render(
      <OnboardingChoiceForm
        action={action}
        name="confidenceLevel"
        title="How familiar are you with Urdu?"
        description="Choose the closest answer."
        options={confidenceOptions}
      />,
    );

    const beginner = screen.getByRole("radio", {
      name: /I know a little Urdu/i,
    });
    const advanced = screen.getByRole("radio", {
      name: /comfortable using Urdu/i,
    });

    await user.click(beginner);
    expect(beginner).toBeChecked();

    await user.click(advanced);
    expect(advanced).toBeChecked();
    expect(beginner).not.toBeChecked();
  });
});
