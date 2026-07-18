import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { ConfidenceQuestion } from "./confidence-question";

afterEach(cleanup);

describe("ConfidenceQuestion", () => {
  it("presents every confidence level as one accessible question", () => {
    render(<ConfidenceQuestion />);

    expect(
      screen.getByRole("group", { name: "How familiar are you with Urdu?" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(
      screen.getByRole("radio", { name: /completely new to Urdu/i }),
    ).not.toBeChecked();
  });

  it("lets the learner choose exactly one answer", async () => {
    const user = userEvent.setup();
    render(<ConfidenceQuestion />);

    const beginner = screen.getByRole("radio", {
      name: /I know a little Urdu/i,
    });
    const intermediate = screen.getByRole("radio", {
      name: /simple conversations/i,
    });

    await user.click(beginner);
    expect(beginner).toBeChecked();
    expect(intermediate).not.toBeChecked();

    await user.click(intermediate);
    expect(intermediate).toBeChecked();
    expect(beginner).not.toBeChecked();
  });
});
