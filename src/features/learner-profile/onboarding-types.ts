export type OnboardingActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldError?: string;
};

export const initialOnboardingActionState: OnboardingActionState = {
  status: "idle",
};
