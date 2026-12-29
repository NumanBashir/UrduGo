import { describe, expect, it, vi, afterEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import lesson from "../../../docs/curriculum/fixtures/valid/lesson.json";
import section from "../../../docs/curriculum/fixtures/valid/section.json";
import {
  createRow,
  fields,
  move,
  stage,
  stageBranch,
  differences,
  removeRow,
  type Catalog,
} from "./catalog";
import { checkRelease } from "./validation";
import { planImport } from "./import";
import { inspectFile } from "./media";
import { Preview } from "./preview";
import { WorkspaceEditor } from "./workspace";

function seed() {
  const data: Catalog = Object.fromEntries(
    Object.keys(fields).map((k) => [k, []]),
  );
  const track = Object.assign(createRow(data, "tracks"), {
    slug: "urdu-foundations",
    title: "Foundations",
  });
  const s = Object.assign(createRow(data, "sections", track), {
    slug: "joining-letters",
    title: "Joining letters",
  });
  const u = Object.assign(createRow(data, "units", s), {
    slug: "start",
    title: "Start",
  });
  Object.assign(createRow(data, "letters"), {
    slug: "alif",
    status: "published",
  });
  Object.assign(createRow(data, "vocabulary_items"), {
    slug: "aam",
    status: "published",
  });
  Object.assign(createRow(data, "grammar_concepts"), {
    slug: "basic-word-order",
    status: "published",
  });
  for (const slug of [
    "alif-normal",
    "alif-story-segment-normal",
    "alif-story-segment-slow",
    "aam-normal",
    "aam-slow",
  ])
    Object.assign(createRow(data, "media_assets"), {
      slug,
      status: "published",
      asset_type: slug.endsWith("slow") ? "audio_slow" : "audio_normal",
    });
  return { data, unit: String(u.id) };
}
afterEach(() => vi.unstubAllGlobals());
describe("Curriculum administration", () => {
  it("previews a section with story, checkpoint and boss before staging it", () => {
    const { data } = seed();
    const plan = planImport(data, JSON.stringify(section), "");
    expect(data.lessons).toHaveLength(0);
    expect(plan.operation).toBe("bulk");
    expect(plan.data.assessments).toHaveLength(2);
    expect(plan.data.stories).toHaveLength(1);
    expect(plan.data.lessons.every((l) => l.status === "draft")).toBe(true);
    stageBranch(plan.data, "tracks", plan.data.tracks[0]);
    checkRelease(plan.data);
    expect(() => planImport(plan.data, JSON.stringify(section), "")).toThrow(
      /already exists/,
    );
  });
  it("updates by slug, preserves stable ids and shows before and after", () => {
    const { data, unit } = seed();
    const before = planImport(data, JSON.stringify(lesson), unit).data;
    stageBranch(before, "tracks", before.tracks[0]);
    const input = structuredClone(lesson);
    input.lesson.title = "Revised";
    const after = planImport(before, JSON.stringify(input), unit).data;
    expect(after.lessons[0].status).toBe("draft");
    for (const key of ["lessons", "exercises", "answer_options"])
      expect(after[key][0].id).toBe(before[key][0].id);
    expect(
      differences(before, after).find((d) => d.table === "lessons")?.changed,
    ).toContain("title");
    expect(before.lessons[0].status).toBe("published");
  });
  it("identifies invalid JSON paths and unresolved references", () => {
    const { data, unit } = seed();
    const input = structuredClone(lesson);
    input.lesson.exercises[0].difficulty = 25;
    expect(() => planImport(data, JSON.stringify(input), unit)).toThrow(
      /lesson.exercises.0.difficulty/,
    );
    data.media_assets = [];
    expect(() => planImport(data, JSON.stringify(lesson), unit)).toThrow(
      /alif-normal/,
    );
  });
  it("reorders siblings, stages ancestors and hides descendants", () => {
    const { data } = seed();
    const s = createRow(data, "sections", data.tracks[0]);
    move(data, "sections", s, -1);
    expect(s.sort_order).toBe(0);
    stage(data, "units", data.units[0], true);
    expect(data.tracks[0].status).toBe("published");
    expect(s.status).toBe("draft");
    stage(data, "tracks", data.tracks[0], false);
    expect(data.units[0].status).toBe("draft");
  });
  it("requires published media and protects referenced files", () => {
    const { data, unit } = seed();
    const copy = planImport(data, JSON.stringify(lesson), unit).data;
    stageBranch(copy, "tracks", copy.tracks[0]);
    checkRelease(copy);
    copy.media_assets[0].status = "draft";
    expect(() => checkRelease(copy)).toThrow(/published audio_normal/);
    expect(() => removeRow(copy, "media_assets", copy.media_assets[0])).toThrow(
      /references/,
    );
  });
  it("checks upload size, signature, kind and description", () => {
    const bytes = new Uint8Array([255, 216, 255, 1]);
    expect(inspectFile(bytes, "image/jpeg", "image", "Picture")).toBe("jpg");
    expect(() =>
      inspectFile(bytes, "audio/ogg", "audio_normal", "Transcript"),
    ).toThrow();
    expect(() =>
      inspectFile(bytes, "image/jpeg", "audio_slow", "Transcript"),
    ).toThrow();
    expect(() => inspectFile(bytes, "image/jpeg", "image", " ")).toThrow();
    expect(() =>
      inspectFile(new Uint8Array(10485761), "image/jpeg", "image", "Picture"),
    ).toThrow();
  });
  it("keeps local edits separate until save and reports a stale draft", async () => {
    const { data } = seed();
    const post = vi
      .fn()
      .mockResolvedValue(
        Response.json({ error: "Draft changed." }, { status: 400 }),
      );
    vi.stubGlobal("fetch", post);
    render(
      <WorkspaceEditor
        initial={{
          revision: 2,
          release: 1,
          catalog: data,
          history: [],
          reports: [],
        }}
      />,
    );
    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Edited" },
    });
    expect(data.tracks[0].title).toBe("Foundations");
    expect(screen.getByText("Review & publish")).toBeDisabled();
    fireEvent.click(screen.getByText("Save draft"));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Draft changed.",
    );
    expect(screen.getByLabelText("Title")).toHaveValue("Edited");
  });
});

it("rejects a wrong media type during import and hidden story audio on release", () => {
  const { data, unit } = seed();
  data.media_assets[0].asset_type = "image";
  expect(() => planImport(data, JSON.stringify(lesson), unit)).toThrow(
    /Wrong media type/,
  );
  const copy = planImport(data, JSON.stringify(section), "").data;
  stageBranch(copy, "tracks", copy.tracks[0]);
  copy.media_assets[1].status = "draft";
  expect(() => checkRelease(copy)).toThrow(/published audio_normal/);
});
it("renders an imported draft through the learner controls without exposing feedback or grading", () => {
  const { data, unit } = seed();
  const copy = planImport(data, JSON.stringify(lesson), unit).data;
  const post = vi.fn();
  vi.stubGlobal("fetch", post);
  render(<Preview data={copy} lesson={copy.lessons[0]} />);
  expect(
    screen.getByText("Which letter makes this sound?"),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByText("ا"));
  expect(screen.queryByText("This is Alif.")).toBeNull();
  expect(post).not.toHaveBeenCalled();
});
