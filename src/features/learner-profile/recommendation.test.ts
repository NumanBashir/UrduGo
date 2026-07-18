import { describe, expect, it } from "vitest";

import type {
  ConfidenceLevel,
  LearningGoal,
  StartingPoint,
} from "./onboarding-options";
import { recommendStartingPoint } from "./recommendation";

describe("recommendStartingPoint", () => {
  it.each<{
    confidence: ConfidenceLevel;
    goal: LearningGoal;
    expected: StartingPoint;
  }>([
    { confidence: "new", goal: "conversation", expected: "alphabet" },
    { confidence: "beginner", goal: "advanced", expected: "alphabet" },
    { confidence: "intermediate", goal: "read", expected: "alphabet" },
    {
      confidence: "intermediate",
      goal: "conversation",
      expected: "checkpoint",
    },
    { confidence: "advanced", goal: "read", expected: "checkpoint" },
  ])(
    "recommends $expected for $confidence confidence and $goal goal",
    ({ confidence, goal, expected }) => {
      expect(recommendStartingPoint(confidence, goal).startingPoint).toBe(
        expected,
      );
    },
  );

  it("explains every recommendation in plain language", () => {
    expect(
      recommendStartingPoint("beginner", "family").explanation.length,
    ).toBeGreaterThan(40);
    expect(recommendStartingPoint("advanced", "advanced").explanation).toMatch(
      /checkpoint/i,
    );
  });
});
