"use client";
import { useEffect, useState } from "react";
import { Button, Card } from "@/components/ui";
import {
  createRow,
  differences,
  label,
  library,
  parent,
  removeRow,
  siblings,
  stage,
  stageBranch,
  title,
  tree,
  type Catalog,
  type Row,
  type Workspace,
  type PickRow,
} from "./catalog";
import { RecordEditor, input } from "./editor";
import { Preview } from "./preview";
import { usePanel } from "./navigation";
import { inspectFile } from "./media";

async function request<T>(
  command: string,
  revision: number,
  payload: Row | FormData = {},
): Promise<T> {
  const response = await fetch("/admin/api", {
    method: "POST",
    ...(payload instanceof FormData
      ? { body: payload }
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ command, revision, payload }),
        }),
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw Error("Check your admin session and reload.");
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}

function LessonPicker({ data, preferred }: { data: Catalog; preferred?: Row }) {
  const [id, setId] = useState(String(preferred?.id ?? data.lessons[0]?.id));
  const lesson = data.lessons.find((r) => r.id === id);
  return (
    lesson && (
      <div className="grid min-w-0 gap-4">
        <label>
          Preview lesson
          <select
            className={input}
            value={id}
            onChange={(event) => setId(event.target.value)}
          >
            {data.lessons.map((r) => (
              <option key={String(r.id)} value={String(r.id)}>
                {title(r)} · {String(r.slug)}
              </option>
            ))}
          </select>
        </label>
        <Preview key={id} data={data} lesson={lesson} />
      </div>
    )
  );
}

