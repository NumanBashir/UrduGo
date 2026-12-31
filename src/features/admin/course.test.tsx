import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import {
  exerciseImportSchema,
  sectionImportSchema,
} from "../curriculum/import-schema";
import bank from "../../../curriculum/assessment-items.json";
import {
  assessmentAdditions,
  assessmentOrder,
  build,
} from "../../../curriculum/build";
import { createRow, fields, type Catalog } from "./catalog";
import { planImport } from "./import";
import { Preview } from "./preview";
import { checkRelease } from "./validation";
import { workspaceCommand } from "./requests";
const source = readFileSync("curriculum/course.txt", "utf8");
const { batches, queue } = build(source);
function base() {
  const data: Catalog = Object.fromEntries(
    Object.keys(fields).map((k) => [k, []]),
  );
  const track = Object.assign(createRow(data, "tracks"), {
    slug: "urdu-foundations",
    status: "published",
  });
  Object.assign(createRow(data, "sections", track), {
    slug: "alphabet",
    status: "published",
  });
  return data;
}
const add = (data: Catalog, i: number) =>
  planImport(data, JSON.stringify(batches[i]), "").data;
it("protects the published path and rejects duplicate or out of order batches", () => {
  const data = base();
  const first = add(data, 0);
  expect(first.sections[0]).toEqual(data.sections[0]);
  expect(() => add(first, 0)).toThrow(/order/);
  expect(() => add(first, 2)).toThrow(/order/);
  expect(() => add(first, 5)).toThrow(/preceding/);
  expect(() => add(data, 5)).toThrow(/preceding/);
  first.units[0].title = "Edited";
  expect(add(first, 1).units[0].title).toBe("Edited");
  expect(data.units).toHaveLength(0);
});
it("shares mastery for repeated words and requires referenced illustrations", () => {
  const drafts = build(
    source,
    {},
    {
      book: "ug-book-v1",
      pen: "ug-pen-v1",
      paper: "ug-paper-v1",
      schoolbag: "ug-schoolbag-v1",
    },
  );
  const qs = drafts.batches.flatMap((b) =>
    b.section.units[0].lessons.flatMap((l) => l.exercises),
  );
  expect(qs.filter((q) => q.type === "choose_image")).toHaveLength(4);
  const repeated = qs.filter((q) => q.prompt.urdu === "دروازہ");
  expect(repeated.length).toBeGreaterThan(2);
  expect(new Set(repeated.map((q) => q.config.masteryKey)).size).toBe(1);
});
it("links both recordings only when provided", () => {
  const pair = { normalAudioMediaSlug: "normal", slowAudioMediaSlug: "slow" };
  const withAudio = build(
    source,
    Object.fromEntries(Object.keys(queue).map((k) => [k, pair])),
  );
  const audio = withAudio.batches
    .flatMap((b) => b.section.units[0].lessons.flatMap((l) => l.exercises))
    .filter((e) => e.type === "listen_choose");
  expect(audio.length).toBeGreaterThan(0);
  for (const e of audio) expect(e.prompt).toMatchObject(pair);
  expect(() =>
    planImport(base(), JSON.stringify(withAudio.batches[0]), ""),
  ).toThrow(/media_assets/);
});
it("imports and previews every draft through the admin pipeline", () => {
  let data = base();
  for (const [i, b] of batches.entries()) {
    const unit = b.section.units[0];
    for (const l of unit.lessons) {
      if (l.kind !== "story")
        expect(l.exercises.length).toBeGreaterThanOrEqual(8);
      for (const q of l.exercises) {
        const labels = q.answers.map((a) => a.urdu ?? a.romanUrdu ?? a.english);
        expect(new Set(labels).size).toBe(labels.length);
        expect(q.answers.filter((a) => a.correct)).toHaveLength(1);
        if (q.type === "arrange_sentence")
          expect(q.config.tokens.toSorted()).toEqual(
            q.answers[0].urdu?.split(" ").sort(),
          );
      }
    }
    data = add(data, i);
  }
  expect(data.tracks).toHaveLength(6);
  expect(data.sections.slice(1)).toHaveLength(15);
  expect(data.units).toHaveLength(51);
  expect(data.lessons).toHaveLength(259);
  expect(data.stories).toHaveLength(25);
  expect(data.assessments).toHaveLength(30);
  expect(data.exercises.every((e) => e.status === "draft")).toBe(true);
  const command = { command: "draft", revision: 1, payload: { catalog: data } };
  expect(Buffer.byteLength(JSON.stringify(command))).toBeLessThan(
    4 * 1024 * 1024,
  );
  workspaceCommand.parse(command);
  for (const exercise of data.exercises) {
    const lesson = data.lessons.find((l) => l.id === exercise.lesson_id)!;
    const html = renderToStaticMarkup(
      <Preview data={data} lesson={lesson} exercise={exercise} />,
    );
    expect(html).not.toContain("Finish the prompt");
    expect(html).not.toContain("Add a question");
  }
  for (const rows of Object.values(data))
    for (const row of rows)
      if (row.status === "draft") row.status = "published";
  checkRelease(data);
}, 30000);

