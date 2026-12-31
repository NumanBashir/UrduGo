import "server-only";

import { practiceMode } from "./practice";
import { exerciseSchema, isLetterQuestion } from "./exercise-contract";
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
  practiceMode: practiceMode.nullable(),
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

export const getAccess = cache(async () => {
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("learning_access");
  if (error) throw new Error("UrduGo data is temporarily unavailable.");
  return data;
});

export const getLearningDashboard = cache(
  async (
    userId: string,
    selection?: { track?: string; lesson?: string },
  ): Promise<LearningDashboard> => {
    const supabase = await createServerSupabaseClient();
    // Only the track query needs the selected path. Start learner reads together.
    const [access, attemptsResult, statsResult, preferencesResult] =
      await Promise.all([
        getAccess(),
        supabase
          .from("lesson_attempts")
          .select("id, lesson_id")
          .eq("user_id", userId)
          .eq("status", "in_progress")
          .is("practice_mode", null),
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
    const tracks = new Map<string, LearningDashboard["tracks"][number]>();
    for (const row of access) {
      const track = tracks.get(row.track_slug) ?? {
        slug: row.track_slug,
        title: row.track_title,
        started: !!row.last_started,
        locked: true,
      };
      if (row.path_state !== "locked") track.locked = false;
      tracks.set(row.track_slug, track);
    }
    const selected = selection?.lesson
      ? access.find((row) => row.lesson_id === selection.lesson)?.track_slug
      : selection?.track;
    const latest = access
      .filter((row) => row.last_started)
      .sort(
        (a, b) => Date.parse(b.last_started!) - Date.parse(a.last_started!),
      )[0];
    const trackSlug =
      selected && tracks.has(selected)
        ? selected
        : (latest?.track_slug ?? "urdu-foundations");
    const byLesson = new Map(
      access
        .filter((row) => row.track_slug === trackSlug)
        .map((row) => [row.lesson_id, row]),
    );

    const trackResult = await supabase
      .from("tracks")
      .select(
        `
          title, sections(id, title, urdu_title, description, sort_order,
            units(id, title, urdu_title, sort_order,
              lessons(id, title, urdu_title, description, objective, lesson_kind,
                estimated_minutes, xp_reward, sort_order)))
        `,
      )
      .eq("slug", trackSlug)
      .eq("status", "published")
      .eq("sections.status", "published")
      .eq("sections.units.status", "published")
      .eq("sections.units.lessons.status", "published")
      .single();

    for (const result of [
      trackResult,
      attemptsResult,
      statsResult,
      preferencesResult,
    ]) {
      if (result.error)
        throw new Error("UrduGo data is temporarily unavailable.");
    }

    const track = trackResult.data;
    if (!track || !preferencesResult.data) {
      throw new Error("The published learning path is unavailable.");
    }

    const attempts = new Map(
      (attemptsResult.data ?? []).map((attempt) => [
        attempt.lesson_id,
        attempt.id,
      ]),
    );

    const byOrder = (a: { sort_order: number }, b: { sort_order: number }) =>
      a.sort_order - b.sort_order;
    const pathState = z.enum([
      "active",
      "challenge",
      "locked",
      "completed",
      "skipped",
    ]);
    let currentLesson: PathLesson | null = null;
    let totalLessons = 0;

    const sections = track.sections
      .sort(byOrder)
      .map((section) => {
        const units = section.units
          .filter((unit) => unit.lessons.length > 0)
          .sort(byOrder)
          .map((unit) => ({
            id: unit.id,
            title: unit.title,
            urduTitle: unit.urdu_title,
            lessons: unit.lessons.sort(byOrder).map((lesson): PathLesson => {
              totalLessons += 1;
              const rule = byLesson.get(lesson.id);
              const state = pathState.parse(rule?.path_state ?? "locked");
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
                lives: rule?.lives ?? 3,
                passMark: rule?.pass_mark ?? null,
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
      })
      .filter((section) => section.totalLessons > 0);

    return {
      trackTitle: track.title,
      trackSlug,
      tracks: [...tracks.values()],
      sections,
      currentLesson,
      totalXp: statsResult.data?.total_xp ?? 0,
      currentStreak: statsResult.data?.current_streak ?? 0,
      dailyGoalMinutes: preferencesResult.data.daily_goal_minutes,
      completedLessons: sections.reduce(
        (sum, section) => sum + section.completedLessons,
        0,
      ),
      totalLessons,
    };
  },
);

export async function getLessonIntro(
  lessonId: string,
  userId: string,
): Promise<LessonIntro | null> {
  if (!z.uuid().safeParse(lessonId).success) return null;
  // Read only this lesson and its skills. Path access remains authoritative.
  const supabase = await createServerSupabaseClient();
  const [access, details, attempt] = await Promise.all([
    getAccess(),
    supabase
      .from("lessons")
      .select(
        "id,title,urdu_title,description,objective,lesson_kind,estimated_minutes,xp_reward,lesson_skills(skill_area,is_primary)",
      )
      .eq("id", lessonId)
      .eq("status", "published")
      .maybeSingle(),
    supabase
      .from("lesson_attempts")
      .select("id")
      .eq("user_id", userId)
      .eq("lesson_id", lessonId)
      .eq("status", "in_progress")
      .is("practice_mode", null)
      .maybeSingle(),
  ]);
  if (details.error || attempt.error)
    throw new Error("UrduGo data is temporarily unavailable.");
  const rule = access.find((row) => row.lesson_id === lessonId);
  const row = details.data;
  if (!row || !rule || rule.path_state === "locked") return null;
  const lesson: PathLesson = {
    id: row.id,
    title: row.title,
    urduTitle: row.urdu_title,
    description: row.description,
    objective: row.objective,
    kind: row.lesson_kind,
    estimatedMinutes: row.estimated_minutes,
    xpReward: row.xp_reward,
    state: z
      .enum(["active", "challenge", "completed", "skipped"])
      .parse(rule.path_state),
    lives: rule.lives,
    passMark: rule.pass_mark,
    activeAttemptId: attempt.data?.id ?? null,
  };
  const [storyResult, history] = await Promise.all([
    lesson.kind === "story"
      ? supabase
          .from("stories")
          .select(
            `story_segments(id, urdu_text, roman_urdu, english_text, sort_order,
          normal:media_assets!story_segments_normal_audio_asset_id_fkey(storage_bucket,storage_path,status),
          slow:media_assets!story_segments_slow_audio_asset_id_fkey(storage_bucket,storage_path,status))`,
          )
          .eq("lesson_id", lessonId)
          .eq("status", "published")
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    lesson.kind === "story" && lesson.state === "completed"
      ? supabase
          .from("lesson_attempts")
          .select("id,ended_at,correct_answers,total_answers,accuracy")
          .eq("user_id", userId)
          .eq("lesson_id", lessonId)
          .in("status", ["completed", "failed"])
          .order("ended_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (history.error) throw new Error("UrduGo data is temporarily unavailable.");
  async function recording(
    asset: {
      storage_bucket: string;
      storage_path: string;
      status: string;
    } | null,
  ) {
    if (asset?.status !== "published") return null;
    const { storage_bucket: bucket, storage_path: path } = asset;
    if (bucket !== "private-media") return { bucket, path };
    const { data } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 3600);
    return data ? { bucket, path, url: data.signedUrl } : null;
  }
  if (storyResult.error)
    throw new Error("UrduGo data is temporarily unavailable.");

  const storySegments = await Promise.all(
    storyResult.data?.story_segments
      ?.sort((left, right) => left.sort_order - right.sort_order)
      .map(async (segment) => {
        const [normalAudio, slowAudio] = await Promise.all([
          recording(segment.normal),
          recording(segment.slow),
        ]);
        return {
          normalAudio,
          slowAudio,
          id: segment.id,
          urduText: segment.urdu_text,
          romanUrdu: segment.roman_urdu,
          englishText: segment.english_text,
        };
      }) ?? [],
  );

  return {
    ...lesson,
    history: history.data ?? [],
    primarySkill: humanizeSkill(
      row.lesson_skills.find((skill) => skill.is_primary)?.skill_area,
    ),
    storySegments,
  };
}

export async function getAttemptSnapshot(attemptId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_lesson_attempt_snapshot", {
    target_attempt_id: attemptId,
  });

  if (error) throw new Error("UrduGo data is temporarily unavailable.");
  const snapshot = attemptSnapshotSchema.parse(data) satisfies AttemptSnapshot;
  const question = snapshot.currentQuestion;
  if (question) {
    if (isLetterQuestion(question)) {
      question.romanSupportAllowed = false;
      question.promptRomanUrdu = null;
      question.hint = null;
      delete question.config.hint;
    }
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

export async function getReview(
  userId: string,
  lessonId: string,
  attemptId: string,
) {
  const db = await createServerSupabaseClient();
  const [dashboard, result] = await Promise.all([
    getLearningDashboard(userId, { lesson: lessonId }),
    db
      .from("assessment_attempts")
      .select("weak_areas")
      .eq("user_id", userId)
      .eq("lesson_attempt_id", attemptId)
      .maybeSingle(),
  ]);
  if (result.error) throw new Error("UrduGo data is temporarily unavailable.");
  const weak = result.data?.weak_areas ?? [];
  const section = dashboard.sections.find((s) =>
    s.units.some((u) => u.lessons.some((l) => l.id === lessonId)),
  );
  const candidates = section?.units.flatMap((u) => u.lessons) ?? [];
  const earlier = candidates
    .slice(
      0,
      candidates.findIndex((l) => l.id === lessonId),
    )
    .filter((l) => l.kind === "standard" || l.kind === "story");
  if (!earlier.length || !weak.length) return { weak, lessons: [] };
  const skills = await db
    .from("lesson_skills")
    .select("skill_area,lesson_id,weight")
    .in(
      "lesson_id",
      earlier.map((l) => l.id),
    )
    .in("skill_area", weak);
  if (skills.error) throw new Error("UrduGo data is temporarily unavailable.");
  const score = (id: string) =>
    skills.data.reduce(
      (sum, row) => (row.lesson_id === id ? sum + row.weight : sum),
      0,
    );
  return {
    weak,
    lessons: earlier
      .filter((l) => score(l.id) > 0)
      .sort((a, b) => score(b.id) - score(a.id))
      .slice(0, 3),
  };
}

export async function getStories(userId: string) {
  const db = await createServerSupabaseClient();
  const [access, progress] = await Promise.all([
    getAccess(),
    db
      .from("story_progress")
      .select(
        "best_accuracy,completion_count,stories!inner(id,lesson_id,title,urdu_title,difficulty)",
      )
      .eq("user_id", userId)
      .eq("stories.status", "published")
      .order("latest_completed_at", { ascending: false }),
  ]);
  if (progress.error)
    throw new Error("UrduGo data is temporarily unavailable.");
  return progress.data.flatMap(({ stories: story, ...stats }) => {
    const track = access.find(
      (row) =>
        row.lesson_id === story.lesson_id && row.path_state === "completed",
    );
    return track
      ? [
          {
            ...story,
            ...stats,
            slug: track.track_slug,
            track: track.track_title,
          },
        ]
      : [];
  });
}
