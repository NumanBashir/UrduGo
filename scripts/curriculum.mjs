import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { artwork, svg } from "../curriculum/illustrations.mjs";
import { z } from "zod";
import { build } from "../curriculum/build.ts";
import { sectionImportSchema } from "../src/features/curriculum/import-schema.ts";

const args = process.argv.slice(2).filter((s) => s !== "--pictures");
const pictures = Object.fromEntries(
  Object.keys(artwork).map((k) => [k, "ug-" + k + "-v1"]),
);
const recordings = z
  .record(
    z.string(),
    z.strictObject({
      normalAudioMediaSlug: z.string().min(1),
      slowAudioMediaSlug: z.string().min(1),
    }),
  )
  .parse(args[0] ? JSON.parse(readFileSync(args[0], "utf8")) : {});
const { batches, queue } = build(
  readFileSync("curriculum/course.txt", "utf8"),
  recordings,
  process.argv.includes("--pictures") ? pictures : {},
);
const drafts = batches.map((batch) => sectionImportSchema.parse(batch));
for (const [id, pair] of Object.entries(recordings)) {
  if (!queue[id] || pair.normalAudioMediaSlug === pair.slowAudioMediaSlug)
    throw Error("Check recording pair " + id);
}
const dir = "curriculum/generated";
mkdirSync(dir, { recursive: true });
const save = (name, data) =>
  writeFileSync(
    dir + "/" + name + ".json",
    JSON.stringify(data, null, 2) + "\n",
  );
const review = drafts.map(({ section }, i) => {
  const unit = section.units[0];
  const file = String(i + 1).padStart(2, "0") + "-" + unit.slug;
  save(file, drafts[i]);
  return {
    file,
    track: section.trackSlug,
    section: section.title,
    unit: unit.title,
    prerequisites: unit.description,
    review: [
      "academic-urdu",
      "formal-urdu",
      "islamic-urdu",
      "course-advanced-and-specialised-urdu",
    ].includes(
      section.trackSlug === "urdu-foundations"
        ? section.slug
        : section.trackSlug,
    )
      ? "language and subject specialists"
      : "Urdu educator",
  };
});
save("review", review);
save("recordings", queue);
const lessons = drafts.flatMap((d) => d.section.units[0].lessons);
console.log({
  units: drafts.length,
  lessons: lessons.length,
  stories: lessons.filter((l) => l.story).length,
  questions: lessons.flatMap((l) => l.exercises).length,
  recordingPairsNeeded:
    Object.keys(queue).length - Object.keys(recordings).length,
});

const rights = [];
for (const [word, [alt, body]] of Object.entries(artwork)) {
  const slug = pictures[word];
  await sharp(svg(body))
    .png()
    .toFile(dir + "/" + slug + ".png");
  rights.push({
    slug,
    alt,
    source: "UrduGo original vector, curriculum/illustrations.mjs",
    review: "pending",
  });
}
save("illustrations", rights);

// This review copy contains answer keys. Keep it outside public and Next assets.
function escapeText(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
function line({ urdu, romanUrdu, english }) {
  return `<div><b lang="ur" dir="rtl">${escapeText(urdu)}</b> <i>${escapeText(romanUrdu)}</i> ${escapeText(english)}</div>`;
}
const pages = drafts.map(({ section }, i) => {
  const unit = section.units[0];
  return `<details><summary>${i + 1} · ${escapeText(unit.title)}</summary>
 <p>${escapeText(unit.description)}</p><a download href="./${review[i].file}.json">Unit JSON</a>
 ${unit.lessons
   .map(
     (l) => `<details><summary>${escapeText(l.title)}</summary>
 <p>${escapeText(l.objective)}</p>
 ${l.story?.segments.map(line).join("") ?? ""}
 ${(l.assessment
   ? l.assessment.exerciseSlugs.map((slug) =>
       l.exercises.find((q) => q.slug === slug),
     )
   : l.exercises
 )
   .map(
     (
       q,
     ) => `<article>${q.config.variantGroup ? "<strong>Rotating question " + escapeText(q.config.variantGroup) + "</strong><br>" : ""}${escapeText(q.instructions)}${line(q.prompt)}
 <b lang="ur" dir="rtl">${escapeText(q.config.passageUrdu ?? q.config.sentenceTemplate ?? q.config.tokens?.join(" · "))}</b>
 ${q.pairs ? q.pairs.map((p) => line({ urdu: p.left, english: p.right })).join("") : q.answers.map((a) => `<div class="answer">${a.correct ? "✓" : ""}${line(a)}</div>`).join("")}
 ${escapeText(q.acceptedAnswers?.join(", "))}</article>`,
   )
   .join("")}</details>`,
   )
   .join("")}</details>`;
});
writeFileSync(
  dir + "/review.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>UrduGo · Course review</title>
<style>body{background:#f4f7ee;color:#15382e;max-width:48rem;margin:auto;padding:1rem;font:1rem/1.6 system-ui}summary,a{cursor:pointer;color:#115e47;font-weight:650;padding:.75rem;display:block}summary{display:list-item}details{border-radius:1rem;background:white;padding:.25rem .75rem;margin:.5rem 0}details details{background:#f4f7ee}article{padding:1rem;margin:1rem 0;background:white;border-radius:.75rem}b{font:1.55rem/2.1 serif}i{color:#785217}.answer{display:flex;gap:.5rem;border-top:1px solid #dfe7dd;align-items:center;padding:.3rem}</style>
<h1>UrduGo · Draft review</h1><p>Private copy with answers. Open a unit and a lesson to check the script, reading and choices. Questions with pairs show the intended matches. Each rotating group contributes one question per attempt.</p>
${pages.map((page, i) => (drafts[i].section.units[0].order === 0 ? "<h2>" + escapeText(drafts[i].section.title) + "</h2>" : "") + page).join("")}</html>`,
);
