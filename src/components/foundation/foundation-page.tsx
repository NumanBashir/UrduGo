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
      <p className="text-sm font-semibold tracking-[0.2em] text-emerald-800 uppercase">
        {eyebrow}
      </p>
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="text-lg leading-8 text-slate-700">{description}</p>
      </div>
      <Link
        href="/"
        className="w-fit rounded-xl border border-emerald-900/20 bg-white px-4 py-3 font-semibold hover:bg-emerald-50"
      >
        Back to foundation
      </Link>
    </main>
  );
}
