"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import type { Exercise } from "./exercise-contract";
import { mediaUrl } from "./exercise-renderer";

export function AudioReplay({
  text,
  transcript,
  normalAudio,
  slowAudio,
}: {
  text: string;
  transcript: string;
  normalAudio?: Exercise["normalAudio"];
  slowAudio?: Exercise["slowAudio"];
}) {
  const normal = useRef<HTMLAudioElement>(null);
  const slow = useRef<HTMLAudioElement>(null);
  const [message, setMessage] = useState("");
  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
    },
    [],
  );
  async function play(kind: "normal" | "slow") {
    normal.current?.pause();
    slow.current?.pause();
    const player = kind === "normal" ? normal.current : slow.current;
    if (!player) return;
    player.currentTime = 0;
    player.playbackRate = 1;
    try {
      await player.play();
      setMessage(
        kind === "slow" ? "Playing slow recording" : "Playing normal recording",
      );
    } catch {
      setMessage("Audio could not play. Please try again.");
    }
  }
  return (
    <div className="bg-surface-subtle grid gap-3 rounded-xl p-4">
      {normalAudio ? (
        <>
          <audio
            ref={normal}
            src={mediaUrl(normalAudio)}
            preload="none"
            onError={() => setMessage("The normal recording is unavailable.")}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => void play("normal")}
            >
              Play audio
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={!slowAudio}
              onClick={() => void play("slow")}
            >
              Play slowly
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                normal.current?.pause();
                slow.current?.pause();
              }}
            >
              Pause audio
            </Button>
          </div>
          {!slowAudio && (
            <p className="text-caption">
              A reviewed slow recording is not available yet.
            </p>
          )}
        </>
      ) : (
        <>
          <p className="text-caption">
            Reviewed recording not available. Device speech is a preview and
            pronunciation may vary.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              if (!("speechSynthesis" in window)) {
                setMessage("Device speech is unavailable.");
                return;
              }
              window.speechSynthesis.cancel();
              const utterance = new SpeechSynthesisUtterance(text);
              utterance.lang = "ur-PK";
              window.speechSynthesis.speak(utterance);
            }}
          >
            Play device speech preview
          </Button>
        </>
      )}
      {slowAudio && (
        <audio
          ref={slow}
          src={mediaUrl(slowAudio)}
          preload="none"
          onError={() => setMessage("The slow recording is unavailable.")}
        />
      )}
      <details>
        <summary>Show transcript</summary>
        <p dir="auto">{transcript}</p>
      </details>
      <p role="status" className="text-caption">
        {message}
      </p>
    </div>
  );
}
