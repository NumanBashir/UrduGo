import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, Icon, Progress } from "@/components/ui";
import { requireViewer } from "@/features/auth/data-access";
import { getRewards } from "@/features/gamification/data";
import { Board, Collection } from "@/features/gamification/collection";
import {
  DetectZone,
  Participation,
  ZoneForm,
} from "@/features/gamification/preferences";
import { studyTime } from "@/features/lessons/practice";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function ProgressPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  const user = await requireViewer("/progress");
  if (!user.onboardingCompletedAt) redirect("/onboarding");
  const r = await getRewards();
  if (!r)
    return (
      <Card>
        <h1 className="text-heading">Progress is temporarily unavailable</h1>
        <Link className="text-primary underline" href="/home">
          Continue learning
        </Link>
      </Card>
    );
  const db = await createServerSupabaseClient();
  const board = r.joined ? await db.rpc("weekly_leaderboard") : null;
  const zones = Array.from(
    new Set(["UTC", ...Intl.supportedValuesOf("timeZone"), r.zone ?? "UTC"]),
  );
  return (
    <div className="grid min-w-0 gap-7">
      {!r.zone && <DetectZone />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-title">Your progress</h1>
        <Link
          href="/progress/insights"
          className="bg-primary rounded-control min-h-touch inline-flex items-center gap-2 px-4 font-semibold text-white"
        >
          Skills and trends <Icon name="chevron-right" />
        </Link>
      </div>
      <section className="rounded-control bg-brand-950 grid items-center gap-6 p-5 text-white sm:p-8 md:grid-cols-2">
        <div className="grid gap-4">
          <h2 className="text-3xl font-bold">{r.current} day streak</h2>
          <p className="text-brand-100">
            Personal best · {r.best} {r.best === 1 ? "day" : "days"} &nbsp; /
            &nbsp; {r.xp} total XP
          </p>
          <ol
            className="grid grid-cols-7 gap-1"
            aria-label="Last seven study days"
          >
            {r.days.map((d) => (
              <li
                key={d.date}
                className="grid justify-items-center gap-2 text-xs"
                aria-label={
                  d.date + (d.met ? " goal reached" : " goal incomplete")
                }
              >
                {d.date === r.today
                  ? "Today"
                  : new Date(d.date + "T12:00Z").toLocaleDateString("en-GB", {
                      weekday: "short",
                      timeZone: "UTC",
                    })}
                <span
                  className={
                    "grid size-8 place-items-center rounded-full " +
                    (d.met
                      ? "bg-gold-50 text-brand-950"
                      : "border-brand-200 border")
                  }
                >
                  {d.met ? <Icon name="check" /> : Number(d.date.slice(-2))}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <Card className="text-foreground grid gap-3">
          <h2 className="text-heading">
            {r.seconds >= r.minutes * 60
              ? "Daily goal reached"
              : "Today’s goal"}
          </h2>
          <Progress
            value={r.seconds}
            max={r.minutes * 60}
            label={studyTime(r.seconds) + " / " + r.minutes + " min"}
          />
          <Link
            className="text-primary font-bold underline"
            href={r.seconds >= r.minutes * 60 ? "/home" : "/practice"}
          >
            {r.seconds >= r.minutes * 60
              ? "Continue learning"
              : "Open practice"}
          </Link>
        </Card>
      </section>
      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Collection rewards={r} />
        <div id="settings" className="grid min-w-0 scroll-mt-20 gap-5">
          <Card className="grid min-w-0 gap-3">
            <h2 className="text-heading">Weekly leaderboard</h2>
            <p className="text-muted text-sm">
              Scores reset Monday at 00:00 UTC. Tied scores share a rank.
            </p>
            {r.joined && <Board rows={board?.data ?? null} />}
            <div id="weekly-board">
              <Participation joined={r.joined} />
              <p role="status">
                {notice === "joined" && r.joined
                  ? "You joined the weekly board."
                  : notice === "left" && !r.joined
                    ? "You are no longer listed."
                    : null}
              </p>
            </div>
          </Card>
          <Card className="grid min-w-0 gap-2">
            <div id="study-zone">
              <ZoneForm zone={r.zone ?? "UTC"} options={zones} />
              {notice === "zone-saved" && r.zone && (
                <p role="status">Time zone saved.</p>
              )}
            </div>
            <Link
              href="/profile"
              className="text-primary font-semibold underline"
            >
              Change daily goal
            </Link>
          </Card>
          <Card>
            <h2 className="font-bold">How XP works</h2>
            <p className="text-muted mt-2 text-sm">
              Earn full XP the first time you pass a lesson, story, checkpoint
              or boss. Each practice mode pays up to 5 XP once per UTC day.
              Replays still count toward your goal.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
