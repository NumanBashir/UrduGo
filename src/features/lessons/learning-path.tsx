"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";

import { UrduText } from "@/components/typography/urdu-text";
import { Icon } from "@/components/ui";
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
      id={`lesson-${lesson.id}`}
      onNavigate={() => {
        // Keep the origin with this history entry, including previously completed units.
        window.history.replaceState(
          { ...window.history.state, urduGoLesson: lesson.id },
          "",
        );
      }}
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

function subscribeToHistory(update: () => void) {
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
}
function historyLesson(): string | undefined {
  return window.history.state?.urduGoLesson;
}
function scrollToLesson(id: string) {
  const target = document.getElementById("lesson-" + id);
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "center", behavior: "instant" });
}

function Disclosure({
  label,
  open,
  toggle,
  children,
}: {
  label: ReactNode;
  open: boolean;
  toggle: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={toggle}
        className="rounded-control hover:bg-primary-soft flex min-h-12 w-full items-center justify-between gap-3 p-3 text-left sm:p-4"
      >
        <span className="min-w-0 flex-1">{label}</span>
        <Icon
          name="chevron-right"
          className={cn("text-primary shrink-0", open && "rotate-90")}
        />
      </button>
      {open && children}
    </>
  );
}

function PathLabel({
  number,
  title,
  urdu,
  done,
  total,
  current,
}: {
  number: string;
  title: string;
  urdu: string | null;
  done: number;
  total: number;
  current: boolean;
}) {
  return (
    <>
      <span className="text-caption text-muted flex flex-wrap items-center gap-x-2 gap-y-1">
        {number}
        {current && (
          <span className="bg-primary rounded-pill px-2 py-0.5 text-xs font-bold text-white">
            You’re here
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1">
          {done === total && total > 0 && (
            <Icon name="check" size={16} className="text-primary" />
          )}
          {done}/{total} complete
        </span>
      </span>
      <span className={cn("mt-1 block font-bold", current && "text-primary")}>
        {title}
      </span>
      {urdu && <UrduText className="text-muted block text-lg">{urdu}</UrduText>}
    </>
  );
}

function locate(
  sections: PathSection[],
  matches: (lesson: PathLesson) => boolean,
) {
  for (const [i, section] of sections.entries()) {
    for (const [j, unit] of section.units.entries()) {
      const lesson = unit.lessons.find(matches);
      if (lesson)
        return {
          section,
          unit,
          lesson,
          sectionNumber: i + 1,
          unitNumber: j + 1,
        };
    }
  }
}

export function LearningPath({
  sections,
  returnLesson,
}: {
  sections: PathSection[];
  returnLesson?: string;
}) {
  const previous = useSyncExternalStore(
    subscribeToHistory,
    historyLesson,
    () => undefined,
  );
  const target = previous ?? returnLesson;
  return (
    <Timeline key={target ?? "start"} sections={sections} target={target} />
  );
}

function Timeline({
  sections,
  target,
}: {
  sections: PathSection[];
  target?: string;
}) {
  const current = locate(sections, (l) => l.state === "active");
  const origin = target
    ? locate(sections, (l) => l.id === target && l.state !== "locked")
    : undefined;
  const [expanded, setExpanded] = useState(
    () =>
      new Set(
        [current, origin].flatMap((item) =>
          item ? [item.section.id, item.unit.id] : [],
        ),
      ),
  );
  const originId = origin?.lesson.id;
  useEffect(() => {
    if (!originId) return;
    const frame = requestAnimationFrame(() => scrollToLesson(originId));
    return () => cancelAnimationFrame(frame);
  }, [originId]);

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  if (!sections.length) return null;
  return (
    <div className="grid grid-cols-1 gap-3">
      {current && (
        <button
          type="button"
          className="text-primary bg-primary-soft rounded-control inline-flex min-h-12 flex-wrap items-center justify-between gap-2 px-4 py-2 text-left font-semibold"
          onClick={() => {
            setExpanded((prev) =>
              new Set(prev).add(current.section.id).add(current.unit.id),
            );
            requestAnimationFrame(() => scrollToLesson(current.lesson.id));
          }}
        >
          <span>Jump to current lesson</span>
          <span className="inline-flex items-center gap-1 text-sm">
            Section {current.sectionNumber} · Unit {current.unitNumber}
            <Icon name="chevron-right" size={16} />
          </span>
        </button>
      )}
      <ol className="grid grid-cols-1 gap-3">
        {sections.map((s, i) => {
          const active = s === current?.section;
          return (
            <li
              key={s.id}
              className={cn(
                "rounded-card bg-surface border",
                active
                  ? "border-primary ring-primary shadow-resting ring-1"
                  : "border-border",
              )}
            >
              <Disclosure
                open={expanded.has(s.id)}
                toggle={() => toggle(s.id)}
                label={
                  <>
                    <PathLabel
                      number={`Section ${i + 1}`}
                      title={s.title}
                      urdu={s.urduTitle}
                      done={s.completedLessons}
                      total={s.totalLessons}
                      current={active}
                    />
                    <span
                      aria-hidden="true"
                      className="bg-surface-subtle mt-2 block h-1.5 overflow-hidden rounded-full"
                    >
                      <span
                        className="bg-primary block h-full rounded-full"
                        style={{
                          width: `${(100 * s.completedLessons) / Math.max(1, s.totalLessons)}%`,
                        }}
                      />
                    </span>
                  </>
                }
              >
                {s.description && (
                  <p className="text-muted text-caption px-4 pb-3">
                    {s.description}
                  </p>
                )}
                <ol className="border-border divide-border grid grid-cols-1 divide-y border-t">
                  {s.units.map((unit, j) => (
                    <li key={unit.id}>
                      <Disclosure
                        open={expanded.has(unit.id)}
                        toggle={() => toggle(unit.id)}
                        label={
                          <PathLabel
                            number={`Unit ${j + 1}`}
                            title={unit.title}
                            urdu={unit.urduTitle}
                            done={
                              unit.lessons.filter(
                                (l) => l.state === "completed",
                              ).length
                            }
                            total={unit.lessons.length}
                            current={unit === current?.unit}
                          />
                        }
                      >
                        <div className="px-3 pb-4 sm:px-4">
                          <Lessons unit={unit} />
                        </div>
                      </Disclosure>
                    </li>
                  ))}
                </ol>
              </Disclosure>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
