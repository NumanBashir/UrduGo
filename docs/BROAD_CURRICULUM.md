# Broad curriculum • editorial guide

Phase 15 is in draft. These proposed standards and the language content await human approval. The editor does not certify reviewers or enforce the editorial checklist.

## Review locally

Run `npm run curriculum` with the project Node version. Open `curriculum/generated/review.html` in a browser. Expand any unit and lesson to inspect the script, reading, English, choices and answer key. This private proof copy needs no login, database or speech service. Keep it outside public assets. Generation replaces the local output, so store notes separately.

The source is `curriculum/course.txt`. A heading starts a section, an @ line gives the unit title and teaching note separated by a vertical bar, and each following line gives Urdu / preferred Roman / meaning / optional accepted readings. A ! line starts a story with translated lines. Each ? line contains a question, its answer and two distractors separated by vertical bars. Use an observable verb, a specific language target and a task a reviewer can check. Teach a concrete example, explain the pattern briefly, then require independent application. Check the vocabulary in the previous unit and explicitly teach unfamiliar story words before publication.

A unit contains two guided sets, reading practice and application. Standard lessons have eight or ten questions. Short stories add two comprehension checks. Each section ends with a checkpoint and a separate boss sampling all units. The ten new core sections follow the existing two pilot sections on Urdu Foundations to preserve IDs and progress. Five optional tracks each need a separate section under the existing path model. This gives 15 new section records for ten core stages and five parallel starters. Optional tracks follow the existing shared foundation unlock rule. Check the effect on learners already past the pilot before publishing a longer foundation.

## Language and media review

- Prefer accessible Pakistani Urdu. Show aa, ee and oo for long vowels, T, D and R for retroflex sounds, sh and ch for ش and چ, and h following a stop for aspiration. Keep familiar names readable. Use main for I and mein for in. Roman spelling can be ambiguous. Never grade contrasts on case or short-vowel marks alone because the server normalises them. Use visual alternatives for those contrasts. Add only item-specific spelling variants that preserve meaning and register. Review alternate word orders for sentence tasks before release.
- The recording queue in `generated/recordings.json` deduplicates identical script and readings. Record a natural and a separately spoken slow take, preserving vowel length, aspiration and stress. Say the name and model the sound for letters. Keep speaker consent, reuse rights, reviewer, approval date and take version with the source files. A second fluent speaker checks both takes against the transcript on a phone. Reject clipping, noise and missing syllables. No cloud speech provider is configured.
- Upload both approved files with transcripts using Admin Media. Name slugs after the queue key followed by -normal-v1 or -slow-v1. Pass a JSON map keyed by the recording ID with normalAudioMediaSlug and slowAudioMediaSlug fields to `npm run curriculum -- approved.json`. Check that both slugs resolve to distinct assets of the right type. Text questions remain available while recordings are missing. Linked takes add playback, letter practice and listening choices in later sections.
- Use one recognisable object on a pale background with a dark outline and no embedded words. The four original 512 px PNGs and `generated/illustrations.json` come from `curriculum/illustrations.mjs`. Verify rights, contrast, alt text and legibility at 96 px. Track author, permission, scope, revision and reviewer before reuse. Upload all four approved images with the listed slugs before using `npm run curriculum -- --pictures` or `npm run curriculum -- approved.json --pictures`.
- A qualified Urdu educator checks script, pronunciation, translations, gender, politeness, distractors, prerequisite load and progression. Require an independent subject reviewer for advanced, formal and academic batches. Islamic material requires a qualified Islamic studies reviewer as well as a language reviewer. Keep community vocabulary descriptive. Verify any future quotation against its source and rights before inclusion. Re-review changed content and media.

## One unit per release cycle

