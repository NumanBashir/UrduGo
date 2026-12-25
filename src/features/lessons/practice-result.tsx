import Link from "next/link";
import { Card } from "@/components/ui";
import type { AttemptSnapshot } from "./types";
import { practiceNames } from "./practice";
import { ContentReport } from "./content-report";

export function PracticeResult({
  snapshot,
  mode,
}: {
  snapshot: AttemptSnapshot;
  mode: keyof typeof practiceNames;
}) {
  const completed = snapshot.status === "completed";
  return (
    <Card className="mx-auto grid max-w-xl gap-5">
      <p className="text-label text-primary">{practiceNames[mode]}</p>
      <h1 className="text-title">
        {completed ? "Practice complete" : "Out of lives"}
      </h1>
      <p className="text-heading">
        {snapshot.correctAnswers}/{snapshot.totalAnswers} correct ·{" "}
        {snapshot.xpEarned} XP
      </p>
      {snapshot.lastFeedback && (
        <div className="grid gap-2">
          <p>{snapshot.lastFeedback.feedback}</p>
          {!snapshot.lastFeedback.correct && (
            <p>
              Correct answer <bdi>{snapshot.lastFeedback.correctAnswer}</bdi>
            </p>
          )}
          <ContentReport questionId={snapshot.lastFeedback.questionId} />
        </div>
      )}
      <p className="text-muted">
        Your answers count toward mastery and study time. Your path is
        unchanged.
      </p>
      <Link
        className="rounded-control bg-primary p-4 text-center font-semibold text-white"
        href="/practice"
      >
        Back to practice
      </Link>
      <Link
        className="text-primary py-2 text-center font-semibold underline"
        href="/home"
      >
        Return to path
      </Link>
    </Card>
  );
}
