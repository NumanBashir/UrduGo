import { Card } from "@/components/ui";
import { studyTime } from "@/features/lessons/practice";
import { kinds, rate, totals, type Lessons, type Query } from "./index";
import { Filters, field } from "./period";

function Metrics({ rows }: { rows: Lessons }) {
  const t = totals(rows);
  const stats = {
    Completed: rate(t.completed, t.starts),
    "Question errors": rate(t.errors, t.answers),
    "Out of lives": rate(t.exhausted, t.starts),
    "Lives lost": t.lives,
    "Average duration": t.timed
      ? studyTime(Math.round(t.seconds / t.timed)) + " (" + t.timed + " timed)"
      : "No data",
    Hints: rate(t.hints, t.answers),
    "Roman Urdu": rate(t.roman, t.answers),
    "Content reports": t.reports,
  };
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-4">
      {Object.entries(stats).map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted text-sm">{label}</dt>
          <dd className="text-lg font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function AdminReport({
  lessons,
  query,
  days,
}: {
  lessons: Lessons;
  query: Query;
  days: number;
}) {
  const tracks = new Map(lessons.map((l) => [l.track_id, l.track]));
  const track =
    typeof query.track === "string" && /^[a-f0-9-]{36}$/i.test(query.track)
      ? query.track
      : "";
  const kind =
    typeof query.kind === "string" && Object.hasOwn(kinds, query.kind)
      ? query.kind
      : "";
  const rows = lessons.filter(
    (l) => (!track || l.track_id === track) && (!kind || l.kind === kind),
  );
  const t = totals(rows);
  return (
    <div className="grid min-w-0 gap-5 [overflow-wrap:anywhere]">
      <h1 className="text-title">Learning analytics</h1>
      <Filters days={days}>
        <label className="grid min-w-0 gap-1 font-semibold">
          Track
          <select className={field} name="track" defaultValue={track}>
            <option value="">All tracks</option>
            {track && !tracks.has(track) && (
              <option value={track}>Selected track (no activity)</option>
            )}
            {Array.from(tracks, ([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 font-semibold">
          Activity
          <select className={field} name="kind" defaultValue={kind}>
            <option value="">All activities</option>
            {Object.entries(kinds).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </Filters>
      <p className="text-muted text-sm">
        Path attempts started in this period (UTC), including replays and
        unfinished starts. Practice is excluded. Question counts include
        retries. Average duration uses recorded elapsed time on completed and
        failed attempts.
      </p>
      {!rows.length ? (
        <Card>
          No attempts match these filters. Try a longer period or all
          activities.
        </Card>
      ) : (
        <>
          <section className="rounded-card bg-brand-950 grid gap-3 p-5 text-white">
            <h2 className="text-heading">
              {t.completed} of {t.starts} attempts completed
            </h2>
            <p>
              {t.ongoing} still in progress · {t.answers} answers
            </p>
            {t.starts < 5 && (
              <p className="text-gold-50">
                Small sample. A single attempt can change these rates
                substantially.
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(kinds)
                .filter(([k]) => !kind || k === kind)
                .map(([k, label]) => {
                  const group = totals(rows.filter((r) => r.kind === k));
                  return (
                    <div
                      key={k}
                      className="flex justify-between gap-2 border-t border-white/25 pt-2"
                    >
                      <span>{label}</span>
                      <strong>{rate(group.completed, group.starts)}</strong>
                    </div>
                  );
                })}
            </div>
          </section>
          <Card>
            <Metrics rows={rows} />
          </Card>
          <h2 className="text-heading">Lesson breakdown</h2>
          <p className="text-muted text-sm">
            Ordered by attempts that ran out of lives. Open a lesson to inspect
            the questions.
          </p>
          {rows.map((l) => (
            <Card key={l.lesson_id}>
              <details>
                <summary className="min-h-touch cursor-pointer">
                  <span className="font-bold">{l.title}</span> · {l.track} ·{" "}
                  {kinds[l.kind]}
                  <span className="mt-2 block text-sm">
                    {l.completed}/{l.starts} completed · {l.exhausted} out of
                    lives{l.starts < 5 ? " · Small sample" : ""}
                  </span>
                </summary>
                <div className="mt-4 grid gap-4">
                  <Metrics rows={[l]} />
                  {l.questions.length === 0 && <p>No answers recorded.</p>}
                  {l.questions.map((q) => (
                    <div key={q.id} className="border-border border-t pt-3">
                      <bdi className="leading-loose font-semibold">
                        {q.label}
                      </bdi>
                      <p className="text-sm">
                        Errors {rate(q.errors, q.answers)} · Hints {q.hints} ·
                        Roman Urdu {q.roman}
                        {q.answers < 5 ? " · Small sample" : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </details>
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
