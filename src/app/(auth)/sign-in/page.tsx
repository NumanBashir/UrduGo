import { Wordmark } from "@/components/brand/wordmark";
import { PageContainer } from "@/components/layout/page-container";
import { Markhor } from "@/components/mascot/markhor";
import { UrduText } from "@/components/typography/urdu-text";
import { sanitizePostAuthPath } from "@/features/auth/routes";
import { SignInPanel } from "@/features/auth/sign-in-panel";
import { serverEnvironment } from "@/lib/env/server";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const nextPath = sanitizePostAuthPath(params.next);

  return (
    <PageContainer>
      <header className="px-page-x py-5">
        <Wordmark />
      </header>
      <main className="px-page-x py-page-y mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[0.85fr_1fr]">
        <section className="grid gap-6">
          <div className="grid gap-3">
            <p className="text-label text-primary tracking-[0.18em] uppercase">
              Welcome to UrduGo
            </p>
            <h1 className="text-display tracking-tight">Sign in and learn</h1>
            <UrduText script="nastaliq" className="text-primary block text-3xl">
              خوش آمدید
            </UrduText>
            <p className="text-body-lg text-muted max-w-xl">
              Choose Google for a familiar sign-in, or receive a secure one-use
              link or code by email. Both methods create the same private UrduGo
              learner profile.
            </p>
          </div>
          <Markhor state="welcome" size="lg" className="mx-auto lg:mx-0" />
        </section>

        <SignInPanel
          nextPath={nextPath}
          notice={
            params.notice === "deleted"
              ? "deleted"
              : params.notice === "signed-out"
                ? "signed-out"
                : undefined
          }
          googleEnabled={serverEnvironment.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED}
        />
      </main>
    </PageContainer>
  );
}
