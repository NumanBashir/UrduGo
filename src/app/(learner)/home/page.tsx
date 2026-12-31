import { getRewards } from "@/features/gamification/data";
import { DetectZone } from "@/features/gamification/preferences";
import { studyTime } from "@/features/lessons/practice";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Markhor } from "@/components/mascot/markhor";
import { Card, Feedback, Icon, Progress } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { getLearningDashboard } from "@/features/lessons/data-access";
import { LearningPath } from "@/features/lessons/learning-path";

export default async function LearnerHomePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; track?: string; lesson?: string }>;
}) {
  const viewer = await requireViewer("/home");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const params = await searchParams;
  const [rewards, dashboard] = await Promise.all([
    getRewards(),
    getLearningDashboard(viewer.id, {
      track: params.track,
      lesson: params.lesson,
    }),
  ]);
  const seconds =
    rewards?.seconds ??
    (await (await createServerSupabaseClient()).rpc("study_seconds_today"))
      .data;
  const minutes = rewards?.minutes ?? dashboard.dailyGoalMinutes;
  const streak = rewards?.current ?? dashboard.currentStreak;
  const currentTrack = dashboard.tracks.find(
    (track) => track.slug === dashboard.trackSlug,
  );
  const challenge = dashboard.sections
    .flatMap((section) => section.units.flatMap((unit) => unit.lessons))
    .find((lesson) => lesson.state === "challenge");

  return (
    <div className="grid grid-cols-1 gap-5 [overflow-wrap:anywhere]">
      {params.notice === "admin-required" ? (
        <Feedback tone="warning" title="Learner access only">
          <p>Your account does not have the database-admin role.</p>
        </Feedback>
      ) : params.notice === "onboarding-complete" ? (
        <Feedback tone="success" title="Your learning plan is ready">
          <p>Start with the highlighted lesson below.</p>
        </Feedback>
      ) : params.notice === "lesson-complete" ? (
        <Feedback tone="success" title="Progress saved">
          <p>
            {dashboard.currentLesson
              ? "Your XP and next lesson are ready."
              : "Your XP is saved."}
          </p>
        </Feedback>
      ) : null}

      {dashboard.tracks.length > 1 && (
        <details key={dashboard.trackSlug} className="text-primary">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            {dashboard.trackTitle} · Switch track
          </summary>
          <nav aria-label="Learning tracks" className="flex flex-wrap gap-3">
            {dashboard.tracks.map((track) => (
              <Link
                key={track.slug}
                href={`/home?track=${track.slug}`}
                aria-current={
                  track.slug === dashboard.trackSlug ? "page" : undefined
                }
                className="rounded-control border-border text-primary aria-[current=page]:bg-primary border px-4 py-3 font-semibold aria-[current=page]:text-white"
              >
                {track.title}
                {track.locked ? " · Locked" : track.started ? " · Started" : ""}
              </Link>
            ))}
          </nav>
        </details>
      )}
      <section className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid gap-3">
          {dashboard.tracks.length <= 1 && (
            <p className="text-label text-primary">{dashboard.trackTitle}</p>
          )}
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-title tracking-tight">
              Welcome, {viewer.displayName}
            </h1>
            <Markhor state="welcome" size="sm" className="shrink-0 md:hidden" />
          </div>
          <p className="text-body-lg text-muted max-w-2xl">
            {dashboard.currentLesson
              ? `Continue with ${dashboard.currentLesson.title}. You have ${dashboard.currentLesson.lives} lives for this attempt.`
              : currentTrack?.locked
                ? "Finish Urdu Foundations to open this track."
                : dashboard.completedLessons < dashboard.totalLessons
                  ? "You reached the end of the path. Skipped lessons are still available."
                  : dashboard.totalLessons
                    ? "You completed every published lesson in this track. Brilliant work."
                    : "No lessons are available in this track yet."}
          </p>
          {dashboard.currentLesson ? (
            <Link
              href={`/learn/${dashboard.currentLesson.id}`}
              className="rounded-control border-primary bg-primary hover:bg-primary-hover shadow-resting text-body inline-flex min-h-12 w-full items-center justify-center gap-2 border px-5 py-3 font-semibold text-white transition-colors sm:w-fit"
            >
              <Icon
                name={
                  dashboard.currentLesson.activeAttemptId ? "replay" : "book"
                }
              />
              {dashboard.currentLesson.activeAttemptId
                ? "Resume lesson"
                : "Start next lesson"}
            </Link>
          ) : null}
          {challenge && (
            <Link
              className="text-primary py-2 font-semibold underline"
              href={`/learn/${challenge.id}`}
            >
              Try ahead · {challenge.title}
            </Link>
          )}
        </div>
        <Markhor
          state="welcome"
          size="md"
          className="mx-auto hidden md:block"
        />
      </section>

      <section
        aria-labelledby="learning-path-heading"
        className="grid grid-cols-1 gap-4"
      >
        <div>
          <p className="text-label text-primary">Your path</p>
          <h2 id="learning-path-heading" className="text-heading">
            Learn from letters to stories
          </h2>
        </div>
        <LearningPath
          key={dashboard.trackSlug}
          sections={dashboard.sections}
          returnLesson={
            params.notice === "lesson-complete"
              ? (dashboard.currentLesson?.id ?? params.lesson)
              : params.lesson
          }
        />
      </section>

      <section
        aria-label="Learning summary"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <Card>
          <p className="text-caption text-muted">Total XP</p>
          <p className="text-heading mt-1">{dashboard.totalXp} XP</p>
        </Card>
        <Card>
          <p className="text-caption text-muted">Current streak</p>
          <p className="text-heading mt-1">
            {streak} {streak === 1 ? "day" : "days"}
          </p>
        </Card>
        <Card>
          <p className="text-caption text-muted">Path progress</p>
          <p className="text-heading mt-1">
            {dashboard.completedLessons}/{dashboard.totalLessons}
          </p>
        </Card>
        <Card>
          <p className="text-caption text-muted">Daily goal</p>
          <p className="text-heading mt-1">{minutes} min</p>
        </Card>
      </section>

      <Card className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-label text-primary">Today</p>
            <h2 className="text-heading">Daily learning goal</h2>
          </div>
          <span className="rounded-pill bg-achievement/15 text-gold-700 px-3 py-1 text-sm font-bold">
            {minutes} minutes
          </span>
        </div>
        {rewards && !rewards.zone && <DetectZone />}
        {seconds !== null ? (
          <>
            <Progress
              value={seconds}
              max={minutes * 60}
              label="Today’s learning goal"
            />
            <p className="text-caption text-muted">
              {studyTime(seconds)} of active learning today · Lessons and
              practice · {rewards?.zone ?? "UTC"}
            </p>
            {seconds >= minutes * 60 && (
              <strong className="text-primary">Daily goal reached!</strong>
            )}
          </>
        ) : (
          <p>Study time is temporarily unavailable.</p>
        )}
        {rewards && (
          <Link
            href="/progress"
            className="text-primary inline-flex min-h-11 items-center gap-2 font-semibold"
          >
            <Icon name="trophy" />
            View progress and achievements
            <Icon name="chevron-right" />
          </Link>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card id="practice">
          <Icon name="practice" className="text-primary mb-4" size={28} />
          <h2 className="text-heading">Practice</h2>
          <p className="text-body text-muted mt-2">
            <Link
              className="text-primary font-semibold underline"
              href="/practice"
            >
              Review mistakes, weak words and letters
            </Link>
          </p>
        </Card>
        <Card id="stories">
          <Icon name="stories" className="text-primary mb-4" size={28} />
          <h2 className="text-heading">Stories</h2>
          <p className="text-body text-muted mt-2">
            <Link
              className="text-primary font-semibold underline"
              href="/stories"
            >
              Reread stories and check your scores
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