1. Use `generated/review.json` to identify the next file and required reviewers. Record unit, source revision, reviewer names and dates, issues, corrections, audio and image approval in a private review log. Do not edit generated files as the source of truth.
2. Run `npm test -- src/features/admin/course.test.tsx`. With local Supabase running, start `npm run dev:local`. Sign in as a local admin and open [Import JSON](http://localhost:3000/admin#import). Upload `01-first-shapes.json` from the generated directory, validate, inspect each exercise, then import as draft. Each numbered file creates a backup. A repeat upload is refused. Use the editor or a single-lesson envelope for corrections.
3. Review visibility and the complete proposed release diff. Use a disposable local environment to publish for learner testing. Complete the unit on a phone, including wrong answers, retries, Roman reveal, audio at both speeds, story questions, checkpoint skipping and boss locks where applicable. Record device and result. Fix issues and repeat.
4. Only after approval, publish the reviewed changes in the intended environment. Record the backup and release revisions. Check reports, wrong-answer patterns and exits in Admin Analytics before advancing. With no learner evidence, keep the observation step open. Restore a known revision if needed and verify progress is intact.

## Phase 15.5 challenge authoring

Each unit includes two new situations. A line beginning with `+ ` gives a fresh Urdu phrase, Roman reading and English prompt separated by slashes. Use familiar vocabulary in a new combination. For early script work, `?+ ` gives the existing answer shape, an optional context word and a clue separated by slashes. Check that the context does not give away the answer. These are authored examples, so reviewers can inspect every possibility.

The last two positions in Use it each contain one new example and one familiar alternative. Admin and the private review page show both. A learner sees one per position. A later start prefers unseen questions, then the least recently answered. The same attempt keeps its selection. A miss requeues that exact question. Generated standard lessons have eight or ten base questions with up to two prior items when space permits. Retries can take the total over ten. No extra unit unlock or XP award is required.

## Release order

1. Start Docker Desktop and run the following in a local checkout. Verify the migration list and use a local test learner to check replay, mistakes, resuming, practice and path progression.

   ```sh
   npm run db:start
   npx supabase migration up --local
   npm run db:lint
   npm run db:test
   npm run curriculum
   npm run dev:local
   ```

2. Before touching production, verify the linked project, [backup and recovery](PRIVACY_AND_RECOVERY.md), and compare `npx supabase migration list --linked` with `npx supabase db push --linked --dry-run`. At the 30 December check the expected pending files were gamification, analytics, privacy_operations and lesson_variants in that order. Investigate discrepancies before proceeding.
3. After approval, apply verified migrations with `npx supabase db push --linked`. Check migration history again. Confirm the tested commit is deployed on Vercel, check [readiness](https://urdugo.vercel.app/api/health) for ok and verify signed-in Home, Practice, Progress and Admin. Health checks dependencies and cannot prove that the correct curriculum is live.
4. Only then import approved numbered batches through Admin, starting with First shapes. Verify the backup revision, stage visibility for the intended branch only, review the release diff, publish and check Home with a learner. Confirm prior pilot progress remains. Continue the editorial cycle above. Never reset a hosted database to load a course.

For Phase 17 record the unit, what you tried, expected and actual behaviour, and whether it blocked learning. Include the device and approximate wait for slow pages.

## Checkpoints and boss battles

Each checkpoint adds four tasks and each boss adds six. The pilot has 6 and 9 questions. Later sections have 12 and 14, or 14 and 16 for Meet the Urdu Alphabet. Learners match sets of three, type with Urdu keys, build new phrases and interpret short texts. The first alphabet sections focus on recognising letters in unfamiliar words.

Edit `curriculum/assessment-items.json` in section order. Rows 1–4 belong to the checkpoint and 5–10 to the boss. Start each set with three Urdu|meaning pairs. A single answer word creates a typing task, a phrase creates a word bank, and a passage followed by three choices uses the first as its key before shuffling. Run `npm run curriculum` for the course review. The original pilot lives in the database.

For a copy of the original 32-assessment release only, run `node --experimental-strip-types scripts/assessment-upgrade.mjs snapshot.json > candidate.json` with a raw catalog snapshot. This generates a local review candidate including the pilot. It preserves existing exercise IDs, lives and pass marks and rejects an already expanded snapshot. Keep both files outside Git.