it("keeps every applied lesson short and shows fresh combinations in its two rotating slots", () => {
  for (const { section } of batches) {
    const lessons = section.units[0].lessons;
    const application = lessons[3];
    const groups = application.exercises.filter((q) => q.config.variantGroup);
    expect(groups.map((q) => q.config.variantGroup)).toEqual([
      "apply-1",
      "apply-1",
      "apply-2",
      "apply-2",
    ]);
    expect(application.exercises.length - 2).toBe(lessons[2].exercises.length);
    for (const l of lessons.filter((l) => l !== application))
      expect(l.exercises.some((q) => q.config.variantGroup)).toBe(false);
  }
  const names = batches.find(
    (b) => b.section.units[0].slug === "names-and-places",
  )!;
  const fresh = names.section.units[0].lessons[3].exercises.filter(
    (q) => q.slug === "q-8" || q.slug === "q-9",
  );
  expect(fresh.map((q) => q.answers[0].urdu)).toEqual([
    "میرا نام سارا ہے",
    "میں کراچی سے ہوں",
  ]);
});
it("prevents rotation in graded assessments", () => {
  const copy = structuredClone(batches[4]);
  const boss = copy.section.units[0].lessons.at(-1)!;
  expect(boss.kind).toBe("boss");
  boss.exercises[0].config.variantGroup = "skip";
  expect(sectionImportSchema.safeParse(copy).success).toBe(false);
});

it("keeps all 32 tests solvable and mixes new tasks into the original order", () => {
  expect(Object.keys(bank)).toHaveLength(16);
  for (const section of Object.keys(bank)) {
    for (const kind of ["checkpoint", "boss"] as const) {
      const checkpoint = kind === "checkpoint";
      const start =
        section === "alphabet"
          ? checkpoint
            ? 2
            : 3
          : (section === "meet-the-urdu-alphabet" ? 10 : 8) +
            (checkpoint ? 0 : 2);
      const extra = assessmentAdditions(section, kind, start, 1, "reading");
      expect(extra).toHaveLength(kind === "boss" ? 6 : 4);
      const old = Array.from({ length: start }, (_, i) => String(i));
      const order = assessmentOrder(
        old,
        extra.map((q) => q.slug),
      );
      expect(order.filter((x) => old.includes(x))).toEqual(old);
      expect(new Set(order).size).toBe(start + extra.length);
      expect(order.at(-1)).toBe(extra.at(-1)?.slug);
      expect(extra[0].pairs).toHaveLength(3);
      expect(extra.some((q) => q.type === "type_short_answer")).toBe(true);
      for (const item of extra) {
        const q = exerciseImportSchema.parse(item);
        const correct = q.answers.filter((a) => a.correct);
        expect(correct).toHaveLength(1);
        const answer = correct[0].urdu ?? "";
        if (q.type === "type_short_answer") {
          for (const letter of answer)
            expect(q.config.keyboard).toContain(letter);
        } else if (q.type === "arrange_sentence") {
          expect(q.config.tokens).not.toEqual(answer.split(" "));
          expect([...(q.config.tokens ?? [])].sort()).toEqual(
            answer.split(" ").sort(),
          );
          expect(source).not.toContain(answer + "/");
        } else if (q.pairs) {
          expect(new Set(q.pairs.map((p) => p.left)).size).toBe(3);
          expect(new Set(q.pairs.map((p) => p.right)).size).toBe(3);
        } else {
          expect(
            q.type === "passage_comprehension" && q.config.passageUrdu,
          ).toBeTruthy();
          expect(new Set(q.answers.map((a) => a.english)).size).toBe(3);
        }
      }
    }
  }
});
