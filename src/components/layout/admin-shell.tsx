import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

const adminNavigation: Array<{
  label: string;
  href: string;
  icon: IconName;
  active?: boolean;
}> = [
  { label: "Overview", href: "/admin", icon: "home", active: true },
  { label: "Curriculum", href: "/admin#curriculum", icon: "layers" },
  { label: "Lessons", href: "/admin#lessons", icon: "book" },
  { label: "Settings", href: "/admin#settings", icon: "settings" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <PageContainer className="flex bg-neutral-100">
      <aside className="bg-brand-950 hidden w-64 shrink-0 flex-col px-4 py-6 text-white md:flex">
        <Wordmark className="[&_[data-urdu]]:text-brand-200 mb-8 px-2 text-white" />
        <p className="text-brand-200 px-4 pb-3 text-xs font-bold tracking-[0.18em] uppercase">
          Administration
        </p>
        <nav aria-label="Admin navigation" className="grid gap-2">
          {adminNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "rounded-control min-h-touch flex items-center gap-3 px-4 py-3 font-semibold transition duration-[var(--motion-duration-fast)]",
                item.active
                  ? "text-brand-950 bg-white"
                  : "text-brand-100 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/home"
          className="rounded-control min-h-touch text-brand-100 mt-auto flex items-center gap-3 px-4 py-3 font-semibold hover:bg-white/10 hover:text-white"
        >
          <Icon name="arrow-left" />
          Learner view
        </Link>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-border bg-surface px-page-x sticky top-0 z-20 border-b py-3 md:hidden">
          <Wordmark />
          <nav
            aria-label="Admin navigation"
            className="-mx-page-x px-page-x mt-3 flex gap-2 overflow-x-auto pb-1"
          >
            {adminNavigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "rounded-pill min-h-touch shrink-0 px-4 py-2 font-semibold",
                  item.active
                    ? "bg-primary text-white"
                    : "bg-surface-subtle text-muted",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="px-page-x py-page-y mx-auto w-full max-w-6xl">
          {children}
        </main>
      </div>
    </PageContainer>
  );
}
