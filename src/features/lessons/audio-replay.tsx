"use client";

import { useState } from "react";

import { Button, Icon } from "@/components/ui";

export function AudioReplay({
  text,
  transcript,
}: {
  text: string;
  transcript: string;
}) {
  const [message, setMessage] = useState<string | null>(null);

  function speak(rate: number) {
    if (!("speechSynthesis" in window)) {
      setMessage("Speech playback is not available in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ur-PK";
    utterance.rate = rate;
    window.speechSynthesis.speak(utterance);
    setMessage(rate < 0.8 ? "Playing slowly" : "Playing at normal speed");
  }

  return (
    <div className="rounded-control border-border bg-surface-subtle grid gap-3 border p-4">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => speak(0.9)}
        >
          <Icon name="speaker" />
          Play audio
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => speak(0.6)}
        >
          Play slowly
        </Button>
      </div>
      <p className="text-caption text-muted">
        Transcript: <span className="text-foreground">{transcript}</span>
      </p>
      {message ? (
        <p className="text-caption text-muted" aria-live="polite">
          {message}
        </p>
      ) : null}
    </div>
  );
}
