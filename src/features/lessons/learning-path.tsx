"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

import { UrduText } from "@/components/typography/urdu-text";
import { Card, Icon, Progress } from "@/components/ui";
import { cn } from "@/lib/cn";

import type { PathLesson, PathSection, PathUnit } from "./types";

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

function Lessons({ unit }: { unit: PathUnit }) {
  return (
    <div className="relative grid grid-cols-1 gap-3 before:absolute before:top-10 before:bottom-10 before:left-10 before:w-0.5 before:bg-[var(--border-subtle)] sm:before:left-11">
      {unit.lessons.map((lesson) => (
        <div key={lesson.id} className="relative z-10">
          <LessonNode lesson={lesson} />
        </div>
      ))}
    </div>
  );
}

function Expand({
  label,
  children,
}: {
  label: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid grid-cols-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="rounded-control text-primary hover:bg-primary-soft flex min-h-12 items-center justify-between gap-3 px-2 py-3 text-left font-semibold"
      >
        <span className="min-w-0">{label}</span>
        <Icon
          name="chevron-right"
          className={cn("shrink-0", open && "rotate-90")}
        />
      </button>
      {open && (
        <div className="border-border grid grid-cols-1 gap-2 border-l pl-3 sm:pl-5">
          {children}
        </div>
      )}
    </div>
  );
}

function UnitLabel({ unit, index }: { unit: PathUnit; index: number }) {
  return (
    <>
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
    </>
  );
}

export function LearningPath({ sections }: { sections: PathSection[] }) {
  const active = (unit: PathUnit) =>
    unit.lessons.some((l) => l.state === "active");
  const section = sections.find((s) => s.units.some(active));
  const unit = section?.units.find(active);
  if (!sections.length) return null;
  return (
    <div className="grid grid-cols-1 gap-3">
      {section && unit && (
        <Card elevated className="grid grid-cols-1 gap-4">
          <div>
            <p className="text-label text-primary">
              Section {sections.indexOf(section) + 1} · {section.title}
            </p>
            {section.urduTitle && (
              <UrduText className="text-muted block text-lg">
                {section.urduTitle}
              </UrduText>
            )}
            <h3
              id={`unit-${unit.id}`}
              tabIndex={-1}
              className="text-heading mt-2 scroll-mt-24"
            >
              <UnitLabel unit={unit} index={section.units.indexOf(unit)} />
            </h3>
          </div>
          <Progress
            value={section.completedLessons}
            max={section.totalLessons}
            label="Section progress"
          />
          <Lessons unit={unit} />
        </Card>
      )}
      <div className="rounded-card border-border bg-surface border p-2 sm:p-3">
        <Expand key={unit?.id ?? "overview"} label="Full learning path">
          {sections.map((s, i) => (
            <Expand
              key={s.id}
              label={
                <>
                  <span className="text-caption text-muted block">
                    Section {i + 1} · {s.completedLessons}/{s.totalLessons}{" "}
                    complete{s === section ? " · Current" : ""}
                  </span>
                  {s.title}
                  {s.urduTitle && (
                    <UrduText className="text-muted block text-lg">
                      {s.urduTitle}
                    </UrduText>
                  )}
                </>
              }
            >
              {s.description && (
                <p className="text-body text-muted">{s.description}</p>
              )}
              {s.units.map((u, j) =>
                u === unit ? (
                  <a
                    key={u.id}
                    href={`#unit-${u.id}`}
                    className="text-primary block min-h-12 px-2 py-3 font-semibold underline underline-offset-4"
                  >
                    Back to current unit · {j + 1}. {u.title}
                  </a>
                ) : (
                  <Expand key={u.id} label={<UnitLabel unit={u} index={j} />}>
                    <Lessons unit={u} />
                  </Expand>
                ),
              )}
            </Expand>
          ))}
        </Expand>
      </div>
    </div>
  );
}
