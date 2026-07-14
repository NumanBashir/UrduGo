import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-5 px-6 py-16">
      <p className="text-sm font-semibold tracking-[0.2em] text-emerald-800 uppercase">
        404
      </p>
      <h1 className="text-3xl font-bold">This UrduGo page does not exist.</h1>
      <Link href="/" className="w-fit font-semibold text-emerald-800 underline">
        Return to the foundation
      </Link>
    </main>
  );
}
