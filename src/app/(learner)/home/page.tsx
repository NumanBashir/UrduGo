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
  searchParams: Promise<{ notice?: string; track?: string }>;
}) {
  const viewer = await requireViewer("/home");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const params = await searchParams;
  const db = await createServerSupabaseClient();
  const { data: seconds, error } = await db.rpc("study_seconds_today");
  if (error) throw error;
  const dashboard = await getLearningDashboard(viewer.id, {
    track: params.track,
  });
  const currentTrack = dashboard.tracks.find(
    (track) => track.slug === dashboard.trackSlug,
  );
  const challenge = dashboard.sections
    .flatMap((section) => section.units.flatMap((unit) => unit.lessons))
    .find((lesson) => lesson.state === "challenge");

  return (
    <div className="grid gap-8">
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
      )}
      <section className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div className="grid gap-3">
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            {dashboard.trackTitle}
          </p>
          <h1 className="text-title tracking-tight">
            Welcome, {viewer.displayName}
          </h1>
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
        <Markhor state="welcome" size="md" className="mx-auto" />
      </section>

      <section
        aria-label="Learning summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card>
          <p className="text-caption text-muted">Total XP</p>
          <p className="text-heading mt-1">{dashboard.totalXp} XP</p>
        </Card>
        <Card>
          <p className="text-caption text-muted">Current streak</p>
          <p className="text-heading mt-1">
            {dashboard.currentStreak}{" "}
            {dashboard.currentStreak === 1 ? "day" : "days"}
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
          <p className="text-heading mt-1">{dashboard.dailyGoalMinutes} min</p>
        </Card>
      </section>

      <Card className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-label text-primary">Today</p>
            <h2 className="text-heading">Daily learning goal</h2>
          </div>
          <span className="rounded-pill bg-achievement/15 text-gold-700 px-3 py-1 text-sm font-bold">
            {dashboard.dailyGoalMinutes} minutes
          </span>
        </div>
        <Progress
          value={seconds}
          max={dashboard.dailyGoalMinutes * 60}
          label="Today’s learning goal"
        />
        <p className="text-caption text-muted">
          {studyTime(seconds)} of active learning today · Lessons and practice ·
          UTC
        </p>
      </Card>

      <section aria-labelledby="learning-path-heading" className="grid gap-4">
        <div>
          <p className="text-label text-primary">Your path</p>
          <h2 id="learning-path-heading" className="text-heading">
            Learn from letters to stories
          </h2>
        </div>
        <LearningPath sections={dashboard.sections} />
      </section>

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
