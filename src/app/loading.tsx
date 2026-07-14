export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="mx-auto flex min-h-screen w-full max-w-2xl items-center px-6 py-16"
    >
      <p className="animate-pulse text-lg font-semibold text-emerald-900">
        Loading UrduGo…
      </p>
    </main>
  );
}
