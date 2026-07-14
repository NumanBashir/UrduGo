import Link from "next/link";

type FoundationPageProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function FoundationPage({
  eyebrow,
  title,
  description,
}: FoundationPageProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-16 sm:px-10">
      <p className="text-label text-primary tracking-[0.2em] uppercase">
        {eyebrow}
      </p>
      <div className="space-y-3">
        <h1 className="text-title tracking-tight">{title}</h1>
        <p className="text-body-lg text-muted">{description}</p>
      </div>
      <Link
        href="/"
        className="rounded-control border-border bg-surface hover:bg-primary-soft ease-standard w-fit border px-4 py-3 font-semibold transition duration-[var(--motion-duration-fast)]"
      >
        Back to foundation
      </Link>
    </main>
  );
}
