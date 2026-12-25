import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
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

describe("Device speech preview", () => {
  afterEach(() => vi.unstubAllGlobals());
  function start(languages: string[]) {
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", {
      getVoices: () => languages.map((lang) => ({ lang })),
      speak,
      cancel: vi.fn(),
    });
    vi.stubGlobal("SpeechSynthesisUtterance", class {});
    render(<AudioReplay text="کتاب" transcript="کتاب" />);
    fireEvent.click(screen.getByRole("button", { name: /device speech/i }));
    return speak;
  }
  it("offers the transcript when only unrelated voices are installed", () => {
    expect(start(["en-US"])).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Show transcript");
  });
  it("prefers Pakistani Urdu and reports playback errors", () => {
    const speech = start(["ur-IN", "ur-PK"]).mock.calls[0][0];
    expect(speech.voice.lang).toBe("ur-PK");
    act(() => speech.onerror());
    expect(screen.getByRole("status")).toHaveTextContent("unavailable");
  });
});
