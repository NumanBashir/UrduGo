import Link from "next/link";
import { Icon, Card } from "@/components/ui";
import type { IconName } from "@/components/ui/icon";
import type { Rewards, Standing } from "./index";

const symbols: Record<string, IconName> = {
  first: "book",
  perfect: "sparkle",
  practice: "practice",
  story: "stories",
  checkpoint: "check",
  boss: "trophy",
  alphabet: "layers",
  week: "sparkle",
  words: "book",
  advanced: "trophy",
};

export function Celebration({
  rewards,
  attempt,
}: {
  rewards: Rewards | null;
  attempt: string;
}) {
  if (!rewards) return null;
  const earned = rewards.badges.filter(
    (b) => b.attempt === attempt && b.earned,
  );
  const goal = rewards.goalAttempt === attempt;
  if (!earned.length && !goal) return null;
  return (
    <Link
      href="/progress"
      className="rounded-control border-achievement bg-gold-50 text-gold-700 grid gap-2 border p-4 text-center"
    >
      <Icon name="trophy" size={32} className="mx-auto" />
      {goal && (
        <strong>
          Daily goal reached · {rewards.current}{" "}
          {rewards.current === 1 ? "day" : "days"} in a row
        </strong>
      )}
      {earned.map((b) => (
        <strong key={b.code}>
          Unlocked · {b.title}
          {b.bonus > 0 ? " · +" + b.bonus + " XP" : ""}
        </strong>
      ))}
      <span className="text-sm underline">View your progress</span>
    </Link>
  );
}
export function Collection({ rewards }: { rewards: Rewards }) {
  const count = rewards.badges.filter((b) => b.earned).length;
  return (
    <section
      className="grid content-start gap-4"
      aria-labelledby="achievement-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="achievement-title" className="text-heading">
          Achievements
        </h2>
        <p className="text-primary font-bold">
          {count} of {rewards.badges.length} earned
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {rewards.badges.map((b) => (
          <Card key={b.code} className="grid content-start gap-2">
            <div className="flex items-center justify-between gap-2">
              <span
                className={
                  b.earned
                    ? "bg-gold-50 text-gold-700 rounded-full p-3"
                    : "bg-surface-subtle text-muted rounded-full p-3"
                }
              >
                <Icon
                  name={b.earned ? (symbols[b.code] ?? "trophy") : "lock"}
                  size={24}
                />
              </span>
              <span className="text-muted text-xs font-semibold">
                {b.earned
                  ? "Earned " +
                    new Intl.DateTimeFormat("en-GB", {
                      dateStyle: "medium",
                      timeZone: rewards.zone ?? "UTC",
                    }).format(new Date(b.earned))
                  : "Locked"}
              </span>
            </div>
            <h3 className="font-bold">{b.title}</h3>
            <p className="text-muted text-sm">
              {b.description}{" "}
              {b.bonus > 0 && (
                <strong className="text-gold-700">+{b.bonus} XP</strong>
              )}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
export function Board({ rows }: { rows: Standing[] | null }) {
  if (!rows) return <p role="alert">Rankings are temporarily unavailable.</p>;
  if (!rows.length) return <p>No scores yet. Earn XP to appear here.</p>;
  return (
    <ol
      aria-label="Weekly rankings"
      className="divide-border max-h-80 divide-y overflow-auto"
    >
      {rows.map((entry, i) => (
        <li className="flex items-center gap-3 py-3" key={i}>
          <span className="text-primary font-bold">#{entry.place}</span>
          <bdi className="min-w-0 flex-1 wrap-anywhere">
            {entry.display_name}
          </bdi>
          <strong>{entry.xp} XP</strong>
        </li>
      ))}
    </ol>
  );
}
