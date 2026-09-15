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
  searchParams: Promise<{ notice?: string }>;
}) {
  const viewer = await requireViewer("/home");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const [dashboard, params] = await Promise.all([
    getLearningDashboard(viewer.id),
    searchParams,
  ]);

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
          <p>Your XP and next lesson are ready.</p>
        </Feedback>
      ) : null}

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
              ? `Continue with ${dashboard.currentLesson.title}. Small lessons, clear feedback, and a three-life challenge await.`
              : "You completed every published UrduGo lesson. Brilliant work."}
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
          value={0}
          max={dashboard.dailyGoalMinutes}
          label="Today’s learning goal"
        />
        <p className="text-caption text-muted">
          Time tracking joins this placeholder in a later analytics phase.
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
            Replay any completed path lesson. Personalized mistake review
            arrives in Phase 10.
          </p>
        </Card>
        <Card id="stories">
          <Icon name="stories" className="text-primary mb-4" size={28} />
          <h2 className="text-heading">Stories</h2>
          <p className="text-body text-muted mt-2">
            Your first story, “A Mango at Home,” is already on the Alphabet
            path.
          </p>
        </Card>
      </div>
    </div>
  );
}
