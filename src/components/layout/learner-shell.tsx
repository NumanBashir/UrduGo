import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Icon, type IconName } from "@/components/ui/icon";
import { signOutAction } from "@/features/auth/actions";
import { cn } from "@/lib/cn";

const learnerNavigation: Array<{
  label: string;
  href: string;
  icon: IconName;
  active?: boolean;
}> = [
  { label: "Learn", href: "/home", icon: "home", active: true },
  { label: "Practice", href: "/home#practice", icon: "practice" },
  { label: "Stories", href: "/home#stories", icon: "stories" },
  { label: "Profile", href: "/profile", icon: "profile" },
];

function LearnerNavLink({
  item,
  compact = false,
}: {
  item: (typeof learnerNavigation)[number];
  compact?: boolean;
}) {
  return (
    <Link
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      className={cn(
        "rounded-control ease-standard min-h-touch flex items-center gap-3 font-semibold transition duration-[var(--motion-duration-fast)]",
        compact
          ? "flex-1 flex-col justify-center gap-1 px-2 py-2 text-xs"
          : "px-4 py-3",
        item.active
          ? "bg-primary-soft text-primary"
          : "text-muted hover:bg-surface-subtle hover:text-foreground",
      )}
    >
      <Icon name={item.icon} size={compact ? 22 : 20} />
      <span>{item.label}</span>
    </Link>
  );
}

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
        <Wordmark className="mb-8 px-2" />
        <nav aria-label="Learner navigation" className="grid gap-2">
          {learnerNavigation.map((item) => (
            <LearnerNavLink key={item.href} item={item} />
          ))}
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
          <Wordmark />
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
        {learnerNavigation.map((item) => (
          <LearnerNavLink key={item.href} item={item} compact />
        ))}
      </nav>
    </PageContainer>
  );
}
