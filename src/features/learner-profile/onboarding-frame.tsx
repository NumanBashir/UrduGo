import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { Progress } from "@/components/ui";

import type { OnboardingStep } from "./onboarding-options";

export function OnboardingFrame({
  step,
  aside,
  children,
}: {
  step: OnboardingStep;
  aside: string;
  children: ReactNode;
}) {
  const stepLabel = step < 4 ? `Question ${step} of 3` : "Your recommendation";

  return (
    <PageContainer>
      <header className="px-page-x flex items-center justify-between gap-6 py-5">
        <Wordmark />
        <p className="text-label text-muted shrink-0">{stepLabel}</p>
      </header>

      <main className="px-page-x pb-page-y mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center">
        <section className="grid gap-7">
          <Progress
            label="Onboarding progress"
            value={step}
            max={4}
            showValue={false}
          />
          {children}
        </section>

        <aside className="bg-primary-soft rounded-card border-border grid justify-items-center gap-3 border p-5 text-center lg:p-6">
          <Markhor state={step === 4 ? "encourage" : "thinking"} size="md" />
          <p className="text-body text-muted max-w-xs">{aside}</p>
        </aside>
      </main>
    </PageContainer>
  );
}
