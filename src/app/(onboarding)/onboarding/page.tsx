import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { Progress } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { ConfidenceQuestion } from "@/features/learner-profile/confidence-question";

export default async function OnboardingPage() {
  await requireViewer("/onboarding");

  return (
    <PageContainer>
      <header className="px-page-x flex items-center justify-between gap-6 py-5">
        <Wordmark />
        <p className="text-label text-muted shrink-0">Question 1 of 3</p>
      </header>

      <main className="px-page-x pb-page-y mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center">
        <section className="grid gap-7">
          <Progress
            label="Onboarding progress"
            value={1}
            max={3}
            showValue={false}
          />
          <ConfidenceQuestion />
        </section>

        <aside className="bg-primary-soft rounded-card border-border grid justify-items-center gap-3 border p-5 text-center lg:p-6">
          <Markhor state="thinking" size="md" />
          <p className="text-body text-muted max-w-xs">
            There’s no wrong answer. This simply helps UrduGo find a comfortable
            starting point for you.
          </p>
        </aside>
      </main>
    </PageContainer>
  );
}
