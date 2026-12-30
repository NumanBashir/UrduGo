export default function LearnerLoading() {
  return (
    <div role="status" className="mx-auto grid max-w-3xl gap-5">
      <span className="sr-only">Loading…</span>
      <div aria-hidden="true" className="grid gap-5 motion-safe:animate-pulse">
        <div className="bg-border h-8 w-2/3 rounded-lg" />
        <div className="rounded-card bg-surface border-border h-36 border" />
        <div className="rounded-card bg-surface border-border h-24 border" />
      </div>
    </div>
  );
}
