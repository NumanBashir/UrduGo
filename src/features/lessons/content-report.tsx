"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui";
import { reportContentAction } from "./actions";

export function ContentReport({ questionId }: { questionId: string }) {
  const [message, action, pending] = useActionState(reportContentAction, "");
  return (
    <details className="border-border rounded-xl border p-4">
      <summary className="cursor-pointer">
        Report a problem with this question
      </summary>
      <form action={action} className="mt-4 grid gap-3">
        <input type="hidden" name="questionId" value={questionId} />
        <label className="grid gap-2">
          Problem type
          <select
            name="reason"
            className="border-border min-h-12 rounded-lg border p-2"
          >
            <option value="answer">Answer</option>
            <option value="translation">Translation</option>
            <option value="audio">Audio</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="grid gap-2">
          What seems wrong?
          <textarea
            name="details"
            required
            maxLength={1000}
            rows={3}
            className="border-border rounded-lg border p-3"
          />
        </label>
        <p className="text-caption">
          Please do not include private information.
        </p>
        <Button type="submit" disabled={pending || message.startsWith("Thank")}>
          {pending ? "Sending…" : "Send report"}
        </Button>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
