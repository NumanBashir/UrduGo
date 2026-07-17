export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="bg-surface mx-auto my-4 flex min-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-2xl items-center justify-center rounded-3xl px-6 py-16"
    >
      <p className="text-body-lg text-primary animate-pulse font-semibold">
        Loading UrduGo…
      </p>
    </main>
  );
}
