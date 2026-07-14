"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-5 px-6 py-16">
      <h1 className="text-3xl font-bold">UrduGo hit an unexpected problem.</h1>
      <p className="text-slate-700">
        Your saved progress has not been removed.
      </p>
      <button
        type="button"
        onClick={() => unstable_retry()}
        className="w-fit rounded-xl bg-emerald-800 px-5 py-3 font-semibold text-white"
      >
        Try again
      </button>
    </main>
  );
}
