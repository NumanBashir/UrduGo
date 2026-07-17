import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { PreferencesProvider, usePreferences } from "./preferences-provider";

function PreferenceHarness() {
  const { urduTextSize, setUrduTextSize } = usePreferences();

  return (
    <button type="button" onClick={() => setUrduTextSize("large")}>
      Urdu size: {urduTextSize}
    </button>
  );
}

describe("PreferencesProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.urduSize;
  });

  it("persists and applies the Urdu text-size preference", async () => {
    const user = userEvent.setup();

    render(
      <PreferencesProvider>
        <PreferenceHarness />
      </PreferencesProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Urdu size/i }));

    await waitFor(() => {
      expect(document.documentElement.dataset.urduSize).toBe("large");
    });
    expect(window.localStorage.getItem("urdugo:urdu-text-size")).toBe("large");
  });
});
