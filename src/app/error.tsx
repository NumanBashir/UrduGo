"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error("urdugo.render_failed");
  }, [error]);

  return (
    <main className="bg-surface mx-auto my-4 flex min-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-2xl flex-col justify-center gap-5 rounded-3xl px-6 py-16 shadow-xl">
      <p className="text-label text-danger tracking-[0.18em] uppercase">
        Unexpected error
      </p>
      <h1 className="text-title">UrduGo hit an unexpected problem.</h1>
      <p className="text-body-lg text-muted">
        Your saved progress has not been removed.
      </p>
      <Button onClick={() => unstable_retry()} className="w-fit">
        Try again
      </Button>
    </main>
  );
}
