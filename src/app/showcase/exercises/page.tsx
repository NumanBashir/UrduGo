import { ExerciseShowcase } from "./showcase";
import { PageContainer } from "@/components/layout/page-container";
export default function ExerciseShowcasePage() {
  return (
    <PageContainer>
      <main className="mx-auto max-w-3xl p-4 sm:p-8">
        <h1 className="text-heading mb-4">Exercise engine preview</h1>
        <p className="text-muted mb-6">
          Try all ten formats. This is a UI sandbox: no answers, lives, or XP
          are saved. Reviewed audio is added through curriculum media.
        </p>
        <ExerciseShowcase />
      </main>
    </PageContainer>
  );
}
