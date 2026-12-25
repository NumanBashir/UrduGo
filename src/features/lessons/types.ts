export type LessonKind = "standard" | "story" | "checkpoint" | "boss";
export type LessonPathState =
  "completed" | "active" | "locked" | "challenge" | "skipped";
export type AttemptStatus =
  "in_progress" | "completed" | "failed" | "abandoned";

export type PathLesson = {
  id: string;
  title: string;
  urduTitle: string | null;
  description: string | null;
  objective: string | null;
  kind: LessonKind;
  estimatedMinutes: number;
  xpReward: number;
  state: LessonPathState;
  lives: number;
  passMark: number | null;
  activeAttemptId: string | null;
};

export type PathUnit = {
  id: string;
  title: string;
  urduTitle: string | null;
  lessons: PathLesson[];
};

export type PathSection = {
  id: string;
  title: string;
  urduTitle: string | null;
  description: string | null;
  units: PathUnit[];
  completedLessons: number;
  totalLessons: number;
};

export type LearningDashboard = {
  trackTitle: string;
  trackSlug: string;
  tracks: { slug: string; title: string; started: boolean; locked: boolean }[];
  sections: PathSection[];
  currentLesson: PathLesson | null;
  totalXp: number;
  currentStreak: number;
  dailyGoalMinutes: number;
  completedLessons: number;
  totalLessons: number;
};

export type LessonIntro = PathLesson & {
  primarySkill: string;
  history: {
    id: string;
    ended_at: string | null;
    correct_answers: number;
    total_answers: number;
    accuracy: number | null;
  }[];
  storySegments: Array<{
    normalAudio?: import("./exercise-contract").Exercise["normalAudio"];
    slowAudio?: import("./exercise-contract").Exercise["slowAudio"];
    id: string;
    urduText: string;
    romanUrdu: string | null;
    englishText: string | null;
  }>;
};

export type AttemptOption = {
  id: string;
  urduText: string | null;
  romanUrdu: string | null;
  englishText: string | null;
};

export type AttemptQuestion = import("./exercise-contract").Exercise;

export type AttemptSnapshot = {
  practiceMode: keyof typeof import("./practice").practiceNames | null;
  attemptId: string;
  status: AttemptStatus;
  livesRemaining: number;
  initialLives: number;
  livesLost: number;
  totalAnswers: number;
  correctAnswers: number;
  accuracy: number | null;
  elapsedSeconds: number | null;
  xpEarned: number;
  lesson: {
    id: string;
    title: string;
    urduTitle: string | null;
    kind: LessonKind;
    objective: string | null;
    romanSupportAllowed: boolean;
  };
  progress: {
    answeredCount: number;
    queueTotal: number;
    originalQuestionCount: number;
  };
  currentQuestion: AttemptQuestion | null;
  lastFeedback: {
    questionId: string;
    correct: boolean;
    selectedAnswer: string | null;
    correctAnswer: string | null;
    feedback: string;
  } | null;
  failureGuidance: string | null;
};
