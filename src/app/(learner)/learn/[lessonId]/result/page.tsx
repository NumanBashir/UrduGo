import { PracticeResult } from "@/features/lessons/practice-result";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Markhor } from "@/components/mascot/markhor";
import { Button, Card, Feedback, Icon } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { startLessonAction } from "@/features/lessons/actions";
import { ContentReport } from "@/features/lessons/content-report";
import { getAttemptSnapshot, getReview } from "@/features/lessons/data-access";

export default async function LessonResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ attempt?: string }>;
}) {
  const [{ lessonId }, query] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer(`/learn/${lessonId}/result`);
  if (!query.attempt) redirect(`/learn/${lessonId}`);

  const snapshot = await getAttemptSnapshot(query.attempt);
  if (snapshot.lesson.id !== lessonId || snapshot.status !== "failed") {
    redirect(`/learn/${lessonId}`);
  }

  if (snapshot.practiceMode)
    return <PracticeResult snapshot={snapshot} mode={snapshot.practiceMode} />;
  const review = ["boss", "checkpoint"].includes(snapshot.lesson.kind)
    ? await getReview(viewer.id, lessonId, query.attempt)
    : null;
  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <Card elevated className="grid gap-6 text-center">
        <Markhor state="encourage" size="lg" className="mx-auto" />
        <div>
          <p className="text-label text-danger tracking-[0.15em] uppercase">
            {snapshot.livesRemaining === 0
              ? "No lives remaining"
              : "More practice recommended"}
          </p>
          <h1 className="text-title mt-2">
            {snapshot.livesRemaining === 0
              ? "Give it another go"
              : "Review, then retry"}
          </h1>
          <p className="text-body-lg text-muted mt-2">
            {snapshot.livesRemaining === 0
              ? "Restart to try again with a fresh set of lives."
              : "You reached the end, but this assessment needs a higher score. Your result is saved and there is no penalty for trying again."}
          </p>
        </div>

        {review?.weak.length ? (
          <Feedback
            tone="info"
            title="Recommended review"
            className="text-left"
          >
            <p>Focus on {review.weak.join(", ")}.</p>
            {review.lessons.map((item) =>
              item.state === "locked" ? (
                <p key={item.id}>
                  {item.title} · Continue along the path to reach this lesson.
                </p>
              ) : (
                <Link
                  className="block py-3 underline"
                  key={item.id}
                  href={`/learn/${item.id}`}
                >
                  {item.title}
                </Link>
              ),
            )}
            {!review.lessons.length && <p>{snapshot.failureGuidance}</p>}
          </Feedback>
        ) : snapshot.failureGuidance ? (
          <Feedback
            tone="info"
            title="Recommended review"
            className="text-left"
          >
            <p>{snapshot.failureGuidance}</p>
          </Feedback>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <form action={startLessonAction}>
            <input type="hidden" name="lessonId" value={lessonId} />
            <Button type="submit" size="lg" className="w-full">
              <Icon name="replay" />
              {snapshot.livesRemaining === 0
                ? `Restart with ${snapshot.initialLives} lives`
                : `Retry ${snapshot.lesson.kind}`}
            </Button>
          </form>
          <Link
            href={`/home?lesson=${lessonId}`}
            scroll={false}
            className="rounded-control border-border-strong bg-surface hover:border-primary hover:bg-primary-soft text-body inline-flex min-h-14 items-center justify-center gap-2 border px-6 py-3.5 font-semibold"
          >
            Back to path
          </Link>
        </div>
      </Card>
      {snapshot.lastFeedback && (
        <div className="grid gap-3 text-left">
          <p>
            {snapshot.lastFeedback.correct
              ? "Final answer: correct."
              : "Final answer: not quite."}{" "}
            {snapshot.lastFeedback.feedback}
          </p>
          {!snapshot.lastFeedback.correct && (
            <p>Correct answer: {snapshot.lastFeedback.correctAnswer}</p>
          )}
          <ContentReport questionId={snapshot.lastFeedback.questionId} />
        </div>
      )}
    </div>
  );
}
