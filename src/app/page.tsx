import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-8 px-6 py-16 sm:px-10">
      <div className="space-y-4">
        <p className="text-sm font-semibold tracking-[0.2em] text-emerald-800 uppercase">
          Foundation preview
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          UrduGo
        </h1>
        <p className="max-w-xl text-lg leading-8 text-slate-700">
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
            className="rounded-2xl border border-emerald-900/15 bg-white px-5 py-4 font-semibold shadow-sm transition hover:border-emerald-800 hover:bg-emerald-50"
          >
            {label}
          </Link>
        ))}
      </nav>

      <p className="text-sm text-slate-600">
        Phase 1 establishes structure and checks. The full visual system arrives
        in Phase 2.
      </p>
    </main>
  );
}
