import { LearnerNavigation } from "./learner-navigation";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";

import { signOutAction } from "@/features/auth/actions";

export function LearnerShell({
  children,
  viewer,
}: {
  children: ReactNode;
  viewer: { displayName: string; email: string | null };
}) {
  return (
    <PageContainer className="bg-surface-subtle relative flex">
      <aside className="border-border bg-surface hidden w-64 shrink-0 flex-col border-r px-4 py-6 lg:flex">
        <Wordmark href="/home" className="mb-8 px-2" />
        <nav aria-label="Learner navigation" className="grid gap-2">
          <LearnerNavigation />
        </nav>
        <div className="border-border mt-auto border-t px-2 pt-5">
          <p className="truncate font-semibold">{viewer.displayName}</p>
          <p className="text-caption text-muted mt-1 truncate">
            {viewer.email ?? "Signed in"}
          </p>
          <form action={signOutAction} className="mt-3">
            <button
              type="submit"
              className="rounded-control hover:bg-surface-subtle text-muted min-h-touch w-full px-3 text-left text-sm font-semibold"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1 pb-24 lg:pb-0">
        <header className="border-border bg-surface/95 px-page-x sticky top-0 z-20 flex min-h-16 items-center justify-between border-b backdrop-blur lg:hidden">
          <Wordmark href="/home" />
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-control text-muted min-h-touch px-3 text-sm font-semibold"
            >
              Sign out
            </button>
          </form>
        </header>
        <main className="px-page-x py-page-y mx-auto w-full max-w-5xl">
          {children}
        </main>
      </div>

      <nav
        aria-label="Learner navigation"
        className="safe-bottom border-border bg-surface/95 fixed inset-x-0 bottom-0 z-30 flex border-t px-2 pt-2 backdrop-blur lg:hidden"
      >
        <LearnerNavigation compact />
      </nav>
    </PageContainer>
  );
}
