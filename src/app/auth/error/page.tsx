import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { Card, Feedback, Icon } from "@/components/ui";
import { sanitizePostAuthPath } from "@/features/auth/routes";

const errorMessages: Record<string, string> = {
  exchange:
    "The sign-in response could not be verified. It may have expired or already been used.",
  "missing-code": "The sign-in response was incomplete.",
  "expired-link": "This sign-in link has expired or already been used.",
};

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; next?: string }>;
}) {
  const params = await searchParams;
  const reason = params.reason ?? "exchange";
  const nextPath = sanitizePostAuthPath(params.next);

  return (
    <PageContainer>
      <header className="px-page-x py-5">
        <Wordmark />
      </header>
      <main className="px-page-x py-page-y mx-auto grid w-full max-w-xl gap-6">
        <Markhor state="encourage" size="md" className="mx-auto" />
        <Card elevated className="grid gap-5">
          <div className="grid gap-2">
            <p className="text-label text-danger tracking-[0.18em] uppercase">
              Sign-in problem
            </p>
            <h1 className="text-title">Let&apos;s try that again</h1>
          </div>
          <Feedback tone="danger" title="We could not sign you in">
            <p>{errorMessages[reason] ?? errorMessages.exchange}</p>
          </Feedback>
          <Link
            href={`/sign-in?next=${encodeURIComponent(nextPath)}`}
            className="rounded-control bg-primary hover:bg-primary-hover inline-flex min-h-12 items-center justify-center gap-2 px-5 py-3 font-semibold text-white"
          >
            Return to sign in
            <Icon name="chevron-right" />
          </Link>
        </Card>
      </main>
    </PageContainer>
  );
}