async function upload(form: FormData) {
  const file = form.get("file") as File;
  if (file.size > 10485760) throw Error("Maximum upload size is 10 MB.");
  const bytes = await file.arrayBuffer();
  inspectFile(
    new Uint8Array(bytes),
    file.type,
    String(form.get("kind")),
    String(form.get("description")),
  );
  if (form.get("kind") === "image") {
    const bitmap = await createImageBitmap(file);
    form.set("width", String(bitmap.width));
    form.set("height", String(bitmap.height));
    bitmap.close();
  } else {
    const context = new AudioContext();
    try {
      const buffer = await context.decodeAudioData(bytes);
      form.set("duration", String(Math.round(buffer.duration * 1000)));
    } finally {
      await context.close();
    }
  }
  return request<Row>("upload", 0, form);
}
function download(data: Catalog, revision: number) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  link.download = "urdugo-revision-" + revision + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function WorkspaceEditor({ initial }: { initial: Workspace }) {
  const [state, setState] = useState(initial);
  const [data, setData] = useState(() => structuredClone(initial.catalog));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pick, setPick] = useState<PickRow>({ table: "tracks", index: 0 });
  const [category, setCategory] = useState(library[0]);
  const [preview, setPreview] = useState(false);
  const [fileTarget, setFileTarget] = useState<Row | null>();
  const [fileName, setFileName] = useState("Pasted JSON");
  const [source, setSource] = useState("");
  const [unit, setUnit] = useState("");
  const [plan, setPlan] = useState<{ catalog: Catalog; changes: string[] }>();
  const [version, setVersion] = useState<{
    catalog: Catalog;
    revision: number;
  }>();
  const panel = usePanel();
  const inLibrary = panel === "library";
  let root = pick.table;
  while (parent[root]) root = parent[root][0];
  const table = (inLibrary ? root === category : root === "tracks")
    ? pick.table
    : inLibrary
      ? category
      : "tracks";
  const row = data[table][table === pick.table ? pick.index : 0];
  const lesson =
    table === "lessons"
      ? row
      : row?.lesson_id
        ? data.lessons.find((r) => r.id === row.lesson_id)
        : undefined;
  const changes = version ? differences(version.catalog, data) : [];
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function fail(e: unknown) {
    setError(
      e instanceof Error ? e.message : "Unable to complete this action.",
    );
    setMessage("");
  }
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  }
  function commit(command: string, payload: Row, success: string) {
    if (dirty && command !== "draft") {
      fail(Error("Save your draft first."));
      return;
    }
    void run(async () => {
      await request(command, state.revision, payload);
      const next = await request<Workspace>("read", 0);
      setState(next);
      setData(structuredClone(next.catalog));
      setDirty(false);
      setVersion(undefined);
      setPlan(undefined);
      setPreview(false);
      setFileTarget(undefined);
      if (command !== "draft") setPick({ table: "tracks", index: 0 });
      if (command === "import") {
        setSource("");
        location.hash = "curriculum";
      }
      setMessage(success);
    });
  }
  function edit(change: () => void) {
    try {
      change();
      setData({ ...data });
      setDirty(true);
      setPlan(undefined);
      setMessage("");
      setError("");
    } catch (e) {
      fail(e);
    }
  }
  function select(key: string, item: Row) {
    setPick({ table: key, index: data[key].indexOf(item) });
    setPreview(false);
    setFileTarget(undefined);
  }
  function add(key: string, owner?: Row) {
    if (key === "media_assets") {
      setFileTarget(null);
      return;
    }
    edit(() => {
      const item = createRow(data, key, owner);
      if (key === "lessons") createRow(data, "lesson_skills", item);
      select(key, item);
    });
  }
  function branch(key: string, owner?: Row): React.ReactNode {
    const child = tree[tree.indexOf(key) + 1];
    return siblings(data, key, owner?.id).map((item) => (
      <div key={String(item.id)}>
        <button
          aria-current={row === item ? "true" : undefined}
          className="hover:bg-primary-soft aria-current:bg-brand-950 rounded-control flex min-h-11 w-full items-center justify-between gap-2 px-2 text-left text-sm aria-current:text-white"
          onClick={() => select(key, item)}
        >
          <span dir="auto" className="wrap-anywhere">
            {title(item)}
          </span>
          <small>{item.status === "published" ? "On release" : "Draft"}</small>
        </button>
        {child && tree.includes(key) && (
          <div className="border-border ml-2 border-l pl-1">
            {branch(child, item)}
          </div>
        )}
      </div>
    ));
  }
  function compare(revision: number) {
    void run(async () => {
      const catalog = await request<Catalog>("version", revision);
      setVersion({ catalog, revision });
      location.hash = "versions";
    });
  }
  const reports = state.reports.filter((r) => !r.resolution).length;
  return (
    <fieldset disabled={busy} className="grid min-w-0 gap-5 wrap-anywhere">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-primary text-sm font-bold">
            Live v{state.release} ·{" "}
            {dirty ? "Unsaved changes" : "Saved v" + state.revision}
          </p>
          <h1 className="text-3xl font-bold">{label(panel)}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            disabled={!dirty}
            onClick={() =>
              commit(
                "draft",
                { catalog: data, note: "Manual edit" },
                "Draft saved. Learners still see the live version.",
              )
            }
          >
            Save draft
          </Button>
          <Button disabled={dirty} onClick={() => compare(state.release)}>
            Review &amp; publish
          </Button>
        </div>
      </header>
      <div className="text-muted flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span>{data.tracks.length} tracks</span>
        <span>{data.lessons.length} lessons</span>
        <span>{data.exercises.length} exercises</span>
        <a className="text-primary font-bold underline" href="#reports">
          {reports} open reports
        </a>
      </div>
      {busy && <p role="status">Working…</p>}
      {error && (
        <p
          className="text-danger bg-surface rounded-control p-4 whitespace-pre-line"
          role="alert"
        >
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-primary">
          {message}
        </p>
      )}
      {dirty && (
        <p className="text-muted text-sm">
          Save your changes before importing, publishing, restoring or resolving
          reports.
        </p>
      )}
      {panel === "reports" ? (
        <>
          {!state.reports.length && <Card>No reports yet.</Card>}
          {state.reports.map((r) => {
            const exercise = data.exercises.find((e) => e.id === r.exercise);
            return (
              <Card key={r.id} className="grid gap-3">
                <p className="text-muted text-sm">
                  {r.resolution ? "Resolved" : "Open"} · {r.date.slice(0, 10)}
                </p>
                <h2 className="text-heading">{label(r.reason)}</h2>
                <p dir="auto">{r.details}</p>
                {exercise && (
                  <button
                    className="text-primary justify-self-start underline"
                    onClick={() => {
                      select("exercises", exercise);
                      location.hash = "curriculum";
                    }}
                  >
                    Edit {title(exercise)}
                  </button>
                )}
                {r.resolution ? (
                  <>
                    <p>{r.resolution}</p>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        commit("reopen", { id: r.id }, "Report reopened.")
                      }
                    >
                      Reopen
                    </Button>
                  </>
                ) : (
                  <form
                    className="grid gap-2"
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      commit(
                        "resolve",
                        {
                          id: r.id,
                          resolution: new FormData(ev.currentTarget).get(
                            "resolution",
                          ),
                        },
                        "Report resolved.",
                      );
                    }}
                  >
                    <label>
                      Resolution note
                      <input
                        className={input}
                        name="resolution"
                        required
                        maxLength={1000}
                      />
                    </label>
                    <Button type="submit">Resolve</Button>
                  </form>
                )}
              </Card>
            );
          })}
        </>
      ) : panel === "import" ? (
        <>
          <Card className="grid gap-4">
            <h2 className="text-heading">Add a section or update a lesson</h2>
            <p>
              Lesson slugs match within a unit. Omitted questions become drafts.
              Section and unit batch imports create a backup first. Upload
              numbered unit files in order.
            </p>
            <label>
              Destination unit for a single lesson
              <select
                className={input}
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value);
                  setPlan(undefined);
                }}
              >
                <option value="">Use the section’s track</option>
                {data.units.map((u) => (
                  <option key={String(u.id)} value={String(u.id)}>
                    {title(
                      data.sections.find((s) => s.id === u.section_id) ?? {},
                    )}{" "}
                    / {title(u)}
                  </option>
                ))}
              </select>
            </label>
            <input
              aria-label="JSON file"
              type="file"
              accept=".json,application/json"
              className={input}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file)
                  void run(async () => {
                    setPlan(undefined);
                    setFileName(file.name);
                    setSource(await file.text());
                  });
              }}
            />
            <label>
              Curriculum JSON
              <textarea
                className={input + " min-h-64 font-mono text-sm"}
                value={source}
                onChange={(e) => {
                  setPlan(undefined);
                  setFileName("Pasted JSON");
                  setSource(e.target.value);
                }}
              />
            </label>
            <Button
              disabled={dirty || !source}
              onClick={() =>
                run(async () =>
                  setPlan(
                    await request("preview", state.revision, {
                      source,
                      unit,
                      file: fileName,
                    }),
                  ),
                )
              }
            >
              Validate and preview
            </Button>
          </Card>
          {!!state.imports?.length && (
            <details className="rounded-control bg-surface p-4">
              <summary>Recent import results</summary>
              {state.imports.map((entry) => (
                <details key={entry.id} className="mt-3">
                  <summary>
                    {entry.created_at.slice(0, 10)} · {entry.source_name} ·{" "}
                    {entry.result}
                    {entry.revision ? " v" + entry.revision : ""}
                  </summary>
                  {entry.details.map((line, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {line}
                    </p>
                  ))}
                </details>
              ))}
            </details>
          )}
          {plan && (
            <>
              <Card className="grid gap-3">
                <h2 className="text-heading">Proposed changes</h2>
                {plan.changes.map((c, i) => (
                  <p key={i}>{c}</p>
                ))}
                <Button
                  onClick={() =>
                    commit(
                      "import",
                      { source, unit, file: fileName },
                      "Imported as draft. Check visibility before publishing.",
                    )
                  }
                >
                  Import as draft
                </Button>
              </Card>
              <LessonPicker
                data={plan.catalog}
                preferred={
                  differences(data, plan.catalog).find(
                    (c) => c.table === "lessons",
                  )?.b
                }
              />
            </>
          )}
        </>
      ) : panel === "versions" ? (
        <>
          <Card className="grid gap-3">
            <h2 className="text-heading">Compare with your draft</h2>
            <div className="grid max-h-72 overflow-auto">
              {state.history.map((h) => (
                <button
                  key={h.revision}
                  className="border-border hover:bg-primary-soft aria-current:bg-primary-soft border-b py-3 text-left"
                  aria-current={
                    version?.revision === h.revision ? "true" : undefined
                  }
                  onClick={() => compare(h.revision)}
                >
                  <strong>
                    v{h.revision} · {label(h.operation)} ·{" "}
                    {h.saved_at.slice(0, 10)}
                  </strong>
                  <p>{h.note}</p>
                </button>
              ))}
            </div>
          </Card>
          {version && (
            <>
              <Card className="grid gap-4">
                <h2 className="text-heading">
                  v{version.revision} → draft · {changes.length} changes
                </h2>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => download(version.catalog, version.revision)}
                  >
                    Export v{version.revision}
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={dirty || state.revision === version.revision}
                    onClick={() => {
                      if (
                        confirm("Restore this version as a new shared draft?")
                      )
                        commit(
                          "restore",
                          {
                            revision: version.revision,
                            note: "Restored v" + version.revision,
                          },
                          "Restored as draft.",
                        );
                    }}
                  >
                    Restore as draft
                  </Button>
                  {version.revision === state.release && (
                    <Button
                      disabled={dirty || !changes.length}
                      onClick={() => {
                        if (
                          confirm(
                            "Publish all reviewed changes? Items marked draft will be hidden.",
                          )
                        )
                          commit(
                            "release",
                            { note: changes.length + " record changes" },
                            "Published successfully.",
                          );
                      }}
                    >
                      Publish changes
                    </Button>
                  )}
                </div>
                {changes.map((c, i) => (
                  <details key={i}>
                    <summary>
                      {!c.a ? "Add" : !c.b ? "Remove" : "Edit"} ·{" "}
                      {label(c.table)} · {c.name}
                    </summary>
                    {c.changed.map((k) => (
                      <p dir="auto" key={k}>
                        <strong>{label(k)}</strong>{" "}
                        {JSON.stringify(c.a?.[k] ?? null)} →{" "}
                        {JSON.stringify(c.b?.[k] ?? null)}
                      </p>
                    ))}
                  </details>
                ))}
              </Card>
              <LessonPicker key={version.revision} data={version.catalog} />
            </>
          )}
        </>
      ) : (
        <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(15rem,1fr)_2fr]">
          <Card className="grid min-w-0 gap-3">
            {inLibrary ? (
              <select
                aria-label="Collection"
                value={category}
                className={input}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPick({ table: e.target.value, index: 0 });
                  setFileTarget(undefined);
                }}
              >
                {library.map((k) => (
                  <option key={k} value={k}>
                    {label(k)}
                  </option>
                ))}
              </select>
            ) : (
              <h2 className="font-bold">Learning paths</h2>
            )}
            <div className="max-h-64 overflow-auto lg:max-h-[65vh]">
              {branch(inLibrary ? category : "tracks")}
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => add(inLibrary ? category : "tracks")}
            >
              {inLibrary
                ? category === "media_assets"
                  ? "Upload media"
                  : "+ New item"
                : "+ New track"}
            </Button>
          </Card>
          <div className="grid min-w-0 gap-3">
            {inLibrary && fileTarget !== undefined ? (
              <Card>
                <form
                  className="grid gap-4"
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    const form = new FormData(ev.currentTarget);
                    void run(async () => {
                      const meta = await upload(form);
                      edit(() => {
                        const target =
                          fileTarget ?? createRow(data, "media_assets");
                        Object.assign(target, meta, { slug: form.get("slug") });
                        select("media_assets", target);
                      });
                    });
                  }}
                >
                  <p>
                    Files have public URLs immediately. Replacements keep
                    previous files for version restore.
                  </p>
                  <label>
                    Slug
                    <input
                      className={input}
                      required
                      name="slug"
                      defaultValue={String(fileTarget?.slug ?? "")}
                    />
                  </label>
                  <label>
                    Media type
                    <select className={input} name="kind">
                      {(fileTarget
                        ? [String(fileTarget.asset_type)]
                        : ["image", "audio_normal", "audio_slow"]
                      ).map((k) => (
                        <option key={k} value={k}>
                          {label(k)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    File · up to 10 MB
                    <input
                      className={input}
                      required
                      name="file"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,.mp3,.ogg,.wav"
                    />
                  </label>
                  <label>
                    Image alt text or audio transcript
                    <textarea
                      dir="auto"
                      className={input}
                      name="description"
                      required
                    />
                  </label>
                  <Button type="submit">Upload file</Button>
                  <Button
                    variant="secondary"
                    onClick={() => setFileTarget(undefined)}
                  >
                    Cancel
                  </Button>
                </form>
              </Card>
            ) : row ? (
              <>
                {lesson && (
                  <Button
                    variant="secondary"
                    onClick={() => setPreview(!preview)}
                  >
                    {preview ? "Back to editor" : "Learner preview"}
                  </Button>
                )}
                {preview && lesson ? (
                  <Preview
                    data={data}
                    lesson={lesson}
                    exercise={table === "exercises" ? row : undefined}
                  />
                ) : (
                  <RecordEditor
                    key={table + pick.index + state.revision}
                    {...{ table, row, data, edit, select, add }}
                    replaceMedia={() => setFileTarget(row)}
                    visibility={(all) =>
                      edit(() =>
                        all
                          ? stageBranch(data, table, row)
                          : stage(data, table, row, row.status !== "published"),
                      )
                    }
                    remove={() => {
                      if (confirm("Remove this record from the draft?"))
                        edit(() => {
                          removeRow(data, table, row);
                          setPick({
                            table: inLibrary ? category : "tracks",
                            index: 0,
                          });
                        });
                    }}
                  />
                )}
              </>
            ) : (
              <Card>Select a record or create one to begin.</Card>
            )}
          </div>
        </div>
      )}
    </fieldset>
  );
}
