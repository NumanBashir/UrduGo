import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { Icon } from "@/components/ui/icon";

export default function NotFound() {
  return (
    <PageContainer>
      <main className="px-page-x py-page-y mx-auto grid min-h-svh w-full max-w-3xl items-center gap-8 sm:min-h-[calc(100svh-2rem)] md:grid-cols-[1fr_auto]">
        <div className="grid gap-5">
          <p className="text-label text-danger tracking-[0.2em] uppercase">
            404 · Page not found
          </p>
          <h1 className="text-title">This UrduGo page does not exist.</h1>
          <Link
            href="/"
            className="rounded-control bg-primary hover:bg-primary-hover min-h-touch inline-flex w-fit items-center gap-2 px-5 py-3 font-semibold text-white"
          >
            <Icon name="arrow-left" />
            Return to the foundation
          </Link>
        </div>
        <Markhor state="thinking" size="lg" />
      </main>
    </PageContainer>
  );
}
