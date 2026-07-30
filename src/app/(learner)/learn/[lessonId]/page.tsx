import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { UrduText } from "@/components/typography/urdu-text";
import { Button, Card, Icon } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { startLessonAction } from "@/features/lessons/actions";
import { getLessonIntro } from "@/features/lessons/data-access";
import { AudioReplay } from "@/features/lessons/audio-replay";

const kindEyebrow = {
  standard: "Path lesson",
  story: "Beginner story",
  checkpoint: "Skill checkpoint",
  boss: "Section boss",
} as const;

export default async function LessonIntroPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const viewer = await requireViewer(`/learn/${lessonId}`);
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");

  const lesson = await getLessonIntro(lessonId, viewer.id);
  if (!lesson) notFound();

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Link
        href="/home"
        className="text-label text-primary inline-flex min-h-11 w-fit items-center gap-2"
      >
        <Icon name="arrow-left" />
        Back to path
      </Link>

      <Card elevated className="grid gap-6">
        <div className="grid gap-3">
          <p className="text-label text-primary tracking-[0.15em] uppercase">
            {kindEyebrow[lesson.kind]}
          </p>
          <h1 className="text-title">{lesson.title}</h1>
          {lesson.urduTitle ? (
            <UrduText className="text-muted block text-3xl">
              {lesson.urduTitle}
            </UrduText>
          ) : null}
          <p className="text-body-lg text-muted">{lesson.description}</p>
        </div>

        {lesson.storySegments.length > 0 ? (
          <section
            aria-labelledby="story-preview-heading"
            className="rounded-card border-border bg-surface-subtle grid gap-4 border p-5"
          >
            <h2 id="story-preview-heading" className="text-heading">
              Story preview
            </h2>
            {lesson.storySegments.map((segment) => (
              <div key={segment.id} className="grid gap-1">
                <UrduText className="text-2xl font-bold">
                  {segment.urduText}
                </UrduText>
                {segment.romanUrdu ? (
                  <p className="text-caption text-muted">{segment.romanUrdu}</p>
                ) : null}
                {segment.englishText ? (
                  <p className="text-body">{segment.englishText}</p>
                ) : null}
              </div>
            ))}
            <AudioReplay
              text={lesson.storySegments
                .map((segment) => segment.urduText)
                .join(" ")}
              transcript={lesson.storySegments
                .map((segment) => segment.urduText)
                .join(" ")}
            />
          </section>
        ) : null}

        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">Goal</dt>
            <dd className="text-body mt-1 font-semibold">{lesson.objective}</dd>
          </div>
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">Reward</dt>
            <dd className="text-body mt-1 font-semibold">
              {lesson.xpReward} XP
            </dd>
          </div>
          <div className="rounded-control bg-primary-soft p-4">
            <dt className="text-caption text-muted">Time & skill</dt>
            <dd className="text-body mt-1 font-semibold">
              {lesson.estimatedMinutes} min · {lesson.primarySkill}
            </dd>
          </div>
        </dl>

        {lesson.kind === "boss" ? (
          <p className="rounded-control border-warning/30 bg-warning-soft text-warning border p-4 font-semibold">
            The boss uses three lives and hides Roman Urdu hints. Complete it to
            unlock the next section.
          </p>
        ) : (
          <p className="text-body text-muted">
            You have three lives. A missed question returns later so you can
            finish by answering every item correctly.
          </p>
        )}

        {lesson.activeAttemptId ? (
          <Link
            href={`/learn/${lesson.id}/session?attempt=${lesson.activeAttemptId}`}
            className="rounded-control border-primary bg-primary hover:bg-primary-hover text-body inline-flex min-h-14 w-full items-center justify-center gap-2 border px-6 py-3.5 font-semibold text-white"
          >
            <Icon name="replay" />
            Resume lesson
          </Link>
        ) : (
          <form action={startLessonAction}>
            <input type="hidden" name="lessonId" value={lesson.id} />
            <Button type="submit" size="lg" className="w-full">
              <Icon name={lesson.kind === "boss" ? "trophy" : "book"} />
              {lesson.state === "completed" ? "Replay lesson" : "Start lesson"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
