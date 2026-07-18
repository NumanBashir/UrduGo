import type { Database } from "@/lib/supabase/database.types";

export type ConfidenceLevel = Database["public"]["Enums"]["confidence_level"];
export type StartingPoint = Database["public"]["Enums"]["starting_point"];
export type LearningGoal =
  | "read"
  | "conversation"
  | "family"
  | "improve"
  | "advanced"
  | "islamic-academic";
export type DailyGoalMinutes = 5 | 10 | 15;
export type OnboardingStep = 1 | 2 | 3 | 4;

export type ChoiceOption<T extends string | number> = {
  value: T;
  title: string;
  description: string;
};

export const confidenceOptions: ReadonlyArray<ChoiceOption<ConfidenceLevel>> = [
  {
    value: "new",
    title: "I’m completely new to Urdu",
    description: "I want to begin with the alphabet, sounds, and first words.",
  },
  {
    value: "beginner",
    title: "I know a little Urdu",
    description:
      "I recognize some letters or words and want stronger foundations.",
  },
  {
    value: "intermediate",
    title: "I can use Urdu in simple conversations",
    description:
      "I understand everyday Urdu and want to improve reading, writing, or grammar.",
  },
  {
    value: "advanced",
    title: "I’m comfortable using Urdu",
    description:
      "I can read or speak confidently and want more challenging material.",
  },
];

export const learningGoalOptions: ReadonlyArray<ChoiceOption<LearningGoal>> = [
  {
    value: "read",
    title: "Learn to read Urdu",
    description: "Build confidence with letters, words, and longer passages.",
  },
  {
    value: "conversation",
    title: "Speak in everyday situations",
    description:
      "Practice useful phrases, listening, and natural conversation.",
  },
  {
    value: "family",
    title: "Understand family conversations",
    description: "Follow relatives more easily and take part with confidence.",
  },
  {
    value: "improve",
    title: "Improve my existing Urdu",
    description:
      "Strengthen reading, writing, vocabulary, and grammar together.",
  },
  {
    value: "advanced",
    title: "Reach advanced fluency",
    description: "Work toward nuanced speech and challenging written Urdu.",
  },
  {
    value: "islamic-academic",
    title: "Study Islamic or academic Urdu",
    description: "Prepare for formal vocabulary and specialised texts.",
  },
];

export const dailyGoalOptions: ReadonlyArray<ChoiceOption<DailyGoalMinutes>> = [
  {
    value: 5,
    title: "5 minutes a day",
    description: "A gentle habit that is easy to maintain.",
  },
  {
    value: 10,
    title: "10 minutes a day",
    description: "A balanced pace for steady progress.",
  },
  {
    value: 15,
    title: "15 minutes a day",
    description: "A focused routine for faster progress.",
  },
];

export function learningGoalLabel(goal: LearningGoal) {
  return (
    learningGoalOptions.find((option) => option.value === goal)?.title ?? goal
  );
}

export function startingPointLabel(startingPoint: StartingPoint) {
  return startingPoint === "alphabet"
    ? "Begin with the Urdu alphabet"
    : "Try the next suitable checkpoint";
}
