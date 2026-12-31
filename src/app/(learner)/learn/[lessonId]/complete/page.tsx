import { getRewards } from "@/features/gamification/data";
import { Celebration } from "@/features/gamification/collection";
import { PracticeResult } from "@/features/lessons/practice-result";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Markhor } from "@/components/mascot/markhor";
import { Button, Card, Icon } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { startLessonAction } from "@/features/lessons/actions";
import { ContentReport } from "@/features/lessons/content-report";
import {
  getAttemptSnapshot,
  getLearningDashboard,
} from "@/features/lessons/data-access";

function formatElapsed(seconds: number | null) {
  if (seconds === null) return "Under a minute";
  if (seconds < 60) return `${seconds} sec`;
  return `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;
}

export default async function LessonCompletePage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ attempt?: string }>;
}) {
  const [{ lessonId }, query] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer(`/learn/${lessonId}/complete`);
  if (!query.attempt) redirect(`/learn/${lessonId}`);

  const [snapshot, dashboard, rewards] = await Promise.all([
    getAttemptSnapshot(query.attempt),
    getLearningDashboard(viewer.id, { lesson: lessonId }),
    getRewards(),
  ]);

  if (snapshot.lesson.id !== lessonId || snapshot.status !== "completed") {
    redirect(`/learn/${lessonId}`);
  }

  if (snapshot.practiceMode)
    return (
      <div className="mx-auto grid max-w-xl gap-4">
        <Celebration rewards={rewards} attempt={snapshot.attemptId} />
        <PracticeResult snapshot={snapshot} mode={snapshot.practiceMode} />
      </div>
    );
  const nextLesson =
    dashboard.currentLesson?.id === lessonId ? null : dashboard.currentLesson;

  const nextSection = dashboard.sections.find((section) =>
    section.units.some((unit) =>
      unit.lessons.some((item) => item.id === nextLesson?.id),
    ),
  );
  return (
    <div className="mx-auto grid max-w-3xl gap-6 text-center">
      <Card elevated className="grid gap-6">
        <Markhor state="celebrate" size="lg" className="mx-auto" />
        <div>
          <p className="text-label text-primary tracking-[0.15em] uppercase">
            Lesson complete
          </p>
          <h1 className="text-title mt-2">{snapshot.lesson.title}</h1>
          <p className="text-body-lg text-muted mt-2">
            Every question was answered correctly before the lesson ended.
          </p>
        </div>

        <Celebration rewards={rewards} attempt={snapshot.attemptId} />
        <dl className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">XP earned</dt>
            <dd className="text-heading mt-1">{snapshot.xpEarned}</dd>
          </div>
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">Accuracy</dt>
            <dd className="text-heading mt-1">{snapshot.accuracy ?? 0}%</dd>
          </div>
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">Lives lost</dt>
            <dd className="text-heading mt-1">{snapshot.livesLost}</dd>
          </div>
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">Time</dt>
            <dd className="text-body mt-1 font-bold">
              {formatElapsed(snapshot.elapsedSeconds)}
            </dd>
          </div>
        </dl>

        {snapshot.lesson.kind === "boss" ? (
          <p className="rounded-control border-achievement bg-gold-50 text-gold-700 border p-4 font-bold">
            {nextSection
              ? `Boss cleared — ${nextSection.title} is now unlocked.`
              : "Boss cleared. You've reached the end of this track."}
          </p>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          {nextLesson ? (
            <Link
              href={`/learn/${nextLesson.id}`}
              className="rounded-control border-primary bg-primary hover:bg-primary-hover text-body inline-flex min-h-14 items-center justify-center gap-2 border px-6 py-3.5 font-semibold text-white"
            >
              Next: {nextLesson.title}
              <Icon name="chevron-right" />
            </Link>
          ) : null}
          <Link
            scroll={false}
            href={`/home?notice=lesson-complete&lesson=${lessonId}`}
            className="rounded-control border-primary bg-primary hover:bg-primary-hover text-body inline-flex min-h-14 items-center justify-center gap-2 border px-6 py-3.5 font-semibold text-white"
          >
            Return to path
            <Icon name="home" />
          </Link>
          <form
            className={nextLesson ? "sm:col-span-2" : undefined}
            action={startLessonAction}
          >
            <input type="hidden" name="lessonId" value={lessonId} />
            <Button
              type="submit"
              size="lg"
              variant="secondary"
              className="w-full"
            >
              <Icon name="replay" />
              Replay lesson
            </Button>
          </form>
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
