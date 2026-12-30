"use client";
import { mediaUrl } from "@/features/lessons/exercise-renderer";
import { Button, Card } from "@/components/ui";
import {
  configDefaults,
  fields,
  label,
  move,
  options,
  ordered,
  parent,
  references,
  siblings,
  title,
  type Catalog,
  type Row,
} from "./catalog";

export const input =
  "bg-surface border-border-strong rounded-control min-h-11 w-full min-w-0 border px-3 py-2 font-normal";
export function RecordEditor({
  data,
  table,
  row,
  edit,
  select,
  add,
  remove,
  visibility,
  replaceMedia,
}: {
  data: Catalog;
  table: string;
  row: Row;
  edit: (change: () => void) => void;
  select: (table: string, row: Row) => void;
  add: (table: string, row: Row) => void;
  remove: () => void;
  visibility: (branch: boolean) => void;
  replaceMedia: () => void;
}) {
  const p = parent[table];
  const owner = p && data[p[0]].find((r) => r.id === row[p[1]]);
  const config = row.config as Row | undefined;
  function field(k: string, obj: Row = row) {
    const value = obj[k];
    const choices = options[k];
    const isNumber = [
      "difficulty",
      "weight",
      "estimated_minutes",
      "xp_reward",
      "max_lives",
      "minimum_questions",
      "passing_percentage",
      "pairCount",
    ].includes(k);
    const rtl =
      (k.includes("urdu") && !k.includes("roman")) ||
      k.endsWith("_form") ||
      k === "character" ||
      k === "passageUrdu";
    function change(v: unknown) {
      edit(() => {
        if (obj !== row && (v === null || v === "")) delete obj[k];
        else obj[k] = v;
        if (k === "exercise_type")
          row.config = { ...configDefaults[String(v)] };
      });
    }
    const ref = references[k];
    let list = ref ? data[ref] : [];
    if (ref === "media_assets")
      list = list.filter(
        (m) =>
          m.asset_type ===
          (k.startsWith("image")
            ? "image"
            : k.startsWith("slow")
              ? "audio_slow"
              : "audio_normal"),
      );
    if (ref === "exercises")
      list = list.filter((e) => e.lesson_id === owner?.lesson_id);
    if (ref === "story_segments")
      list = list.filter((s) => s.story_id === owner?.id);
    if (k === "unlocks_section_id")
      list = list.filter(
        (s) =>
          s.track_id ===
          data.sections.find((v) => v.id === row.section_id)?.track_id,
      );
    if (k === "tokenAudio")
      return (
        <label key={k} className="grid gap-1 sm:col-span-2">
          Word recordings · one HTTPS URL per token, blank to skip
          <textarea
            className={input}
            defaultValue={
              Array.isArray(obj.tokens)
                ? obj.tokens
                    .map((_, i) => (value as Row | undefined)?.[i] ?? "")
                    .join("\n")
                : ""
            }
            onChange={(ev) => {
              const urls = ev.target.value.split("\n").map((v) => v.trim());
              change(
                urls.some(Boolean)
                  ? Object.fromEntries(
                      urls.flatMap((v, i) => (v ? [[i, v]] : [])),
                    )
                  : null,
              );
            }}
          />
        </label>
      );
    if (k === "tokens" || k === "keyboard")
      return (
        <label key={k} className="grid gap-1 sm:col-span-2">
          {label(k)} · one per line
          <textarea
            dir="auto"
            className={input}
            defaultValue={Array.isArray(value) ? value.join("\n") : ""}
            onChange={(ev) => {
              const parts = ev.target.value
                .split("\n")
                .map((v) => v.trim())
                .filter(Boolean);
              change(parts.length ? parts : null);
            }}
          />
        </label>
      );
    if (typeof value === "boolean")
      return (
        <label key={k} className="flex min-h-11 items-center gap-2">
          <input
            className="size-5"
            type="checkbox"
            checked={value}
            onChange={(ev) => change(ev.target.checked)}
          />
          {label(k)}
        </label>
      );
    const multiline = [
      "instructions",
      "description",
      "prompt_urdu",
      "prompt_english",
      "transcript",
      "short_explanation",
      "passageUrdu",
      "passageEnglish",
      "failure_guidance",
    ].includes(k);
    return (
      <label
        key={k}
        className={
          "grid min-w-0 content-start gap-1 " +
          (multiline ? "sm:col-span-2" : "")
        }
      >
        {label(k)}
        {choices || ref ? (
          <select
            className={input}
            value={String(value ?? "")}
            onChange={(e) => change(e.target.value || null)}
          >
            {choices ? (
              choices.map((c) => (
                <option key={c} value={c}>
                  {c ? label(c) : "Automatic"}
                </option>
              ))
            ) : (
              <>
                <option value="">Choose…</option>
                {list.map((r) => (
                  <option key={String(r.id)} value={String(r.id)}>
                    {title(r)}
                  </option>
                ))}
              </>
            )}
          </select>
        ) : multiline ? (
          <textarea
            dir={rtl ? "rtl" : "auto"}
            lang={rtl ? "ur" : undefined}
            className={input}
            value={String(value ?? "")}
            onChange={(e) => change(e.target.value || null)}
          />
        ) : (
          <input
            className={input}
            lang={rtl ? "ur" : undefined}
            dir={rtl ? "rtl" : "auto"}
            type={isNumber ? "number" : "text"}
            value={String(value ?? "")}
            onChange={(e) =>
              change(
                e.target.value
                  ? isNumber
                    ? Number(e.target.value)
                    : e.target.value
                  : null,
              )
            }
          />
        )}
      </label>
    );
  }
  const group = siblings(data, table, row[p?.[1]]);
  const index = group.indexOf(row);
  const childTables = Object.keys(parent)
    .filter((k) => parent[k][0] === table)
    .filter((k) => {
      if (k === "exercise_pairs")
        return (
          String(row.exercise_type).startsWith("match_") ||
          siblings(data, k, row.id).length
        );
      if (k === "exercise_accepted_answers")
        return (
          ["arrange_sentence", "type_short_answer"].includes(
            String(row.exercise_type),
          ) || siblings(data, k, row.id).length
        );
      if (k === "stories")
        return row.lesson_kind === "story" || siblings(data, k, row.id).length;
      if (k === "assessments")
        return (
          ["checkpoint", "boss"].includes(String(row.lesson_kind)) ||
          siblings(data, k, row.id).length
        );
      return true;
    });
  return (
    <Card className="grid min-w-0 gap-5">
      {owner && (
        <button
          className="text-primary text-left font-semibold underline"
          onClick={() => select(p[0], owner)}
        >
          ← {title(owner)}
        </button>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-heading">{label(table)}</h2>
        {ordered.has(table) && (
          <div className="flex gap-2">
            {[-1, 1].map((n) => (
              <Button
                variant="secondary"
                size="sm"
                key={n}
                disabled={!group[index + n]}
                onClick={() => edit(() => move(data, table, row, n))}
              >
                {n < 0 ? "↑ Move up" : "↓ Move down"}
              </Button>
            ))}
          </div>
        )}
      </div>
      <div className="grid min-w-0 gap-3 text-sm font-semibold sm:grid-cols-2">
        {fields[table]
          .split(" ")
          .filter(
            (k) =>
              table !== "media_assets" ||
              k === "slug" ||
              (row.asset_type === "image"
                ? k === "alt_text"
                : k === "transcript"),
          )
          .map((k) => field(k))}
        {config &&
          [
            ...Object.keys(configDefaults[String(row.exercise_type)] ?? {}),
            ...(row.exercise_type === "arrange_sentence" ? ["tokenAudio"] : []),
            "hint",
            "skillArea",
            "masteryKey",
            ...(owner?.lesson_kind === "standard" ? ["variantGroup"] : []),
            ...(row.exercise_type === "type_short_answer" ? ["keyboard"] : []),
            ...(row.exercise_type === "passage_comprehension"
              ? ["passageEnglish"]
              : []),
          ].map((k) => field(k, config))}
      </div>
      {table === "media_assets" && (
        <>
          <p className="text-muted">
            {label(String(row.asset_type))} ·{" "}
            {Math.ceil(Number(row.byte_size) / 1024)} KB
          </p>
          {row.storage_bucket === "public-media" &&
            (row.asset_type === "image" ? (
              // The file is stored in the project's public Storage bucket.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="max-h-60 max-w-full"
                alt={String(row.alt_text ?? "")}
                src={mediaUrl({
                  bucket: "public-media",
                  path: String(row.storage_path),
                })}
              />
            ) : (
              <audio
                className="max-w-full"
                controls
                preload="metadata"
                src={mediaUrl({
                  bucket: "public-media",
                  path: String(row.storage_path),
                })}
              />
            ))}
          <Button variant="secondary" onClick={replaceMedia}>
            Replace file
          </Button>
        </>
      )}
      {childTables.map((child) => {
        const rows = siblings(data, child, row.id);
        return (
          <section
            key={child}
            className="border-border grid gap-2 border-t pt-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">
                {label(child)} · {rows.length}
              </h3>
              {(!["stories", "assessments"].includes(child) ||
                !rows.length) && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => add(child, row)}
                >
                  + Add {label(child).toLowerCase()}
                </Button>
              )}
            </div>
            {rows.map((r, i) => {
              const ref = Object.keys(references).find(
                (k) => r[k] && k !== parent[child][1],
              );
              const linked =
                ref && data[references[ref]].find((v) => v.id === r[ref]);
              return (
                <button
                  key={i}
                  className="rounded-control bg-surface-subtle hover:bg-primary-soft flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-left"
                  onClick={() => select(child, r)}
                >
                  <span dir="auto" className="wrap-anywhere">
                    {title(r) === "Untitled" && linked
                      ? title(linked)
                      : title(r)}
                  </span>
                  <span className="text-primary text-sm">
                    {r.is_correct ? "Correct · " : ""}
                    {String(r.status ?? "")} ›
                  </span>
                </button>
              );
            })}
          </section>
        );
      })}
      {row.status != null && (
        <div className="border-border flex flex-wrap items-center gap-2 border-t pt-4">
          <span className="text-muted text-sm">
            On release · {String(row.status)}
          </span>
          <Button variant="secondary" onClick={() => visibility(false)}>
            {row.status === "published" ? "Unpublish" : "Mark for publishing"}
          </Button>
          {childTables.some((k) =>
            ["sections", "units", "lessons", "exercises"].includes(k),
          ) && (
            <Button variant="secondary" onClick={() => visibility(true)}>
              Include all children
            </Button>
          )}
        </div>
      )}
      <button
        className="text-danger min-h-11 justify-self-start font-semibold underline"
        onClick={remove}
      >
        Remove from draft
      </button>
    </Card>
  );
}
