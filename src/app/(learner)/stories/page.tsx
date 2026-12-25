import Link from "next/link";
import { redirect } from "next/navigation";
import { requireViewer } from "@/features/auth/data-access";
import { getStories } from "@/features/lessons/data-access";
import { Card, Button } from "@/components/ui";
import { UrduText } from "@/components/typography/urdu-text";

export default async function Stories({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; difficulty?: string }>;
}) {
  const viewer = await requireViewer("/stories");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");
  const [all, filters] = await Promise.all([
    getStories(viewer.id),
    searchParams,
  ]);
  const tracks = new Map(all.map((story) => [story.slug, story.track]));
  const stories = all.filter(
    (story) =>
      (!filters.track || story.slug === filters.track) &&
      (!filters.difficulty || String(story.difficulty) === filters.difficulty),
  );
  return (
    <div className="grid gap-6">
      <h1 className="text-title">Completed stories</h1>
      {all.length > 0 && (
        <form className="flex flex-wrap items-end gap-3">
          <label className="grid gap-2">
            Track
            <select
              name="track"
              defaultValue={filters.track}
              className="rounded-control bg-surface min-h-12 border px-3"
            >
              <option value="">All tracks</option>
              {[...tracks].map(([slug, title]) => (
                <option key={slug} value={slug}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2">
            Difficulty
            <select
              name="difficulty"
              defaultValue={filters.difficulty}
              className="rounded-control bg-surface min-h-12 border px-3"
            >
              <option value="">All levels</option>
              {[1, 2, 3, 4, 5].map((level) => (
                <option key={level} value={level}>
                  Level {level}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit">Filter</Button>
          <Link className="p-3 underline" href="/stories">
            Clear
          </Link>
        </form>
      )}
      {!stories.length && (
        <p>
          {all.length
            ? "No completed stories match those filters."
            : "Complete a story on your path to read it again here."}
        </p>
      )}
      {stories.map((story) => (
        <Card key={story.id} className="grid gap-2">
          <p className="text-caption text-muted">
            {story.track} · Level {story.difficulty}
          </p>
          <h2 className="text-heading">{story.title}</h2>
          {story.urdu_title && (
            <UrduText className="text-2xl">{story.urdu_title}</UrduText>
          )}
          <p>
            Best accuracy {story.best_accuracy}% · Completed{" "}
            {story.completion_count}×
          </p>
          <Link
            className="text-primary py-3 font-semibold underline"
            href={`/learn/${story.lesson_id}`}
          >
            Read again · View history
          </Link>
        </Card>
      ))}
      <Link className="text-primary underline" href="/home">
        Back to path
      </Link>
    </div>
  );
}
