import { practiceNames } from "@/features/lessons/practice";
import Link from "next/link";
import { redirect } from "next/navigation";

import { UrduText } from "@/components/typography/urdu-text";
import { Card, Feedback, Icon, Progress } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { AudioReplay } from "@/features/lessons/audio-replay";
import { getAttemptSnapshot } from "@/features/lessons/data-access";
import { QuestionForm } from "@/features/lessons/question-form";
import { ContentReport } from "@/features/lessons/content-report";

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

  const practice = snapshot.practiceMode;
  const question = snapshot.currentQuestion;
  if (!question) redirect(`/learn/${lessonId}`);
  const showFeedback = query.feedback === "1" && snapshot.lastFeedback;

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <header className="grid gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={practice ? "/practice" : "/home"}
            aria-label={
              practice
                ? "Pause and return to practice"
                : "Leave lesson and return home"
            }
            className="rounded-control text-muted hover:text-foreground flex size-11 items-center justify-center"
          >
            <Icon name="close" />
          </Link>
          <div className="min-w-0 flex-1">
            <Progress
              value={Math.min(
                snapshot.progress.answeredCount + 1,
                snapshot.progress.queueTotal,
              )}
              max={snapshot.progress.queueTotal}
              label={`${practice ? practiceNames[practice] : snapshot.lesson.title} progress`}
              showValue={false}
            />
          </div>
          <p
            className="text-danger shrink-0 font-bold"
            aria-label={`${snapshot.livesRemaining} lives remaining`}
          >
            <span aria-hidden="true">♥</span> {snapshot.livesRemaining}
          </p>
        </div>
        <p className="text-caption text-muted text-center">
          {practice && `${practiceNames[practice]} · `}Question{" "}
          {Math.min(
            snapshot.progress.answeredCount + 1,
            snapshot.progress.queueTotal,
          )}{" "}
          of {snapshot.progress.queueTotal}
        </p>
      </header>

      <Card elevated className="grid gap-6">
        {!showFeedback && (
          <div className="grid gap-3">
            <p className="text-label text-primary">
              {question.instructions ?? "Choose the best answer."}
            </p>
            <h1 className="grid gap-3">
              {question.promptUrdu ? (
                <UrduText className="block text-4xl font-bold sm:text-5xl">
                  {question.promptUrdu}
                </UrduText>
              ) : null}
              {question.promptEnglish ? (
                <span className="text-heading">{question.promptEnglish}</span>
              ) : null}
            </h1>
          </div>
        )}

        {!showFeedback &&
        (question.normalAudio ||
          (question.promptUrdu && question.transcript)) ? (
          <AudioReplay
            text={question.promptUrdu ?? ""}
            transcript={
              question.transcript ?? question.normalAudio?.transcript ?? ""
            }
            normalAudio={question.normalAudio}
            slowAudio={question.slowAudio}
          />
        ) : null}

        {showFeedback ? (
          <div className="grid gap-5">
            <Feedback
              tone={snapshot.lastFeedback?.correct ? "success" : "danger"}
              title={snapshot.lastFeedback?.correct ? "Correct" : "Not quite"}
            >
              <p>{snapshot.lastFeedback?.feedback}</p>
              {!snapshot.lastFeedback?.correct ? (
                <p className="mt-2">
                  Correct answer:{" "}
                  <strong>{snapshot.lastFeedback?.correctAnswer}</strong>. The
                  question will return later.
                </p>
              ) : null}
            </Feedback>
            <Link
              href={`/learn/${lessonId}/session?attempt=${snapshot.attemptId}`}
              className="rounded-control border-primary bg-primary hover:bg-primary-hover text-body inline-flex min-h-14 w-full items-center justify-center gap-2 border px-6 py-3.5 font-semibold text-white"
            >
              Continue
              <Icon name="chevron-right" />
            </Link>
          </div>
        ) : (
          <QuestionForm
            key={question.questionId}
            attemptId={snapshot.attemptId}
            lessonId={lessonId}
            question={question}
            romanSupportAllowed={snapshot.lesson.romanSupportAllowed}
          />
        )}
      </Card>
      <ContentReport
        key={
          showFeedback ? snapshot.lastFeedback!.questionId : question.questionId
        }
        questionId={
          showFeedback ? snapshot.lastFeedback!.questionId : question.questionId
        }
      />
    </div>
  );
}
