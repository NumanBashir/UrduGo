"use client";

import { useState } from "react";
import type { AttemptSnapshot } from "./types";
import { practiceNames } from "@/features/lessons/practice";
import Link from "next/link";
import { UrduText } from "@/components/typography/urdu-text";
import { Card, Feedback, Icon, Progress } from "@/components/ui";
import { AudioReplay } from "@/features/lessons/audio-replay";
import { QuestionForm } from "@/features/lessons/question-form";
import { ContentReport } from "@/features/lessons/content-report";

export function LessonSession({
  initial,
  feedback,
}: {
  initial: AttemptSnapshot;
  feedback: boolean;
}) {
  const [snapshot, setSnapshot] = useState(initial);
  const [feedbackVisible, setFeedbackVisible] = useState(feedback);
  const lessonId = snapshot.lesson.id;
  const practice = snapshot.practiceMode;
  const question = snapshot.currentQuestion;
  if (!question) return null;
  const promptUrdu =
    question.promptUrdu || (!question.normalAudio && question.transcript);
  const showFeedback = feedbackVisible && snapshot.lastFeedback;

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
              {promptUrdu ? (
                <UrduText className="block text-4xl font-bold sm:text-5xl">
                  {promptUrdu}
                </UrduText>
              ) : null}
              {question.promptEnglish ? (
                <span className="text-heading">{question.promptEnglish}</span>
              ) : null}
            </h1>
          </div>
        )}

        {!showFeedback && question.normalAudio ? (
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
            <button
              type="button"
              onClick={() => setFeedbackVisible(false)}
              className="rounded-control border-primary bg-primary hover:bg-primary-hover text-body inline-flex min-h-14 w-full items-center justify-center gap-2 border px-6 py-3.5 font-semibold text-white"
            >
              Continue
              <Icon name="chevron-right" />
            </button>
          </div>
        ) : (
          <QuestionForm
            key={question.questionId}
            onGraded={(next) => {
              setSnapshot(next);
              setFeedbackVisible(true);
            }}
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
