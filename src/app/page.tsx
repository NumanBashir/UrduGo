import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-8 px-6 py-16 sm:px-10">
      <div className="space-y-4">
        <p className="text-label text-primary tracking-[0.2em] uppercase">
          Foundation preview
        </p>
        <h1 className="text-display tracking-tight">UrduGo</h1>
        <p className="text-body-lg text-muted max-w-xl">
          A mobile-first Urdu learning experience, from the alphabet to
          confident comprehension.
        </p>
      </div>

      <nav aria-label="Foundation routes" className="grid gap-3 sm:grid-cols-2">
        {[
          ["Sign in", "/sign-in"],
          ["Onboarding", "/onboarding"],
          ["Learner home", "/home"],
          ["Admin", "/admin"],
        ].map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="rounded-card border-border bg-surface shadow-resting hover:border-primary hover:bg-primary-soft ease-standard border px-5 py-4 font-semibold transition duration-[var(--motion-duration-fast)]"
          >
            {label}
          </Link>
        ))}
      </nav>

      <p className="text-label text-muted">
        Phase 1 establishes structure and checks. The full visual system arrives
        in Phase 2.
      </p>
    </main>
  );
}
