import bank from "./assessment-items.json" with { type: "json" };
import { createHash } from "node:crypto";
import type {
  LessonImport,
  SectionImport,
} from "../src/features/curriculum/import-schema";

type Lesson = LessonImport["lesson"];
type Exercise = Lesson["exercises"][number];
type Phrase = {
  urdu: string;
  romanUrdu: string;
  english: string;
  variants: string[];
};
type Unit = {
  title: string;
  tip: string;
  items: Phrase[];
  challenges: (Phrase | { answer: string; context: string; clue: string })[];
  story?: string;
  lines: Phrase[];
  questions: string[][];
};
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
function phrase(line: string): Phrase {
  const [urdu, romanUrdu, english, ...variants] = line.split("/");
  if (!urdu || !romanUrdu || !english || !/\p{Script=Arabic}/u.test(urdu))
    throw Error(line);
  return { urdu, romanUrdu, english, variants };
}
function parse(source: string) {
  return source
    .trim()
    .split(/^# /m)
    .slice(1)
    .map((block) => {
      const [title, ...parts] = block.trim().split(/^@ /m);
      const units = parts.map((part) => {
        const [head, ...lines] = part.trim().split("\n");
        const [name, tip] = head.split(" | ");
        const unit: Unit = {
          title: name,
          tip,
          items: [],
          challenges: [],
          lines: [],
          questions: [],
        };
        for (const line of lines) {
          if (line.startsWith("+ "))
            unit.challenges.push(phrase(line.slice(2)));
          else if (line.startsWith("?+ ")) {
            const [answer, context, clue] = line.slice(3).split("/");
            if (!answer || !clue) throw Error(line);
            unit.challenges.push({ answer, context, clue });
          } else if (line.startsWith("! ")) unit.story = line.slice(2);
          else if (line.startsWith("? "))
            unit.questions.push(line.slice(2).split("|"));
          else (unit.story ? unit.lines : unit.items).push(phrase(line));
        }
        if (
          !tip ||
          unit.challenges.length !== 2 ||
          ![8, 10].includes(unit.items.length) ||
          (unit.story
            ? unit.lines.length < 2 || unit.questions.length < 2
            : unit.questions.length > 0)
        )
          throw Error(head);
        return unit;
      });
      return { title: title.trim(), units };
    });
}
const key = (value: string) =>
  createHash("sha256").update(value).digest("hex").slice(0, 16);
const id = (p: Phrase) => "ug-" + key(p.urdu + "|" + p.romanUrdu);
function mix<T>(items: T[], seed: string) {
  return items
    .map((item, i) => ({ item, rank: key(seed + i) }))
    .sort((a, b) => a.rank.localeCompare(b.rank))
    .map((x) => x.item);
}
type AssessmentKind = "checkpoint" | "boss";
type Skill = Lesson["skills"][number]["area"];

// The pilot uses the same item bank as the generated sections. Existing exercise
// slugs and answers are immutable so past attempts retain their original meaning.
export function assessmentAdditions(
  section: string,
  kind: AssessmentKind,
  start: number,
  difficulty: number,
  skillArea: Skill,
): Exercise[] {
  const rows = bank[section as keyof typeof bank];
  if (rows?.length !== 10)
    throw Error("Missing assessment items for " + section);
  const added = kind === "checkpoint" ? rows.slice(0, 4) : rows.slice(4);
  return added.map(([english, answer, ...options], i): Exercise => {
    const base = {
      slug: "apply-" + i,
      order: start + i,
      difficulty,
      prompt: { english },
    };
    const seed = section + "-" + kind + i;
    if (i === 0) {
      const pairs = [answer, ...options].map((pair) => {
        const [left, right] = pair.split("|");
        if (!left || !right) throw Error(pair);
        return { left, right };
      });
      return {
        ...base,
        type: "match_urdu_english",
        pairs,
        config: { skillArea, pairCount: pairs.length },
        answers: pairs.map((pair, order) => ({
          english: pair.right,
          order,
          correct: order === 0,
        })),
      };
    }
    if (options.length) {
      return {
        ...base,
        type: "passage_comprehension",
        config: { skillArea, passageUrdu: answer },
        answers: mix(options, seed).map((text, order) => ({
          english: text,
          order,
          correct: text === options[0],
        })),
      };
    }
    const words = answer.split(" ");
    const answers = [{ order: 0, correct: true, urdu: answer }];
    if (words.length > 1) {
      const tokens = mix(words, seed);
      if (tokens.join(" ") === answer) tokens.push(tokens.shift()!);
      return {
        ...base,
        type: "arrange_sentence",
        instructions: "Put the Urdu words in order.",
        config: { skillArea, tokens },
        answers,
      };
    }
    // Include every required key plus lookalikes. Never present them in answer order.
    const keys = [
      ...new Set(answer + "ابتپٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھءیے"),
    ];
    const keyboard = mix(
      keys.slice(0, Math.max(9, new Set(answer).size + 4)),
      seed,
    );
    return {
      ...base,
      type: "type_short_answer",
      instructions: "Use the Urdu keys below.",
      config: { skillArea, inputMode: "urdu", keyboard },
      answers,
    };
  });
}

export function assessmentOrder(existing: string[], extra: string[]) {
  // Space the application tasks throughout the test, ending on a fresh prompt.
  const result = [...existing];
  extra.forEach((slug, i) =>
    result.splice(
      Math.ceil(((i + 1) * existing.length) / extra.length) + i,
      0,
      slug,
    ),
  );
  return result;
}

type Recording = { normalAudioMediaSlug: string; slowAudioMediaSlug: string };
export function build(
  source: string,
  recordings: Record<string, Recording> = {},
  images: Record<string, string> = {},
) {
  const sections = parse(source);
  const batches: SectionImport[] = [];
  const queue = new Map<
    string,
    { urdu: string; romanUrdu: string; unit: string }
  >();
  sections.forEach(({ title, units }, index) => {
    const parallel = index >= 10;
    const trackSlug = parallel ? slug(title) : "urdu-foundations";
    const sectionSlug = "course-" + slug(title);
    const difficulty = [1, 1, 1, 2, 2, 2, 3, 3, 4, 5, 2, 3, 4, 4, 5][index];
    const alphabet = index === 0;
    const skill: "reading" | "vocabulary" | "grammar" =
      index < 3 ? "reading" : [5, 8].includes(index) ? "grammar" : "vocabulary";
    const pool = units.flatMap((u) => u.items);
    units.forEach((unit, order) => {
      const name = slug(unit.title);
      const prefix = sectionSlug + "-" + name;
      const previous = units[order - 1];
      const before =
        previous ??
        (!parallel
          ? sections[index - 1]?.units.at(-1)
          : sections[6].units.at(-1));
      const lessons: Lesson[] = [];
      const { items, tip } = unit;
      for (const p of [
        ...items,
        ...unit.lines,
        ...unit.challenges.filter((c) => "urdu" in c),
      ]) {
        if (!queue.has(id(p)))
          queue.set(id(p), {
            urdu: p.urdu,
            romanUrdu: p.romanUrdu,
            unit: prefix,
          });
      }
      function lesson(
        label: string,
        objective: string,
        exercises: Exercise[],
        kind: Lesson["kind"] = "standard",
      ) {
        const area = kind === "story" ? "comprehension" : skill;
        const result: Lesson = {
          slug: prefix + "-" + lessons.length,
          title: label,
          description: tip,
          objective,
          order: lessons.length,
          kind,
          difficulty,
          status: "draft",
          estimatedMinutes: kind === "story" ? 3 : 4,
          xpReward: kind === "boss" ? 25 : 10,
          skills: [{ area, weight: 100, primary: true }],
          letterSlugs: [],
          vocabularySlugs: [],
          newVocabularySlugs: [],
          grammarConceptSlugs: [],
          newGrammarConceptSlugs: [],
          exercises,
        };
        lessons.push(result);
        return result;
      }
      function exercise(
        p: Phrase,
        i: number,
        mode: "read" | "reverse" | "sound" | "write" | "build",
        group = items,
        assessed = false,
      ): Exercise {
        const base = { slug: "q-" + i, order: i, difficulty };
        const metadata = { skillArea: skill, masteryKey: id(p) };
        const seed = prefix + lessons.length + "-" + i;
        const feedback = p.urdu + " · " + p.romanUrdu + " · " + p.english;
        const tokens = p.urdu.split(" ");
        if (
          mode === "build" &&
          tokens.length > 1 &&
          skill === "grammar" &&
          i % 2 === 0
        ) {
          const position = tokens.length - 1;
          const word = tokens[position];
          const choices = [
            ...new Set([
              word,
              ...mix(group, seed).map((x) => x.urdu.split(" ").at(-1)!),
            ]),
          ].slice(0, 4);
          if (choices.length > 1)
            return {
              ...base,
              type: "select_missing_word",
              config: {
                ...metadata,
                sentenceTemplate: [...tokens.slice(0, position), "___"].join(
                  " ",
                ),
              },
              prompt: { english: p.english },
              instructions: "Complete the phrase.",
              answers: mix(choices, seed).map((urdu, order) => ({
                order,
                urdu,
                correct: urdu === word,
                feedback: tip,
              })),
            };
        }
        if (mode === "build" && tokens.length > 1) {
          const shuffled = mix(tokens, seed);
          if (shuffled.join(" ") === p.urdu) shuffled.reverse();
          return {
            ...base,
            type: "arrange_sentence",
            config: { ...metadata, tokens: shuffled },
            prompt: { english: p.english },
            instructions: "Put the Urdu words in order.",
            answers: [{ order: 0, correct: true, urdu: p.urdu, feedback }],
          };
        }
        if (mode === "write" || mode === "build") {
          const roman =
            (p.variants.length > 0 || (index > 0 && index < 3)) &&
            !/[ـَُِ]/u.test(p.urdu);
          return {
            ...base,
            type: "type_short_answer",
            config: { ...metadata, inputMode: roman ? "roman_urdu" : "urdu" },
            prompt: roman
              ? { urdu: p.urdu, english: p.english }
              : { english: p.english },
            instructions: roman
              ? "Write the reading in Roman Urdu."
              : "Type the Urdu you learned.",
            answers: [
              {
                order: 0,
                correct: true,
                ...(roman ? { romanUrdu: p.romanUrdu } : { urdu: p.urdu }),
                feedback,
              },
            ],
            acceptedAnswers: roman ? p.variants : [],
          };
        }
        const reverse = mode === "reverse";
        if (alphabet && !assessed && lessons.length === 3) {
          const pairs = mix(
            [
              p,
              ...mix(
                group.filter((x) => x !== p),
                seed,
              ).slice(0, 2),
            ],
            seed + "pairs",
          ).map((x) => ({ left: x.urdu, right: x.english }));
          return {
            ...base,
            type: "match_urdu_english",
            config: { skillArea: skill, pairCount: pairs.length },
            prompt: { english: "Match each letter to its name and sound." },
            pairs,
            answers: pairs.map((pair, order) => ({
              order,
              english: pair.right,
              correct: order === 0,
            })),
          };
        }
        const sound = mode === "sound";
        const field = reverse ? "urdu" : sound ? "romanUrdu" : "english";
        const others = mix(
          group.filter(
            (x) => x !== p && x[field] !== p[field] && x.urdu !== p.urdu,
          ),
          seed,
        );
        const options = mix(
          [
            p,
            ...others
              .filter(
                (x, j) => others.findIndex((y) => y[field] === x[field]) === j,
              )
              .slice(0, 3),
          ],
          seed + "options",
        );
        const audio = recordings[id(p)];
        if (
          mode === "read" &&
          !assessed &&
          options.every((x) => images[x.english])
        ) {
          return {
            ...base,
            type: "choose_image",
            prompt: { urdu: p.urdu, romanUrdu: p.romanUrdu, ...audio },
            instructions: "Choose the picture.",
            config: { ...metadata, promptMode: "text" },
            answers: options.map((x, order) => ({
              order,
              imageMediaSlug: images[x.english],
              english: x.english,
              correct: x === p,
              feedback,
            })),
          };
        }
        if (alphabet && mode === "read" && !assessed && audio)
          return {
            ...base,
            type: "identify_letter_sound",
            prompt: { urdu: p.urdu, ...audio },
            instructions: "Choose the name and sound.",
            config: { ...metadata, direction: "letter_to_sound" },
            answers: options.map((x, order) => ({
              order,
              english: x.english,
              correct: x === p,
              feedback,
            })),
          };
        const listen = audio && mode === "read" && index >= 7 && !assessed;
        const config = { ...metadata, pairCount: options.length };
        return {
          ...base,
          ...(listen
            ? {
                type: "listen_choose" as const,
                config: {
                  ...metadata,
                  skillArea: "listening" as const,
                  audioMode: "both" as const,
                },
              }
            : sound
              ? { type: "match_urdu_roman" as const, config }
              : { type: "match_urdu_english" as const, config }),
          prompt: reverse
            ? { english: p.english }
            : {
                urdu: p.urdu,
                ...(sound ? {} : { romanUrdu: p.romanUrdu }),
                ...audio,
              },
          instructions: reverse
            ? "Choose the Urdu."
            : sound
              ? "Choose the reading."
              : listen
                ? "Listen and choose the meaning."
                : alphabet
                  ? "Choose the letter name and sound."
                  : "Choose the meaning.",
          ...(!assessed && !sound ? { hint: tip } : {}),
          answers: options.map((x, order) => ({
            order,
            [field]: x[field],
            correct: x === p,
            ...(x === p ? { feedback } : assessed ? {} : { feedback: tip }),
          })),
        };
      }
      const half = items.length / 2;
      for (const [j, set] of [
        items.slice(0, half),
        items.slice(half),
      ].entries()) {
        const qs = set.map((p, i) => exercise(p, i, "read", set));
        qs[0].instructions = tip + " " + qs[0].instructions;
        qs.push(
          ...mix(set, prefix + j).map((p, i) =>
            exercise(p, i + half, "reverse", set),
          ),
        );
        lesson(
          unit.title + " · " + (j + 1),
          "Recognise " +
            set.map((p) => p.urdu).join("، ") +
            " and select each from its English clue.",
          qs,
        );
      }
      lesson(
        "Read without hints · " + unit.title,
        "Match the script to its reading.",
        mix(items, prefix).map((p, i) => exercise(p, i, "sound")),
      );
      // Preserve the first six (or eight) retrieval questions. The last two
      // slots each offer a new context and a familiar alternative on replay.
      const practice = mix(items, prefix + "apply").map((p, i) =>
        exercise(
          p,
          i,
          alphabet || /[ـَُِ]/u.test(p.urdu) ? "reverse" : "build",
        ),
      );
      const familiar = practice.splice(-2);
      unit.challenges.forEach((challenge, j) => {
        const variantGroup = "apply-" + (j + 1);
        let fresh: Exercise;
        if ("urdu" in challenge) {
          fresh = exercise(challenge, items.length + j, "build");
          fresh.instructions = "Try a new combination. " + fresh.instructions;
        } else {
          const target = items.find((p) => p.urdu === challenge.answer);
          if (!target) throw Error("Unknown letter or word in " + name);
          const choices = mix(
            [
              target,
              ...mix(
                items.filter((p) => p !== target),
                prefix + j,
              ).slice(0, 3),
            ],
            prefix + "letter" + j,
          );
          fresh = {
            slug: "q-" + (items.length + j),
            order: 0,
            difficulty,
            type: "match_urdu_english",
            config: {
              skillArea: "reading",
              masteryKey: id(target),
              pairCount: choices.length,
            },
            instructions: "Use the shape and the sound.",
            prompt: {
              english: challenge.clue,
              urdu: challenge.context || undefined,
            },
            answers: choices.map((x, order) => ({
              order,
              urdu: x.urdu,
              correct: x === target,
              feedback: tip,
            })),
          };
        }
        for (const candidate of [fresh, familiar[j]]) {
          candidate.config.variantGroup = variantGroup;
          candidate.order = practice.length;
          practice.push(candidate);
        }
      });
      lesson(
        "Use it · " + unit.title,
        alphabet
          ? "Connect each shape to its name and sound."
          : "Apply what you learned in a new context.",
        practice,
      );
      if (unit.story) {
        const passageUrdu = unit.lines.map((p) => p.urdu).join(" ");
        const qs = unit.questions.map(([english, ...options], i): Exercise => {
          if (options.length < 3 || new Set(options).size !== options.length)
            throw Error(english);
          return {
            slug: "detail-" + i,
            order: i,
            difficulty,
            type: "passage_comprehension",
            prompt: { english },
            config: { passageUrdu, skillArea: "comprehension" },
            answers: mix(options, english).map((answer, order) => ({
              order,
              english: answer,
              correct: answer === options[0],
            })),
          };
        });
        const l = lesson(
          unit.story,
          "Read the passage and answer both questions about its details.",
          qs,
          "story",
        );
        l.story = {
          slug: prefix + "-story",
          title: unit.story,
          segments: unit.lines.map(({ urdu, romanUrdu, english }, order) => ({
            urdu,
            romanUrdu,
            english,
            order,
            ...recordings[id(unit.lines[order])],
          })),
          comprehensionExerciseSlugs: qs.map((q) => q.slug),
        };
      }
      if (order === units.length - 1) {
        for (const kind of ["checkpoint", "boss"] as const) {
          const count = units.length === 5 ? 10 : 8;
          const sample = units.flatMap((u) =>
            mix(u.items, sectionSlug + slug(u.title)).slice(
              kind === "boss" ? 4 : 0,
              (kind === "boss" ? 4 : 0) + count / units.length,
            ),
          );
          const qs = mix(sample, kind).map((p, i) =>
            exercise(
              p,
              i,
              i % 2 ? "reverse" : kind === "boss" ? "sound" : "read",
              pool,
              true,
            ),
          );
          const extra = assessmentAdditions(
            slug(title),
            kind,
            qs.length,
            difficulty,
            skill,
          );
          const exerciseSlugs = assessmentOrder(
            qs.map((q) => q.slug),
            extra.map((q) => q.slug),
          );
          const l = lesson(
            title + " · " + kind,
            "Recall material from every unit in " + title + ".",
            [...qs, ...extra],
            kind,
          );
          l.estimatedMinutes = kind === "boss" ? 9 : 7;
          l.assessment = {
            slug: sectionSlug + "-" + kind,
            title: l.title,
            kind,
            maxLives: 3,
            passingPercentage: kind === "boss" ? 80 : 75,
            failureGuidance:
              "Review the items you missed in " + title + " and try again.",
            coverage: [
              {
                area: skill,
                minimumQuestions: exerciseSlugs.length,
                weight: 100,
              },
            ],
            exerciseSlugs,
          };
        }
      }
      batches.push({
        schemaVersion: 1,
        batch: {
          previousUnitSlug: previous ? slug(previous.title) : null,
          ...(parallel && !order ? { newTrackTitle: title } : {}),
          ...(!parallel && index && !order
            ? {
                previousSectionSlug:
                  "course-" + slug(sections[index - 1].title),
              }
            : {}),
        },
        section: {
          title,
          slug: sectionSlug,
          trackSlug,
          order: parallel ? 0 : index,
          status: "draft",
          units: [
            {
              slug: name,
              title: unit.title,
              order,
              description:
                (before
                  ? "Review " +
                    before.title +
                    " (" +
                    before.items
                      .slice(-2)
                      .map((p) => p.urdu)
                      .join("، ") +
                    "). "
                  : "No prior Urdu required. ") + tip,
              lessons,
            },
          ],
        },
      });
    });
  });
  return { batches, queue: Object.fromEntries(queue) };
}
