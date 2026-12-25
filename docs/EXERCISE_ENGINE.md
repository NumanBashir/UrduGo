# Phase 8 — exercise engine

## Review locally

The ordinary `npm run dev` uses `.env.local`, which currently points at hosted Supabase. Phase 8 migrations have been tested and applied **locally only**. Do not deploy these migrations independently of the new application: the old public submission RPC is replaced.

1. Start Docker Desktop.
2. Run `npm run db:start`, then `npx supabase migration up --local`. Neither command resets learner data.
3. Stop any existing development server and run `npm run dev:local`. This explicitly selects Docker Supabase without editing `.env.local`. Google is disabled for this isolated local backend; use email sign-in.
4. Open `http://localhost:3000/showcase/exercises`. Choose each of the ten formats. Test matching, sentence ordering/removing words, physical typing, the full/restricted Urdu keyboard, and keyboard-only navigation. This sandbox captures an answer but does not grade it or award XP.
5. For real grading, sign in with email. Open the local inbox at `http://127.0.0.1:54324`, finish onboarding, and start a path lesson. Try a wrong answer, continue, and confirm it returns later with one fewer life. Refresh midway to resume. Finish a standard lesson and check its final challenge.
6. Reveal Roman Urdu, hide it again, and answer: usage remains recorded. Use “Report a problem with this question” before or after answering, send a report, and confirm the success message. Reports are saved, not emailed; the admin inbox is Phase 11.
7. Run `npm run test`, `npm run db:test`, `npm run db:lint`, and `npm run test:e2e`. The database tests temporarily exercise every format and roll back their fixtures. Browser tests check every renderer at 375px, with reduced motion, labelled controls, and keyboard interaction. Automated semantics tests do not replace a manual VoiceOver review.

The existing starter curriculum does not yet contain reviewed image/audio assets or every new format. The sandbox previews the new controls; PostgreSQL integration tests verify all ten formats through real grading. Broad reviewed curriculum/media population is Phase 15.

## Contract and grading

`exercise-contract.ts` defines the server snapshot, renderer input, and answer union. Choice answers submit `{optionId}`, typed/sentence answers `{text}`, and matching answers `{pairs: {leftId: rightId}}`.

Every submission includes its **attempt-question ID**, not only an exercise ID. PostgreSQL locks the owned active attempt, rejects stale or duplicate turns, checks the answer, and calls the same lives/requeue/XP state machine. A wrong typed or matching answer does not require a fabricated incorrect choice row. `answer_events.submitted_answer` stores the input; `answer_option_id` is null for non-choice submissions.

Normalization uses NFKC, Arabic-to-Urdu kaf/yeh normalization, optional vowel-mark and punctuation removal, lowercase Roman text, and collapsed whitespace. It does not fuzzy-match different words. Urdu input mode does not accept an English translation. Authored alternatives live in protected `exercise_accepted_answers`, never in public exercise config.

Matching pairs live in protected `exercise_pairs`. Left/right identifiers are independent random UUIDs, so their relationship is not revealed by IDs. The snapshot returns separate lists. Direct learner access to answer-option rows is removed; the owned-attempt RPC releases only required display text and post-answer feedback.

Three prior unassisted correct answers to an exercise hide Roman support for that material. Standard lessons place their highest-difficulty published exercise last (authored order breaks ties), and remove hints and Roman support for that initial final challenge. Missed questions still return in the ordinary retry queue. This is a small Phase 8 rule, not the Phase 10 mastery algorithm.

## Authoring fields

- All formats: existing prompts/options/media plus optional `hint`. Store imported hints in `exercises.config.hint`.
- Matching: optional top-level `pairs: [{left, right}]`, matching `config.pairCount`; persist in `exercise_pairs`, not config. Legacy single-choice matching remains supported when no pair rows exist.
- Sentence: `config.tokens` is a shuffled list, including duplicate words when needed. Correct Urdu sentence goes in a protected correct answer option; alternatives go in `exercise_accepted_answers`. `config.tokenAudio` optionally maps zero-based token indices to reviewed HTTPS recording URLs.
- Typed: `config.inputMode` is `urdu`, `roman_urdu`, or `either`. Omit `config.keyboard` for the full keyboard; provide a character array for a beginner subset. Physical keyboards still work.
- Missing word: `config.sentenceTemplate` includes `___`.
- Passage: `config.passageUrdu`, optional `config.passageEnglish`.
- Images: option `image_asset_id` references published media with meaningful alt text. The sandbox's two bundled SVGs are UI fixtures, not production curriculum.
- Audio: `normal_audio_asset_id` and `slow_audio_asset_id` reference separately recorded, reviewed, published media. Both play at `playbackRate = 1`. Missing slow audio disables that control. Missing normal audio is explicitly labelled as a device-speech preview; it is not a reviewed recording. The device preview prefers Pakistani Urdu, then another Urdu voice. If speech fails or no Urdu voice is available, use Show transcript. Transcripts are expandable.

Private Storage assets receive short-lived URLs on the server. Broken recordings show a retry/error message. Word audio should use stable reviewed public-media URLs. No external audio or images have been uploaded in this phase.

The canonical JSON validator accepts the new optional authoring fields. Import persistence/editor work remains in Phase 11; privileged migrations or database tooling currently populate protected pair/alternative tables.

## Deployment

The original Phase 8 implementation was committed as `534f14f`. Verify hosted state before release. Hosted migrations must be coordinated with deployment of this code, because old clients call a retired RPC. Take the normal database backup, deploy the matching application/migrations in a maintenance window, then smoke-test email/Google sign-in, a completed lesson, and report submission. Do not reset the hosted database.
