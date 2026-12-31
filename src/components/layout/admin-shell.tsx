"use client";
import { usePathname } from "next/navigation";
import { usePanel } from "@/features/admin/navigation";
import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Icon, type IconName } from "@/components/ui/icon";
import { signOutAction } from "@/features/auth/actions";
import { cn } from "@/lib/cn";

const adminNavigation: Array<{
  label: string;
  href: string;
  icon: IconName;
}> = [
  { label: "Curriculum", href: "/admin#curriculum", icon: "layers" },
  { label: "Analytics", href: "/admin/analytics", icon: "trophy" },
  { label: "Library", href: "/admin#library", icon: "book" },
  { label: "Import JSON", href: "/admin#import", icon: "layers" },
  { label: "Versions", href: "/admin#versions", icon: "replay" },
  { label: "Reports", href: "/admin#reports", icon: "warning" },
];

export function AdminShell({
  children,
  viewer,
}: {
  children: ReactNode;
  viewer: { displayName: string };
}) {
  const panel = usePanel();
  const path = usePathname();
  const current = path === "/admin" ? "/admin#" + panel : path;
  return (
    <PageContainer className="flex bg-neutral-100">
      <aside className="bg-brand-950 hidden w-64 shrink-0 flex-col px-4 py-6 text-white md:flex">
        <Wordmark
          href="/home"
          className="[&_[data-urdu]]:text-brand-200 mb-8 px-2 text-white"
        />
        <p className="text-brand-200 px-4 pb-3 text-xs font-bold tracking-[0.18em] uppercase">
          Administration
        </p>
        <nav aria-label="Admin navigation" className="grid gap-2">
          {adminNavigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={current === item.href ? "page" : undefined}
              className={cn(
                "rounded-control min-h-touch flex items-center gap-3 px-4 py-3 font-semibold transition duration-[var(--motion-duration-fast)]",
                current === item.href
                  ? "text-brand-950 bg-white"
                  : "text-brand-100 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon name={item.icon} />
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto grid gap-2">
          <p className="text-brand-200 truncate px-4 text-sm">
            {viewer.displayName}
          </p>
          <Link
            href="/home"
            className="rounded-control min-h-touch text-brand-100 flex items-center gap-3 px-4 py-3 font-semibold hover:bg-white/10 hover:text-white"
          >
            <Icon name="arrow-left" />
            Learner view
          </Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-control min-h-touch text-brand-100 w-full px-4 py-3 text-left font-semibold hover:bg-white/10 hover:text-white"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-border bg-surface px-page-x sticky top-0 z-20 border-b py-3 md:hidden">
          <div className="flex items-center justify-between gap-3">
            <Wordmark href="/home" />
            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-control text-muted min-h-touch px-3 text-sm font-semibold"
              >
                Sign out
              </button>
            </form>
          </div>
          <nav
            aria-label="Admin navigation"
            className="-mx-page-x px-page-x mt-3 flex gap-2 overflow-x-auto pb-1"
          >
            {adminNavigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={current === item.href ? "page" : undefined}
                className={cn(
                  "rounded-pill min-h-touch shrink-0 px-4 py-2 font-semibold",
                  current === item.href
                    ? "bg-primary text-white"
                    : "bg-surface-subtle text-muted",
                )}
              >
                {item.label}
              </a>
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
