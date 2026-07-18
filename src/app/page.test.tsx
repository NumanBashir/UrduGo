import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("foundation home", () => {
  it("shows the UrduGo foundation routes", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Learn Urdu with clarity and confidence.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Start learning" }),
    ).toHaveAttribute("href", "/sign-in");
    expect(
      screen.getByRole("link", { name: "Explore components" }),
    ).toHaveAttribute("href", "/showcase");
  });
});
