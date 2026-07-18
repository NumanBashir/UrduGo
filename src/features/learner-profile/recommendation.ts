import type {
  ConfidenceLevel,
  LearningGoal,
  StartingPoint,
} from "./onboarding-options";

export type StartingPointRecommendation = {
  startingPoint: StartingPoint;
  explanation: string;
};

export function recommendStartingPoint(
  confidenceLevel: ConfidenceLevel,
  learningGoal: LearningGoal,
): StartingPointRecommendation {
  if (confidenceLevel === "new" || confidenceLevel === "beginner") {
    return {
      startingPoint: "alphabet",
      explanation:
        "Your confidence answer suggests that a short alphabet foundation will make later lessons more comfortable.",
    };
  }

  if (confidenceLevel === "intermediate" && learningGoal === "read") {
    return {
      startingPoint: "alphabet",
      explanation:
        "You already use some Urdu, but your reading goal makes the alphabet foundation the most useful starting point.",
    };
  }

  return {
    startingPoint: "checkpoint",
    explanation:
      "Your current Urdu confidence suggests that a checkpoint can find the right place without making you repeat too much.",
  };
}
