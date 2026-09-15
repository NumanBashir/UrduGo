import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AudioReplay } from "./audio-replay";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe("Reviewed audio", () => {
  it("uses separate normal and slow recordings without rate changes", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    const { container } = render(
      <AudioReplay
        text="کتاب"
        transcript="کتاب"
        normalAudio={{ bucket: "public-media", path: "normal.mp3" }}
        slowAudio={{ bucket: "public-media", path: "slow.mp3" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Play slowly" }));
    expect(
      await screen.findByText("Playing slow recording"),
    ).toBeInTheDocument();
    const players = container.querySelectorAll("audio");
    expect(players[0].src).toContain("normal.mp3");
    expect(players[1].src).toContain("slow.mp3");
    expect(players[1].playbackRate).toBe(1);
    fireEvent.error(players[1]);
    expect(screen.getByRole("status")).toHaveTextContent("unavailable");
  });
  it("does not fabricate a slow recording", () => {
    render(
      <AudioReplay
        text="کتاب"
        transcript="کتاب"
        normalAudio={{ bucket: "public-media", path: "normal.mp3" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Play slowly" })).toBeDisabled();
    expect(screen.getByText("Show transcript")).toBeInTheDocument();
  });
});
