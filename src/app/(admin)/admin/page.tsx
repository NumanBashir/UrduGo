import { Card, Feedback, Icon } from "@/components/ui";

export default function AdminPage() {
  return (
    <div className="grid gap-8">
      <header className="grid gap-3">
        <p className="text-label text-primary tracking-[0.18em] uppercase">
          Administration
        </p>
        <h1 className="text-title tracking-tight">Curriculum workspace</h1>
        <p className="text-body-lg text-muted max-w-3xl">
          The responsive admin shell is ready. Authorized editing tools arrive
          after database roles and policies.
        </p>
      </header>

      <Feedback tone="info" title="Foundation mode">
        This page contains presentation-only placeholders and no curriculum data
        yet.
      </Feedback>

      <section
        aria-label="Curriculum summary"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {[
          ["Tracks", "0", "layers"],
          ["Lessons", "0", "book"],
          ["Published", "0", "check"],
        ].map(([label, value, icon]) => (
          <Card key={label}>
            <Icon
              name={icon as "layers" | "book" | "check"}
              className="text-primary"
            />
            <p className="text-muted mt-5">{label}</p>
            <p className="text-title mt-1">{value}</p>
          </Card>
        ))}
      </section>

      <Card id="curriculum" elevated>
        <h2 className="text-heading">Content workflow</h2>
        <p className="text-body text-muted mt-2">
          Create → edit → validate → publish
        </p>
        <div
          id="lessons"
          className="border-border mt-5 rounded-xl border border-dashed p-8 text-center"
        >
          <p className="font-semibold">No curriculum records yet</p>
          <p className="text-muted mt-1 text-sm">
            Database setup begins in Phase 3.
          </p>
        </div>
      </Card>
      <span id="settings" className="sr-only">
        Settings section
      </span>
    </div>
  );
}
