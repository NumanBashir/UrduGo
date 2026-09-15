import "server-only";

import { exerciseSchema } from "./exercise-contract";
import { cache } from "react";
import { z } from "zod";

import { createServerSupabaseClient } from "@/lib/supabase/server";

import type {
  AttemptSnapshot,
  LearningDashboard,
  LessonIntro,
  PathLesson,
} from "./types";

const lessonKindSchema = z.enum(["standard", "story", "checkpoint", "boss"]);
const attemptStatusSchema = z.enum([
  "in_progress",
  "completed",
  "failed",
  "abandoned",
]);

const attemptSnapshotSchema = z.object({
  attemptId: z.uuid(),
  status: attemptStatusSchema,
  livesRemaining: z.number().int().nonnegative(),
  initialLives: z.number().int().positive(),
  livesLost: z.number().int().nonnegative(),
  totalAnswers: z.number().int().nonnegative(),
  correctAnswers: z.number().int().nonnegative(),
  accuracy: z.number().int().min(0).max(100).nullable(),
  elapsedSeconds: z.number().int().nonnegative().nullable(),
  xpEarned: z.number().int().nonnegative(),
  lesson: z.object({
    id: z.uuid(),
    title: z.string(),
    urduTitle: z.string().nullable(),
    kind: lessonKindSchema,
    objective: z.string().nullable(),
    romanSupportAllowed: z.boolean(),
  }),
  progress: z.object({
    answeredCount: z.number().int().nonnegative(),
    queueTotal: z.number().int().nonnegative(),
    originalQuestionCount: z.number().int().positive(),
  }),
  currentQuestion: exerciseSchema.nullable(),
  lastFeedback: z
    .object({
      questionId: z.uuid(),
      correct: z.boolean(),
      selectedAnswer: z.string().nullable(),
      correctAnswer: z.string().nullable(),
      feedback: z.string(),
    })
    .nullable(),
  failureGuidance: z.string().nullable(),
});

