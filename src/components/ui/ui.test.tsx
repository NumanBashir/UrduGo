import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Markhor } from "@/components/mascot/markhor";
import { UrduText } from "@/components/typography/urdu-text";

import { Button, Feedback, Input, Progress } from ".";

describe("UrduGo UI foundations", () => {
  it("exposes accessible states without depending on color", () => {
    render(
      <>
        <Button disabled>Continue</Button>
        <Input label="Answer" error="Try again" />
        <Progress label="Lesson progress" value={2} max={4} />
        <Feedback tone="success" title="Correct">
          You selected the matching letter.
        </Feedback>
      </>,
    );

    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
    expect(screen.getByRole("textbox", { name: "Answer" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Correct");
  });

  it("marks Urdu direction and mascot meaning explicitly", () => {
    render(
      <>
        <UrduText>آپ کیسے ہیں؟</UrduText>
        <Markhor state="celebrate" />
      </>,
    );

    expect(screen.getByText("آپ کیسے ہیں؟")).toHaveAttribute("dir", "rtl");
    expect(screen.getByText("آپ کیسے ہیں؟")).toHaveAttribute("lang", "ur");
    expect(
      screen.getByRole("img", { name: /celebrating/i }),
    ).toBeInTheDocument();
  });
});
