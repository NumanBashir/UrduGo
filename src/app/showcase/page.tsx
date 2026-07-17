import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { Icon } from "@/components/ui/icon";

import { ShowcaseClient } from "./showcase-client";

export const metadata: Metadata = {
  title: "Design system",
  description: "UrduGo visual and accessibility foundation showcase.",
};

export default function ShowcasePage() {
  return (
    <PageContainer>
      <header className="border-border bg-surface px-page-x sticky top-0 z-20 flex items-center justify-between gap-4 border-b py-4">
        <div>
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            UrduGo foundations
          </p>
          <h1 className="text-heading">Component showcase</h1>
        </div>
        <Link
          href="/"
          className="rounded-control hover:bg-primary-soft min-h-touch text-primary inline-flex items-center gap-2 px-3 font-semibold"
        >
          <Icon name="arrow-left" />
          <span className="hidden sm:inline">Foundation</span>
        </Link>
      </header>
      <main className="px-page-x py-page-y mx-auto w-full max-w-6xl">
        <ShowcaseClient />
      </main>
    </PageContainer>
  );
}
