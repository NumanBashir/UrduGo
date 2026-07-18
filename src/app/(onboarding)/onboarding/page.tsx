import { FoundationPage } from "@/components/foundation/foundation-page";
import { requireViewer } from "@/features/auth/data-access";

export default async function OnboardingPage() {
  await requireViewer("/onboarding");

  return (
    <FoundationPage
      eyebrow="Onboarding"
      title="Choose your Urdu starting point"
      description="Confidence, learning goal, and daily-goal questions will be implemented in Phase 5."
    />
  );
}
