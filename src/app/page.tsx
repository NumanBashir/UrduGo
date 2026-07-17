import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { UrduText } from "@/components/typography/urdu-text";
import { Icon } from "@/components/ui/icon";

export default function Home() {
  return (
    <PageContainer>
      <header className="px-page-x flex items-center justify-between gap-4 py-5">
        <Wordmark />
        <Link
          href="/showcase"
          className="rounded-control hover:bg-primary-soft min-h-touch text-primary inline-flex items-center gap-2 px-3 font-semibold"
        >
          Design system
          <Icon name="chevron-right" />
        </Link>
      </header>

      <main className="px-page-x py-page-y mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1fr_0.7fr]">
        <div className="grid gap-7">
          <div className="grid gap-4">
            <p className="text-label text-primary tracking-[0.2em] uppercase">
              Phase 2 foundation
            </p>
            <h1 className="text-display max-w-3xl tracking-tight">
              Learn Urdu with clarity and confidence.
            </h1>
            <UrduText
              script="nastaliq"
              className="text-primary block text-3xl sm:text-4xl"
            >
              اردو سیکھیں، آسانی کے ساتھ
            </UrduText>
            <p className="text-body-lg text-muted max-w-2xl">
              UrduGo is a friendly, mobile-first path from your first letter to
              natural reading and conversation.
            </p>
          </div>

          <nav
            aria-label="Foundation routes"
            className="grid gap-3 sm:grid-cols-2"
          >
            {[
              ["Open learner home", "/home"],
              ["Explore components", "/showcase"],
              ["Preview onboarding", "/onboarding"],
              ["Open administration", "/admin"],
            ].map(([label, href], index) => (
              <Link
                key={href}
                href={href}
                className={
                  index === 0
                    ? "rounded-control bg-primary hover:bg-primary-hover inline-flex min-h-14 items-center justify-between gap-3 px-5 py-3 font-semibold text-white transition duration-[var(--motion-duration-fast)]"
                    : "rounded-control border-border bg-surface hover:border-primary hover:bg-primary-soft inline-flex min-h-14 items-center justify-between gap-3 border px-5 py-3 font-semibold transition duration-[var(--motion-duration-fast)]"
                }
              >
                {label}
                <Icon name="chevron-right" />
              </Link>
            ))}
          </nav>
        </div>

        <div className="relative mx-auto">
          <div
            className="bg-brand-100 absolute inset-4 rounded-full blur-3xl"
            aria-hidden="true"
          />
          <Markhor state="welcome" size="lg" className="relative" />
        </div>
      </main>
    </PageContainer>
  );
}
