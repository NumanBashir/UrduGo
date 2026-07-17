import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { Icon } from "@/components/ui/icon";

type FoundationPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function FoundationPage({
  eyebrow,
  title,
  description,
}: FoundationPageProps) {
  return (
    <PageContainer>
      <main className="px-page-x py-page-y mx-auto grid min-h-svh w-full max-w-4xl items-center gap-10 sm:min-h-[calc(100svh-2rem)] md:grid-cols-[1fr_auto]">
        <div className="grid gap-6">
          <div className="grid gap-3">
            <p className="text-label text-primary tracking-[0.2em] uppercase">
              {eyebrow}
            </p>
            <h1 className="text-title tracking-tight">{title}</h1>
            <p className="text-body-lg text-muted max-w-2xl">{description}</p>
          </div>
          <Link
            href="/"
            className="rounded-control border-border bg-surface hover:border-primary hover:bg-primary-soft ease-standard min-h-touch inline-flex w-fit items-center gap-2 border px-4 py-3 font-semibold transition duration-[var(--motion-duration-fast)]"
          >
            <Icon name="arrow-left" />
            Back to foundation
          </Link>
        </div>
        <Markhor state="encourage" size="lg" className="mx-auto" />
      </main>
    </PageContainer>
  );
}