function humanizeSkill(value: string | undefined) {
  if (!value) return "Urdu foundations";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export const getLearningDashboard = cache(
  async (userId: string): Promise<LearningDashboard> => {
    const supabase = await createServerSupabaseClient();
    const [
      trackResult,
      sectionsResult,
      unitsResult,
      lessonsResult,
      progressResult,
      attemptsResult,
      statsResult,
      preferencesResult,
    ] = await Promise.all([
      supabase
        .from("tracks")
        .select("id, title")
        .eq("slug", "urdu-foundations")
        .eq("status", "published")
        .single(),
      supabase
        .from("sections")
        .select("id, track_id, title, urdu_title, description, sort_order")
        .eq("status", "published")
        .order("sort_order"),
      supabase
        .from("units")
        .select("id, section_id, title, urdu_title, sort_order")
        .eq("status", "published")
        .order("sort_order"),
      supabase
        .from("lessons")
        .select(
          "id, unit_id, title, urdu_title, description, objective, lesson_kind, estimated_minutes, xp_reward, sort_order",
        )
        .eq("status", "published")
        .order("sort_order"),
      supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("user_id", userId),
      supabase
        .from("lesson_attempts")
        .select("id, lesson_id")
        .eq("user_id", userId)
        .eq("status", "in_progress"),
      supabase
        .from("learner_stats")
        .select("total_xp, current_streak")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("learner_preferences")
        .select("daily_goal_minutes")
        .eq("user_id", userId)
        .single(),
    ]);

    for (const result of [
      trackResult,
      sectionsResult,
      unitsResult,
      lessonsResult,
      progressResult,
      attemptsResult,
      statsResult,
      preferencesResult,
    ]) {
      if (result.error) throw result.error;
    }

    const track = trackResult.data;
    if (!track || !preferencesResult.data) {
      throw new Error("The published learning path is unavailable.");
    }

    const completedIds = new Set(
      (progressResult.data ?? []).map((item) => item.lesson_id),
    );
    const attempts = new Map(
      (attemptsResult.data ?? []).map((attempt) => [
        attempt.lesson_id,
        attempt.id,
      ]),
    );

    const unitsBySection = new Map<
      string,
      Array<{
        id: string;
        title: string;
        urdu_title: string | null;
        sort_order: number;
      }>
    >();
    for (const unit of unitsResult.data ?? []) {
      const sectionUnits = unitsBySection.get(unit.section_id) ?? [];
      sectionUnits.push(unit);
      unitsBySection.set(unit.section_id, sectionUnits);
    }

    const lessonsByUnit = new Map<string, typeof lessonsResult.data>();
    for (const lesson of lessonsResult.data ?? []) {
      const unitLessons = lessonsByUnit.get(lesson.unit_id) ?? [];
      unitLessons.push(lesson);
      lessonsByUnit.set(lesson.unit_id, unitLessons);
    }

    let foundActive = false;
    let currentLesson: PathLesson | null = null;
    let totalLessons = 0;

    const sections = (sectionsResult.data ?? [])
      .filter((section) => section.track_id === track.id)
      .map((section) => {
        const units = (unitsBySection.get(section.id) ?? [])
          .sort((left, right) => left.sort_order - right.sort_order)
          .map((unit) => ({
            id: unit.id,
            title: unit.title,
            urduTitle: unit.urdu_title,
            lessons: (lessonsByUnit.get(unit.id) ?? [])
              .sort((left, right) => left.sort_order - right.sort_order)
              .map((lesson): PathLesson => {
                totalLessons += 1;
                const completed = completedIds.has(lesson.id);
                const state = completed
                  ? "completed"
                  : !foundActive
                    ? "active"
                    : "locked";

                if (state === "active") foundActive = true;

                const pathLesson = {
                  id: lesson.id,
                  title: lesson.title,
                  urduTitle: lesson.urdu_title,
                  description: lesson.description,
                  objective: lesson.objective,
                  kind: lesson.lesson_kind,
                  estimatedMinutes: lesson.estimated_minutes,
                  xpReward: lesson.xp_reward,
                  state,
                  activeAttemptId: attempts.get(lesson.id) ?? null,
                } satisfies PathLesson;

                if (state === "active") currentLesson = pathLesson;
                return pathLesson;
              }),
          }));
        const sectionLessons = units.flatMap((unit) => unit.lessons);

        return {
          id: section.id,
          title: section.title,
          urduTitle: section.urdu_title,
          description: section.description,
          units,
          completedLessons: sectionLessons.filter(
            (lesson) => lesson.state === "completed",
          ).length,
          totalLessons: sectionLessons.length,
        };
      });

    return {
      trackTitle: track.title,
      sections,
      currentLesson,
      totalXp: statsResult.data?.total_xp ?? 0,
      currentStreak: statsResult.data?.current_streak ?? 0,
      dailyGoalMinutes: preferencesResult.data.daily_goal_minutes,
      completedLessons: completedIds.size,
      totalLessons,
    };
  },
);

export async function getLessonIntro(
  lessonId: string,
  userId: string,
): Promise<LessonIntro | null> {
  const dashboard = await getLearningDashboard(userId);
  const lesson = dashboard.sections
    .flatMap((section) => section.units)
    .flatMap((unit) => unit.lessons)
    .find((candidate) => candidate.id === lessonId);

  if (!lesson || lesson.state === "locked") return null;

  const supabase = await createServerSupabaseClient();
  const [skillsResult, storyResult] = await Promise.all([
    supabase
      .from("lesson_skills")
      .select("skill_area, is_primary")
      .eq("lesson_id", lessonId)
      .order("is_primary", { ascending: false }),
    lesson.kind === "story"
      ? supabase
          .from("stories")
          .select(
            "story_segments(id, urdu_text, roman_urdu, english_text, sort_order)",
          )
          .eq("lesson_id", lessonId)
          .eq("status", "published")
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (skillsResult.error) throw skillsResult.error;
  if (storyResult.error) throw storyResult.error;

  const storySegments =
    storyResult.data?.story_segments
      ?.sort((left, right) => left.sort_order - right.sort_order)
      .map((segment) => ({
        id: segment.id,
        urduText: segment.urdu_text,
        romanUrdu: segment.roman_urdu,
        englishText: segment.english_text,
      })) ?? [];

  return {
    ...lesson,
    primarySkill: humanizeSkill(
      skillsResult.data?.find((skill) => skill.is_primary)?.skill_area,
    ),
    storySegments,
  };
}

export async function getAttemptSnapshot(attemptId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_lesson_attempt_snapshot", {
    target_attempt_id: attemptId,
  });

  if (error) throw error;
  const snapshot = attemptSnapshotSchema.parse(data) satisfies AttemptSnapshot;
  const question = snapshot.currentQuestion;
  if (question) {
    // Private reviewed media needs a short-lived server-issued URL.
    const media = [
      question.normalAudio,
      question.slowAudio,
      ...question.options.map((option) => option.image),
    ];
    await Promise.all(
      media.map(async (asset) => {
        if (!asset || asset.bucket !== "private-media") return;
        const { data, error } = await supabase.storage
          .from(asset.bucket)
          .createSignedUrl(asset.path, 3600);
        if (!error && data) asset.url = data.signedUrl;
      }),
    );
  }
  return snapshot;
}
