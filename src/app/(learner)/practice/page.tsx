import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, Card, Progress } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { startPracticeAction } from "@/features/lessons/actions";
import {
  practiceMode,
  practiceNames,
  practiceSummary,
} from "@/features/lessons/practice";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const descriptions = {
  mistakes:
    "Revisit items you missed in the last two weeks, most recent first.",
  weak: "Strengthen letters and vocabulary with mastery below 75%.",
  general: "Mix completed material, starting with what needs attention most.",
};
const empty = {
  mistakes: "No recent mistakes to review.",
  weak: "No weak words or letters right now.",
  general: "Complete a regular lesson to unlock practice.",
};

export default async function Practice({
  searchParams,
}: {
  searchParams: Promise<{ empty?: string }>;
}) {
  const viewer = await requireViewer("/practice");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("practice_summary");
  if (error) throw new Error("UrduGo data is temporarily unavailable.");
  const summary = practiceSummary.parse(data);
  const active = summary.active;
  const recommended =
    practiceMode.options.find(
      (mode) => summary[mode] > 0 && !summary.rewarded.includes(mode),
    ) ?? "general";
  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <header className="grid gap-2">
        <h1 className="text-title">Practice</h1>
        <p className="text-body text-muted">
          Short reviews count toward your daily goal. Your place on the learning
          path stays the same.
        </p>
      </header>
      {(await searchParams).empty && (
        <p role="status">
          That set has changed. Choose an available review below.
        </p>
      )}
      {active && (
        <Card className="grid gap-2">
          <Link
            className="text-primary py-3 font-bold underline"
            href={`/learn/${active.lessonId}/session?attempt=${active.id}`}
          >
            Resume · {practiceNames[active.mode]}
          </Link>
          <p className="text-caption text-muted">
            Starting another practice set ends this one.
          </p>
        </Card>
      )}
      {!summary.general && !active ? (
        <Card>
          <h2 className="text-heading">Start with a lesson</h2>
          <p className="my-3">{empty.general}</p>
          <Link className="text-primary font-bold underline" href="/home">
            Go to your path
          </Link>
        </Card>
      ) : (
        <Card className="divide-border divide-y">
          {practiceMode.options.map((mode) => {
            const count = Math.min(10, summary[mode]);
            const earned = summary.rewarded.includes(mode);
            return (
              <form
                key={mode}
                action={startPracticeAction}
                className="grid items-center gap-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[1fr_auto]"
              >
                <input type="hidden" name="mode" value={mode} />
                <div className="grid gap-1">
                  <h2 className="text-heading">{practiceNames[mode]}</h2>
                  <p className="text-body text-muted">
                    {count ? descriptions[mode] : empty[mode]}
                  </p>
                  {count > 0 && (
                    <p className="text-caption text-primary">
                      {count} {count === 1 ? "question" : "questions"} ·{" "}
                      {earned
                        ? "Today’s XP earned"
                        : `Up to ${Math.min(5, count)} XP`}
                    </p>
                  )}
                </div>
                {count > 0 && active?.mode !== mode && (
                  <Button
                    type="submit"
                    variant={
                      mode === recommended && !active ? "primary" : "secondary"
                    }
                    aria-label={`Start ${practiceNames[mode]}`}
                  >
                    Start
                  </Button>
                )}
              </form>
            );
          })}
        </Card>
      )}
      {summary.skills.length > 0 && (
        <section className="grid gap-4">
          <h2 className="text-heading">Mastery by skill</h2>
          {summary.skills.map((skill) => (
            <Progress
              key={skill.category}
              label={`${skill.category[0].toUpperCase() + skill.category.slice(1)} · ${skill.items} ${skill.items === 1 ? "item" : "items"}`}
              value={skill.score}
            />
          ))}
          <details className="text-body text-muted">
            <summary className="text-primary cursor-pointer py-3 font-semibold">
              How practice works
            </summary>
            <p>
              Each item uses your last five answers. Recent correct answers
              count most. Hints, Roman Urdu and longer response times reduce the
              gain. Scores gradually fall after two days without review.
            </p>
            <p className="mt-2">
              Repeated mistakes bring an item forward. You earn XP on your first
              successful set in each mode per UTC day. Later sets still count
              toward study time.
            </p>
          </details>
        </section>
      )}
    </div>
  );
}
