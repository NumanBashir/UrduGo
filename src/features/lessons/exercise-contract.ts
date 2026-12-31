import { z } from "zod";

export const exerciseTypes = [
  "choose_image",
  "match_urdu_english",
  "match_urdu_roman",
  "arrange_sentence",
  "select_missing_word",
  "listen_choose",
  "hear_word_select_meaning",
  "identify_letter_sound",
  "type_short_answer",
  "passage_comprehension",
] as const;
const media = z.object({
  path: z.string(),
  bucket: z.string(),
  url: z.string().optional(),
  transcript: z.string().nullable().optional(),
  alt: z.string().nullable().optional(),
});
export const exerciseSchema = z.object({
  id: z.uuid(),
  questionId: z.uuid(),
  type: z.enum(exerciseTypes),
  promptUrdu: z.string().nullable(),
  promptRomanUrdu: z.string().nullable(),
  promptEnglish: z.string().nullable(),
  instructions: z.string().nullable(),
  transcript: z.string().nullable(),
  hint: z.string().nullable(),
  isChallenge: z.boolean(),
  romanSupportAllowed: z.boolean(),
  config: z
    .object({
      tokens: z.array(z.string()).optional(),
      tokenAudio: z.record(z.string(), z.string()).optional(),
      sentenceTemplate: z.string().optional(),
      passageUrdu: z.string().optional(),
      passageEnglish: z.string().optional(),
      inputMode: z.enum(["urdu", "roman_urdu", "either"]).optional(),
      keyboard: z.array(z.string()).optional(),
    })
    .passthrough(),
  normalAudio: media.nullable(),
  slowAudio: media.nullable(),
  options: z
    .array(
      z.object({
        id: z.uuid(),
        urduText: z.string().nullable(),
        romanUrdu: z.string().nullable(),
        englishText: z.string().nullable(),
        image: media.nullable(),
      }),
    )
    .nullable()
    .transform((v) => v ?? []),
  leftItems: z
    .array(z.object({ id: z.string(), text: z.string() }))
    .nullable()
    .transform((v) => v ?? []),
  rightItems: z
    .array(z.object({ id: z.string(), text: z.string() }))
    .nullable()
    .transform((v) => v ?? []),
});
// Published alphabet lessons also use generic matching questions. In these
// prompts the transliteration is the answer, even when support is enabled.
export function isLetterQuestion(question: Exercise) {
  return (
    question.type === "identify_letter_sound" ||
    question.instructions === "Choose the letter name and sound." ||
    (question.type.startsWith("match_") &&
      /^\p{Script=Arabic}\p{M}*$/u.test(question.promptUrdu?.trim() ?? ""))
  );
}

export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseAnswer =
  { optionId: string } | { text: string } | { pairs: Record<string, string> };
export type ExerciseRendererProps = {
  exercise: Exercise;
  answer: ExerciseAnswer;
  onChange: (answer: ExerciseAnswer) => void;
  showRoman: boolean;
};

export function answerIsReady(exercise: Exercise, answer: ExerciseAnswer) {
  if ("text" in answer) return answer.text.trim().length > 0;
  if ("pairs" in answer)
    return (
      exercise.leftItems.length > 0 &&
      exercise.leftItems.every((item) => Boolean(answer.pairs[item.id]))
    );
  return Boolean(answer.optionId);
}
