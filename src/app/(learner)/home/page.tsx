import { Markhor } from "@/components/mascot/markhor";
import { UrduText } from "@/components/typography/urdu-text";
import { Button, Card, Feedback, Icon, Progress } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";

export default async function LearnerHomePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const viewer = await requireViewer("/home");
  const params = await searchParams;

  return (
    <div className="grid gap-8">
      {params.notice === "admin-required" ? (
        <Feedback tone="warning" title="Learner access only">
          <p>Your account does not have the database-admin role.</p>
        </Feedback>
      ) : null}
      <section className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
        <div className="grid gap-3">
          <p className="text-label text-primary tracking-[0.18em] uppercase">
            Your course
          </p>
          <h1 className="text-title tracking-tight">
            Welcome, {viewer.displayName}
          </h1>
          <p className="text-body-lg text-muted max-w-2xl">
            The alphabet course will appear here once the curriculum data is
            ready.
          </p>
        </div>
        <Markhor state="welcome" size="md" className="mx-auto" />
      </section>

      <Card elevated className="grid gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-label text-primary">Section 1 · Foundations</p>
            <h2 className="text-heading mt-1">Urdu alphabet</h2>
            <UrduText className="text-muted mt-1 block text-xl">
              اردو حروفِ تہجی
            </UrduText>
          </div>
          <span className="rounded-pill bg-achievement/15 text-gold-700 px-3 py-1 text-sm font-bold">
            0 / 6 lessons
          </span>
        </div>
        <Progress value={0} max={6} label="Section progress" />
        <Button className="w-full sm:w-fit" disabled>
          <Icon name="book" />
          Lessons arrive in Phase 7
        </Button>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card id="practice">
          <Icon name="practice" className="text-primary mb-4" size={28} />
          <h2 className="text-heading">Practice</h2>
          <p className="text-body text-muted mt-2">
            Personalized review unlocks after your first lesson.
          </p>
        </Card>
        <Card id="stories">
          <Icon name="stories" className="text-primary mb-4" size={28} />
          <h2 className="text-heading">Stories</h2>
          <p className="text-body text-muted mt-2">
            Natural Urdu reading begins after the core foundations.
          </p>
        </Card>
      </div>
    </div>
  );
}
