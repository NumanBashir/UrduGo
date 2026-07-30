import Link from "next/link";

import { UrduText } from "@/components/typography/urdu-text";
import { Card, Icon, Progress } from "@/components/ui";
import { cn } from "@/lib/cn";

import type { PathLesson, PathSection } from "./types";

const kindLabels: Record<PathLesson["kind"], string> = {
  standard: "Lesson",
  story: "Story",
  checkpoint: "Checkpoint",
  boss: "Boss",
};

const stateLabels: Record<PathLesson["state"], string> = {
  completed: "Completed",
  active: "Up next",
  locked: "Locked",
};

function LessonNode({ lesson }: { lesson: PathLesson }) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-14 shrink-0 items-center justify-center rounded-full border-2",
          lesson.state === "completed" &&
            "border-primary bg-primary text-white",
          lesson.state === "active" &&
            "border-achievement bg-gold-50 text-gold-700 shadow-raised",
          lesson.state === "locked" &&
            "border-border-strong bg-surface-subtle text-muted",
        )}
      >
        <Icon
          name={
            lesson.state === "completed"
              ? "check"
              : lesson.state === "locked"
                ? "lock"
                : lesson.kind === "boss"
                  ? "trophy"
                  : lesson.kind === "story"
                    ? "stories"
                    : "book"
          }
          size={24}
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-caption text-muted block">
          {kindLabels[lesson.kind]} · {stateLabels[lesson.state]}
          {lesson.activeAttemptId ? " · In progress" : ""}
        </span>
        <span className="text-body block font-bold">{lesson.title}</span>
        {lesson.urduTitle ? (
          <UrduText className="text-muted mt-0.5 block text-lg">
            {lesson.urduTitle}
          </UrduText>
        ) : null}
      </span>
      {lesson.state !== "locked" ? (
        <Icon name="chevron-right" className="shrink-0" />
      ) : null}
    </>
  );

  if (lesson.state === "locked") {
    return (
      <div
        className="rounded-control border-border bg-surface-subtle text-muted flex min-h-20 items-center gap-4 border p-3 sm:p-4"
        aria-label={`${lesson.title}, locked`}
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/learn/${lesson.id}`}
      aria-current={lesson.state === "active" ? "step" : undefined}
      className={cn(
        "rounded-control flex min-h-20 items-center gap-4 border p-3 transition-[border-color,background-color,transform] duration-[var(--motion-duration-fast)] hover:-translate-y-0.5 sm:p-4",
        lesson.state === "active"
          ? "border-achievement bg-gold-50"
          : "border-border bg-surface hover:border-primary",
      )}
    >
      {content}
    </Link>
  );
}

export function LearningPath({ sections }: { sections: PathSection[] }) {
  return (
    <div className="grid gap-8">
      {sections.map((section, sectionIndex) => (
        <Card
          key={section.id}
          elevated={sectionIndex === 0}
          className="grid gap-5"
        >
          <div className="grid gap-2">
            <p className="text-label text-primary">
              Section {sectionIndex + 1}
            </p>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-heading">{section.title}</h2>
                {section.urduTitle ? (
                  <UrduText className="text-muted mt-1 block text-xl">
                    {section.urduTitle}
                  </UrduText>
                ) : null}
              </div>
              <span className="rounded-pill bg-primary-soft text-primary px-3 py-1 text-sm font-bold">
                {section.completedLessons}/{section.totalLessons} complete
              </span>
            </div>
            {section.description ? (
              <p className="text-body text-muted max-w-2xl">
                {section.description}
              </p>
            ) : null}
            <Progress
              value={section.completedLessons}
              max={section.totalLessons}
              label={`${section.title} progress`}
            />
          </div>

          {section.units.map((unit) => (
            <section key={unit.id} aria-labelledby={`unit-${unit.id}`}>
              <h3 id={`unit-${unit.id}`} className="text-label text-muted mb-3">
                {unit.title}
              </h3>
              <div className="relative grid gap-3 before:absolute before:top-10 before:bottom-10 before:left-10 before:-z-0 before:w-0.5 before:bg-[var(--border-subtle)] sm:before:left-11">
                {unit.lessons.map((lesson) => (
                  <div key={lesson.id} className="relative z-10">
                    <LessonNode lesson={lesson} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </Card>
      ))}
    </div>
  );
}
