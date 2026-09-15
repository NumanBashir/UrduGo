import { exerciseTypes, type Exercise } from "./exercise-contract";

// UI-only fixtures. These do not award XP or claim to be reviewed curriculum.
export const exerciseExamples: Exercise[] = exerciseTypes.map(
  (type, index) => ({
    id: `90000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    questionId: `91000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    type,
    promptUrdu: "یہ کتاب ہے۔",
    promptRomanUrdu: "Yeh kitaab hai.",
    promptEnglish:
      type === "arrange_sentence"
        ? "Build: This is a book."
        : type === "type_short_answer"
          ? "Write the Urdu word for book."
          : "Choose the answer that matches the prompt.",
    instructions: "Exercise preview — no progress is saved.",
    transcript: "یہ کتاب ہے۔",
    hint: "Look for the word kitaab.",
    isChallenge: false,
    romanSupportAllowed: true,
    config: {
      tokens: ["ہے۔", "یہ", "کتاب"],
      sentenceTemplate: "یہ ___ ہے۔",
      passageUrdu: "یہ علی ہے۔ علی کے پاس کتاب ہے۔",
      inputMode: "urdu",
      keyboard: undefined,
    },
    normalAudio: null,
    slowAudio: null,
    options: [
      {
        id: "92000000-0000-4000-8000-000000000001",
        urduText: "کتاب",
        romanUrdu: "kitaab",
        englishText: "Book",
        image:
          type === "choose_image"
            ? {
                bucket: "public-media",
                path: "preview-book.svg",
                alt: "A closed book",
                url: "/exercise-assets/book.svg",
              }
            : null,
      },
      {
        id: "92000000-0000-4000-8000-000000000002",
        urduText: "پانی",
        romanUrdu: "paani",
        englishText: "Water",
        image:
          type === "choose_image"
            ? {
                bucket: "public-media",
                path: "preview-water.svg",
                alt: "A glass of water",
                url: "/exercise-assets/water.svg",
              }
            : null,
      },
    ],
    leftItems: type.startsWith("match_")
      ? [
          { id: "book", text: "کتاب" },
          { id: "water", text: "پانی" },
        ]
      : [],
    rightItems: type.startsWith("match_")
      ? [
          {
            id: "water-match",
            text: type === "match_urdu_roman" ? "paani" : "Water",
          },
          {
            id: "book-match",
            text: type === "match_urdu_roman" ? "kitaab" : "Book",
          },
        ]
      : [],
  }),
);
