import { redirect } from "next/navigation";
import { requireViewer } from "@/features/auth/data-access";
import { getAttemptSnapshot } from "@/features/lessons/data-access";
import { LessonSession } from "@/features/lessons/lesson-session";

export default async function LessonSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ attempt?: string; feedback?: string }>;
}) {
  const [{ lessonId }, query] = await Promise.all([params, searchParams]);
  await requireViewer(`/learn/${lessonId}/session`);

  if (!query.attempt) redirect(`/learn/${lessonId}`);

  const snapshot = await getAttemptSnapshot(query.attempt);
  if (snapshot.lesson.id !== lessonId) redirect(`/learn/${lessonId}`);

  if (snapshot.status === "completed") {
    redirect(`/learn/${lessonId}/complete?attempt=${snapshot.attemptId}`);
  }
  if (snapshot.status === "failed") {
    redirect(`/learn/${lessonId}/result?attempt=${snapshot.attemptId}`);
  }

  if (!snapshot.currentQuestion) redirect(`/learn/${lessonId}`);
  return (
    <LessonSession
      key={snapshot.currentQuestion.questionId}
      initial={snapshot}
      feedback={query.feedback === "1"}
    />
  );
}
