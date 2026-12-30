import Link from "next/link";
import { Card, Progress } from "@/components/ui";
import { studyTime } from "@/features/lessons/practice";
import { rate, type Insights } from "./index";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const date = (day: string) => dateFormat.format(new Date(day + "T12:00Z"));
const muted = "text-muted text-sm";
const panel = "grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]";
function Bar({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <span
      aria-hidden="true"
      className="block h-2 overflow-hidden rounded-full bg-neutral-100"
    >
      <span
        className="bg-primary block h-full rounded-full"
        style={{ width: Math.min(100, (value / Math.max(1, max)) * 100) + "%" }}
      />
    </span>
  );
}

function Skills({
  skills,
  days,
}: {
  skills: Insights["skills"];
  days: number;
}) {
  return (
    <Card className={panel}>
      <h2 className="text-heading">Your skills</h2>
      <p className={muted}>
        Last {days} days including practice and retries. Open a skill to see
        your evidence. These estimates reflect recent study, not a fluency
        level.
      </p>
      {skills.map((s) => (
        <details key={s.skill} className="border-border border-t pt-2">
          <summary className="min-h-touch cursor-pointer py-2 font-semibold">
            <span className="capitalize">{s.skill}</span>
            <span className="text-primary float-right tabular-nums">
              {s.score === null ? "No answers" : s.score + " / 100"}
            </span>
            <span className="my-2 block">
              <Bar value={s.score ?? 0} />
            </span>
            {s.answers > 0 && (
              <span className={muted}>
                {s.answers} {s.answers === 1 ? "answer" : "answers"}
                {s.answers < 5 ? " · Small sample" : ""}
              </span>
            )}
          </summary>
          {s.score === null ? (
            <p className={muted}>
              Try a longer period or complete exercises in this skill.
            </p>
          ) : (
            <div className="bg-surface-subtle rounded-control grid gap-2 p-4 text-sm">
              <p>
                Accuracy {rate(s.correct, s.answers)} across {s.exercises}{" "}
                distinct {s.exercises === 1 ? "exercise" : "exercises"}.
              </p>
              <p>
                Hints used {s.hints} · Roman Urdu used {s.roman} · Over 15
                seconds {s.slower}
              </p>
              <p>
                {s.previous === null
                  ? "No answers in the preceding period."
                  : `Previous ${days} days · ${s.previous}/100 from ${s.prior_count} answers`}
              </p>
              {s.mistakes.length > 0 && (
                <>
                  <h3 className="font-bold">Most missed questions</h3>
                  <ul>
                    {s.mistakes.map((m, i) => (
                      <li className="leading-loose" key={i}>
                        <bdi>{m.label}</bdi> · {m.misses}{" "}
                        {m.misses === 1 ? "miss" : "misses"}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/practice"
                    className="text-primary font-bold underline"
                  >
                    Review mistakes in Practice
                  </Link>
                </>
              )}
            </div>
          )}
        </details>
      ))}
      <details>
        <summary className="min-h-touch text-primary cursor-pointer font-bold">
          How scores work
        </summary>
        <p className={muted}>
          We average points across answers. A miss earns zero. A correct answer
          starts at 100. A hint costs 25 points and Roman Urdu support costs 15.
          Responses over 15 seconds cost 8 points, or 15 points over 30 seconds.
          Each retry counts separately.
        </p>
      </details>
    </Card>
  );
}

function History({ data }: { data: Insights }) {
  const peak = Math.max(...data.weekly.map((w) => w.xp), 1);
  const maxTime = Math.max(...data.daily.map((d) => d.seconds), 1);
  const studied = data.daily.filter((d) => d.target !== null);
  const reached = studied.filter(
    (d) => d.seconds >= (d.target ?? 0) * 60,
  ).length;
  return (
    <div className="grid min-w-0 content-start gap-5">
      <Card className={panel}>
        <h2 className="text-heading">Daily study</h2>
        <p className={muted}>
          {reached} goals reached in {data.daily.length} days · {data.zone}.
          Accuracy uses your current zone. Study goals keep their original
          dates.
        </p>
        <div className="grid grid-cols-[4rem_1fr_1fr] gap-2 text-sm font-bold">
          <span>Day</span>
          <span>Accuracy</span>
          <span>Study time</span>
        </div>
        <ol
          aria-label="Daily accuracy, study time and goals"
          tabIndex={0}
          className="divide-border max-h-96 divide-y overflow-y-auto text-sm tabular-nums"
        >
          {data.daily.map((d) => (
            <li
              key={d.day}
              className="grid grid-cols-[4rem_1fr_1fr] gap-2 py-2"
            >
              <time dateTime={d.day}>{date(d.day)}</time>
              <div className="grid content-start gap-2">
                {rate(d.correct, d.answers)}
                <Bar value={d.correct} max={d.answers} />
              </div>
              <div className="grid gap-2">
                {studyTime(d.seconds)}
                <Bar value={d.seconds} max={maxTime} />
                {d.target !== null && (
                  <span className={muted}>
                    {d.target} min ·{" "}
                    {d.seconds >= d.target * 60 ? "Met" : "Unmet"}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Card>
      <Card className={panel}>
        <h2 className="text-heading">Weekly XP</h2>
        <p className={muted}>
          Last 12 weeks from Monday UTC, including bonuses. This week is still
          in progress.
        </p>
        <ol className="grid gap-3 text-sm tabular-nums">
          {data.weekly.map((w, i) => (
            <li
              key={w.start_day}
              className="grid grid-cols-[5rem_1fr_auto] items-center gap-3"
            >
              <time dateTime={w.start_day}>
                {i === 0 ? "This week" : date(w.start_day)}
              </time>
              <Bar value={w.xp} max={peak} />
              <strong>{w.xp} XP</strong>
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}

export function Vocabulary({ words }: { words: Insights["words"] }) {
  return (
    <Card className={panel}>
      <h2 className="text-heading">Vocabulary mastery</h2>
      <p className={muted}>
        Current review items from completed lessons. The last five answers and
        time since review affect mastery. Different exercises can cover the same
        word.
      </p>
      {words.length === 0 ? (
        <p>Finish a vocabulary lesson to see your words here.</p>
      ) : (
        <>
          {(["Weak", "Building", "Mastered"] as const).map((name, i) => {
            const items = words.filter(
              (w) => (w.mastery < 75 ? 0 : w.mastery < 90 ? 1 : 2) === i,
            );
            return (
              <details key={name}>
                <summary className="min-h-touch cursor-pointer font-semibold">
                  {name} · {["0–74", "75–89", "90–100"][i]}
                  <span className="float-right">
                    {items.length} / {words.length}
                  </span>
                  <span className="mt-2 block">
                    <Bar value={items.length} max={words.length} />
                  </span>
                </summary>
                {!items.length ? (
                  <p className={muted}>No items in this range.</p>
                ) : (
                  <ul
                    className="divide-border max-h-80 divide-y overflow-y-auto"
                    tabIndex={0}
                  >
                    {items.map((w) => (
                      <li
                        key={w.id}
                        className="flex items-center justify-between gap-3 py-2"
                      >
                        <div>
                          <bdi
                            lang={
                              /[\u0600-\u06ff]/.test(w.label) ? "ur" : undefined
                            }
                            className="text-lg leading-loose"
                          >
                            {w.label}
                          </bdi>
                          {w.roman && w.roman !== w.label && (
                            <div className={muted}>{w.roman}</div>
                          )}
                        </div>
                        <strong>{w.mastery}/100</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </details>
            );
          })}
          <Link href="/practice" className="text-primary font-bold underline">
            Practise weak items
          </Link>
        </>
      )}
    </Card>
  );
}
export function LearnerInsights({ data }: { data: Insights }) {
  const tracks = Map.groupBy(data.sections, (s) => s.track_id);
  return (
    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <div className="grid min-w-0 content-start gap-5">
        <Skills skills={data.skills} days={data.daily.length} />
        <Vocabulary words={data.words} />
        <Card className={panel}>
          <h2 className="text-heading">Tracks and sections</h2>
          <p className={muted}>
            All completed lessons out of the currently published path. Replays
            count once.
          </p>
          {tracks.size === 0 && <p>No published lessons yet.</p>}
          {Array.from(tracks, ([id, rows]) => {
            const done = rows.reduce((n, s) => n + s.done, 0),
              total = rows.reduce((n, s) => n + s.total, 0);
            return (
              <section key={id} className="grid gap-3">
                <Progress
                  label={rows[0].track + " · " + done + "/" + total}
                  max={total}
                  value={done}
                />
                {rows.map((s) => (
                  <div
                    key={s.id}
                    className="flex justify-between gap-2 text-sm"
                  >
                    <bdi>{s.title}</bdi>
                    <span>
                      {s.done}/{s.total}
                    </span>
                  </div>
                ))}
              </section>
            );
          })}
        </Card>
      </div>
      <History data={data} />
    </div>
  );
}
