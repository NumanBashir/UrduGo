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
  challenge: "Try ahead",
  skipped: "Skipped · available to study",
};

function LessonNode({ lesson }: { lesson: PathLesson }) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-14 shrink-0 items-center justify-center rounded-full border-2",
          (lesson.state === "skipped" || lesson.state === "challenge") &&
            "border-primary bg-primary-soft text-primary",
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
      prefetch={lesson.state === "active" ? undefined : false}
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
  const current = sections
    .flatMap((section, index) =>
      section.units.map((unit, position) => ({
        unit,
        sectionNumber: index + 1,
        unitNumber: position + 1,
      })),
    )
    .find(({ unit }) =>
      unit.lessons.some((lesson) => lesson.state === "active"),
    );
  return (
    <div className="grid grid-cols-1 gap-8">
      {current && (
        <a
          href={`#unit-${current.unit.id}`}
          className="text-primary text-label flex min-h-11 items-center gap-2 underline underline-offset-4"
        >
          Jump to section {current.sectionNumber}, unit {current.unitNumber} ·{" "}
          {current.unit.title}
        </a>
      )}
      {sections.map((section, sectionIndex) => (
        <Card
          key={section.id}
          elevated={current?.sectionNumber === sectionIndex + 1}
          className="grid grid-cols-1 gap-5 [contain-intrinsic-height:auto_1100px] [content-visibility:auto]"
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

          {section.units.map((unit, index) => (
            <section key={unit.id} aria-labelledby={`unit-${unit.id}`}>
              <h3
                id={`unit-${unit.id}`}
                tabIndex={-1}
                className="text-label mb-3 scroll-mt-24"
              >
                <span className="text-caption text-muted block">
                  Unit {index + 1} ·{" "}
                  {unit.lessons.filter((l) => l.state === "completed").length}/
                  {unit.lessons.length} complete
                </span>
                {unit.title}
                {unit.urduTitle && (
                  <UrduText className="text-muted block text-lg">
                    {unit.urduTitle}
                  </UrduText>
                )}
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
