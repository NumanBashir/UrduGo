# UrduGo Project Status

**Last updated:** 30 December 2026
**Status vocabulary:** Pending · Active · Accepted · Blocked

## Current position

- **Current phase** Phase 16 personal release is live. Device, accessibility, media and recovery checks remain open.
- **Current review** Start First shapes · 1 on a phone. Log confusing wording, awkward pacing and layout issues below.
- **Next delivery** Use the personal learning log to prioritize Phase 17.

## Phase status

| Phase                                        | Roadmap steps | Status   |
| -------------------------------------------- | ------------: | -------- |
| 0 — Build contract                           |           1–5 | Accepted |
| 1 — Application foundation                   |          6–15 | Accepted |
| 2 — Visual and accessibility foundations     |         16–26 | Accepted |
| 3 — Supabase and database safety             |         27–38 | Accepted |
| 4 — Authentication                           |         39–47 | Accepted |
| 5 — Onboarding                               |         48–55 | Accepted |
| 6 — Curriculum data model                    |         56–66 | Accepted |
| 7 — First polished vertical slice            |         67–88 | Accepted |
| 8 — Complete exercise engine                 |        89–106 | Accepted |
| 9 — Learning-path progression                |       107–116 | Accepted |
| 10 — Mastery and practice                    |       117–126 | Accepted |
| 11 — Curriculum administration               |       127–143 | Accepted   |
| 12 — Gamification                            |       144–151 | Accepted |
| 13 — Analytics                               |       152–160 | Accepted |
| 14 — Privacy, security, recovery, operations |       161–174 | Accepted |
| 15 — Broad curriculum production             |       175–195 | Active   |
| 15.5 — Short lessons and rotating examples   |     Extension | Active   |
| 16 — Release validation and personal launch  |       196–207 | Active   |
| 17 — Personal-use refinement                 |       208–212 | Pending  |
| 18 — Optional public-readiness gate          |       213–223 | Pending  |

## Per-step state ledger

The ranges below assign a state to every numbered step in `PROJECT_ROADMAP.md`. When work starts, the relevant number is split out of its range and marked Active; after review it becomes Accepted or Blocked.

|   Steps | State    | Evidence or next action                               |
| ------: | -------- | ----------------------------------------------------- |
|       1 | Accepted | `PRODUCT_REQUIREMENTS.md`                             |
|       2 | Accepted | `DEFERRED_FEATURES.md`                                |
|       3 | Accepted | `ACCEPTANCE_CRITERIA.md`, section A                   |
|       4 | Accepted | `ACCEPTANCE_CRITERIA.md`, section B                   |
|       5 | Accepted | This status ledger                                    |
|    6–15 | Accepted | Application foundation and Vercel deployment verified |
|       16 | Accepted | `src/app/globals.css`                                  |
|    17–26 | Accepted | Visual and accessibility foundation                    |
|    27–38 | Accepted | Supabase/database implementation and security gate     |
|    39–47 | Accepted | Authentication deployed and accepted                    |
|    48–55 | Accepted | Complete onboarding flow approved                        |
|    56–66 | Accepted | Complete curriculum model approved                        |
|    67–88 | Accepted | Vertical slice accepted by user                            |
|  89–106 | Accepted | Exercise engine implemented; local review guide in `docs/EXERCISE_ENGINE.md` |
| 107–116 | Accepted | Learning paths and 14 local progression assertions |
| 117–126 | Accepted | Mastery and practice, 173 local database assertions and clean schema lint |
| 127–143 | Accepted | [Curriculum workspace and verification](docs/CURRICULUM_ADMIN.md) |
| 144–151 | Accepted | [Gamification rules and review](docs/GAMIFICATION.md) |
| 152–160 | Accepted | [Learner and admin analytics](docs/ANALYTICS.md) |
| 161–174 | Accepted | [Privacy, operations and recovery](docs/PRIVACY_AND_RECOVERY.md) |
| 175–195 | Active   | [Broad curriculum drafts and review](docs/BROAD_CURRICULUM.md) |
| 196–212 | Pending  | Implement sequentially under their phase gates             |
| 213–223 | Pending  | Begin only after a separate public-readiness decision |

## Phase 0 decisions

- The masterplan is the source blueprint.
- `PRODUCT_REQUIREMENTS.md` is the controlling personal-v1 scope.
- `DEFERRED_FEATURES.md` prevents later ideas from silently expanding v1.
- `ACCEPTANCE_CRITERIA.md` defines proof of completion for the vertical slice and personal release.
- `PROJECT_ROADMAP.md` defines delivery order.
- This file records live progress and is updated at each accepted, active, or blocked step.

## Phase 1 verification

- Formatting check: passed.
- ESLint: passed.
- TypeScript: passed.
- Vitest: 2 files and 3 tests passed.
- Next.js production build: passed; all six routes prerendered.
- Playwright Chromium route test: passed.
- Vercel authentication: completed for `numanbashir`.
- Vercel preview: `https://urdugo-lcmnnf1of-numanbashirs-projects.vercel.app`.
- Preview verification: `/` and `/home` returned HTTP 200 with expected content.

## Phase 2 verification

- Dark-green responsive canvas and page container: verified on phone and desktop.
- Noto Naskh Arabic and Noto Nastaliq Urdu: optimized through `next/font` and included in the production build.
- LTR, RTL, mixed-language, and adjustable Urdu text-size behavior: verified in the showcase.
- Accessible shared UI: Button, IconButton, Card, Input, Dialog, Progress, and Feedback implemented.
- Learner shell and bottom navigation: verified at a 390 × 844 viewport.
- Admin shell and navigation: verified at a 1440 × 1000 viewport.
- Reduced-motion preference and system preference handling: implemented and persisted locally.
- Original temporary Markhor placeholder: five reusable semantic states implemented.
- Formatting, ESLint, TypeScript, six unit tests, production build, and three Chromium tests: passed.
- Phase 2 showcase: `/showcase`.

## Phase 3 verification

- Hosted Supabase project: `uiricjdwbmahdnlsbxdx`, North EU (Stockholm).
- Browser/server clients use `@supabase/ssr` with generated database types and
  validated public environment variables.
- A clean local reset rebuilt all identity, curriculum, authorization, and
  storage objects from three versioned migrations and deterministic seed data.
- RLS uses server-enforced roles in an unexposed schema; no admin decision relies
  on client UI or user-editable metadata.
- pgTAP: all 10 anonymous, learner, admin, profile-trigger, and storage assertions passed.
- Strict local and hosted linting of the `public` and `private` schemas found no errors.
- Hosted migration history matches all three local migrations; anonymous access
  with the publishable key returns no unpublished curriculum.
- Legacy JWT API keys are disabled; only the newer publishable key is used by the app.
- Vercel Development, Preview, and Production environments contain the public
  Supabase URL and publishable key; no privileged key is present in browser config.
- Production deployment is Ready at `https://urdugo.vercel.app`; `/` and `/home`
  both returned HTTP 200 after deployment.
- Formatting, ESLint, TypeScript, eight unit tests, and the production build passed.

## Phase 4 verification

- Responsive sign-in screen clearly presents email and Google methods; the
  hosted Google provider and production feature flag are enabled.
- Email OTP was exercised end to end against local Supabase and the branded
  Mailpit template; hosted free-tier email uses its secure one-use-link fallback.
- PKCE OAuth callback, token-hash email callback, expired-response screen, and
  allowlisted post-authentication redirects are implemented.
- Supabase SSR proxy refreshes cookies and protects learner routes; the server
  data layer repeats authentication checks and enforces database-backed admin roles.
- Profile display name, avatar placeholder, and one-way UI confirmation of 13+
  eligibility persist under learner-only RLS.
- Playwright's complete learner lifecycle verifies sign-in, session continuity,
  profile persistence, admin denial, sign-out, and post-sign-out route denial.
- Mobile sign-in has no horizontal overflow and both learner/admin shells expose
  sign-out at small viewports.
- Formatting, ESLint, TypeScript, 11 unit tests, three Chromium tests, 10 pgTAP
  policy assertions, strict schema linting, and the production build passed.
- Production Google handoff from UrduGo through Supabase to Google's account
  chooser was verified after deployment.

## Phase 5 verification

- Confidence, learning-goal, and 5/10/15-minute daily-goal questions use
  accessible native single-choice controls and mobile-first layouts.
- Every answer is written before progression advances; an explicit database
  step resumes interrupted onboarding at the next unanswered question.
- The deterministic recommendation rule sends new/beginner learners and
  reading-focused intermediate learners to the alphabet, and other confident
  learners to a checkpoint.
- The recommendation screen explains the rule and persists the learner's final
  choice even when it differs from UrduGo's recommendation.
- Completion records 13+ eligibility and time, redirects to Home, prevents
  repeating onboarding, and exposes later learning-preference edits in Profile.
- A clean local migration rebuild, 13 pgTAP policy assertions, and strict schema
  linting passed.
- Formatting, ESLint, TypeScript, 19 unit tests, the production build, and three
  Chromium tests passed.
- The complete sign-in → profile → interrupted onboarding → resume → override →
  Home → preference-edit → sign-out lifecycle passed at 390 × 844 with no
  horizontal overflow.
- Existing hosted authentication users are backfilled without overwriting
  learner data, and stale signed cookies now redirect to sign-in instead of
  reaching a missing learner row.

## Phase 6 verification

- All ten agreed exercise types use ordered exercise and answer-option records
  with executable type-specific JSON configuration validation.
- Vocabulary supports reviewed Roman/Urdu/English alternatives, tags, media,
  and ordered lesson associations.
- Urdu letters support joining behavior, written forms, multiple sounds,
  reviewed audio, and vocabulary examples; grammar concepts support ordered
  examples and lesson associations.
- Stories use ordered bilingual segments and reusable
  passage-comprehension exercises. Checkpoints and bosses use typed assessment
  definitions, skill coverage, passing rules, three-life-compatible limits,
  exercise sets, and same-track unlock targets.
- Media records enforce accessible metadata: images require dimensions and alt
  text, while normal and slow audio require duration and a visible transcript.
- Published lessons map reading, listening, vocabulary, grammar, and
  comprehension weights to exactly 100 with one primary skill.
- Immutable polymorphic content snapshots retain version history independently
  from live curriculum records and future learner completion.
- Deferred database gates reject missing correct answers, invalid ordering,
  broken story/assessment relationships, incomplete published content, and
  unpublished parent hierarchies while still allowing incremental draft work.
- Browser roles can read published choices but cannot directly select answer
  keys or private feedback; later lesson scoring remains server-authoritative.
- Canonical version-1 lesson and section JSON contracts, valid fixtures, and
  invalid fixtures are executable through Zod and documented in
  `docs/CURRICULUM_JSON.md`.
- Clean local migration rebuild, 34 pgTAP assertions, and strict local and
  hosted schema linting passed.
- Hosted migration history matches the local Phase 6 curriculum migration.
- Formatting, ESLint, TypeScript, 24 unit tests, and the production build
  passed.

## Phase 7 verification

- The published Urdu Foundations slice contains six ordered Alphabet lessons:
  three foundation lessons, one story, one checkpoint, and one required boss.
  A Joining Letters preview becomes active only after the boss is complete.
- Home displays total XP, streak and daily-goal placeholders, current position,
  section progress, and a vertical path with completed, active, in-progress,
  and locked states.
- Lesson introductions show the learning goal, XP reward, duration, primary
  skill, three-life rule, and boss-specific Roman-support restriction.
- Server-authoritative RPCs start attempts, grade protected answer keys, remove
  lives, requeue missed questions, end zero-life attempts, enforce clean
  restarts, calculate elapsed time and accuracy, award first-completion XP, and
  unlock progression.
- The runner supports letter/sound recognition, Urdu-to-English choices,
  Urdu-to-Roman matching, normal and slow device speech replay, visible
  transcripts, and beginner Roman Urdu reveal.
- Every answer records correctness, response time, hint/support use, and life
  loss. Lesson, story, checkpoint, boss, learner XP, and completion histories
  are stored under learner-isolated RLS.
- Completion pages show XP, accuracy, lives lost, elapsed time, replay, and the
  next lesson. Failed checkpoints and bosses return non-punitive review
  guidance; the boss must meet its passing score before Section 2 unlocks.
- Playwright's 390 × 844 journey signs in, resumes an interrupted attempt,
  verifies delayed mistake requeueing, and completes the story, checkpoint,
  and boss before confirming 90 XP and the Section 2 unlock.
- Browser tests now use an isolated production build on port 3100, so a
  developer's existing port-3000 server cannot alter pipeline behavior.
- Clean local migration rebuild, 52 pgTAP assertions, and strict local and
  hosted schema linting passed. The hosted migration ledger contains both
  Phase 7 migrations.
- Formatting, ESLint, TypeScript, 24 unit tests, three Chromium tests, and the
  production build passed.

## Phase 8 implementation

- All ten exercise formats share a typed renderer and server-authoritative grading, lives, retry queue, and feedback flow.
- Added image choices, pair matching, RTL sentence tiles, missing words, listening formats, typed answers, passage questions, and full/restricted Urdu keyboards.
- Added answer normalization, protected accepted alternatives, hint/support tracking, reduced Roman support after three unassisted successes, and highest-difficulty final challenges.
- Added separate normal/slow recording controls, expandable transcripts, explicit device-speech fallback, and question reports before/after answering.
- Added `/showcase/exercises` for UI review and `npm run dev:local` for isolated Docker-backed testing. See `docs/EXERCISE_ENGINE.md`.
- Final verification on 15 September: formatting, lint, TypeScript, 40 unit tests, 134 database assertions, schema lint, all 13 Chromium tests, and the production build passed.
- Fixed the onboarding browser test to wait for its save to finish before navigating away, eliminating the observed resumption race.
- Four Phase 8 migrations are applied locally only. The September review recorded no hosted changes or deployment. The implementation was subsequently committed as `534f14f`.
- Reviewed audio and broad exercise content still require curriculum production. Manual VoiceOver review remains part of user/release accessibility review; automated checks verify labelled controls, keyboard use, reduced-motion mode, and phone-width layout.

## Phase 8 closeout — 25 December 2026

- Steps 89–106 are implemented. The existing device preview now prefers Pakistani Urdu and directs learners to the transcript on missing voice or playback error. No external speech provider was added. Reviewed recordings remain Phase 15 content.
- Formatting, ESLint, TypeScript and 42 unit tests passed, including two new speech preview tests.
- This run could not reach local PostgreSQL. Google Fonts downloads failed during the production and Playwright builds, so browser tests did not start. September results above are historical.
- For release review, repeat the blocked checks in the local environment and review the listening flow with VoiceOver. Hosted migration state remains unverified.

## Phase 9 — Learning-path progression (25 December 2026)

- Steps 107–116 were grouped by request.
- The path now uses published track hierarchies and one server access function for both navigation and starts. Checkpoints allow earlier lessons to be skipped, with no synthetic progress, XP or mastery. Bosses remain mandatory.
- Assessment queues follow authored order. Bosses validate skill coverage and use configured accuracy and lives. Failed attempts store the skills actually missed and suggest earlier material.
- Tracks enroll on first start, preserve independent attempts and share unassisted answer evidence via authored item keys. The starter curriculum still contains one track.
- Stories now link to a filtered library. Rereading uses published segment audio or the existing device preview and shows previous scores without starting an attempt.
- 48 unit tests passed with TypeScript and lint. The local database was unreachable. The subsequent local run passed all 14 database assertions. The extended Playwright flow remains unverified. No hosted database changes.
- Before running the updated app, follow [local setup and review](docs/LEARNING_PATHS.md).

## Phase 10 — Mastery and practice (25 December 2026)

- Steps 117–126 were grouped at the user's request. See [scoring, selection, rewards and local review](docs/MASTERY_AND_PRACTICE.md).
- Added three practice modes, independent resume, skill scores, interleaved path reviews, reduced practice XP and active study time on Home. No new runtime services or packages.
- Formatting, ESLint, TypeScript and 53 Vitest tests passed. Webpack production build passed using cached project fonts through a temporary font response fixture. The regular Turbopack build could not fetch Google Fonts.
- Local Phase 10 migration succeeded. The user confirmed 173/173 database assertions passed after correcting the study-time test.
- Added 20261225113000_lesson_attempt_lint.sql to type the empty UUID array and remove the redundant loop variable in public.start_lesson_attempt. The user applied the migration locally and confirmed clean lint for both public and private schemas and 173/173 passing assertions across six database test files. No hosted database changes.

## Phases 8–10 closeout — 29 December 2026

- Updated both status tables to Accepted for the implemented scope of steps 89–126. The prior entries still reflected the December review queue. The last local database run covered all six suites and passed schema lint.
- The extended browser journey, manual VoiceOver review and hosted migration state still need release verification. Reviewed audio production remains in Phase 15.

## Phase 11 — Curriculum administration (29 December 2026)

- Steps 127–143 implemented together. See [local setup and review](docs/CURRICULUM_ADMIN.md). The admin workspace uses the current Next.js application, Supabase database and Storage.
- A shared draft, release comparison, automatic pre-import snapshots, revision restore and report resolutions are separate from learner progress. Media replacements use unique file paths.
- Formatting, ESLint, TypeScript, 62 Vitest tests and the Webpack production build with locally cached Google font responses passed.
- On 30 December the local database was up to date before schema lint reported two invalid table identifiers. Follow-up migration `20261230090000_catalog_table_iteration.sql` uses indexed table names in both catalog functions. The next lint run cleared those errors but found a JSONB operator precedence error during publication.
- Six database suites passed and the admin suite stopped after six passing assertions (179 total). Migration `20261230093000_catalog_jsonb_comparison.sql` groups both JSONB lookups before containment. Local lint, the full 188 assertions and the signed-in browser review remain pending. No hosted changes.

## Production repair and Phase 12 closeout — 30 December 2026

- Hosted Supabase was on Phase 7. Scheduled backups were unavailable. Rehearsed the ten Phase 8–11 migrations with rollback, then applied them through `20261230093000` and verified signed-in Home on Vercel. No admin role was granted.
- The local admin suite now passes, including catalog publication. Accepted marks implementation scope. Manual admin and gamification browser review remain release checks.
- Applied `20261230110000_gamification.sql` locally only. All eight local database suites passed in separate transactions through Studio (211 assertions). The Phase 12 PL/pgSQL checks returned no warnings.
- See [gamification](docs/GAMIFICATION.md) for steps 144–151, migration assumptions and browser checks.

## Phase 13 — Analytics (30 December 2026)

- Steps 152–160 implemented. See [metric definitions and review](docs/ANALYTICS.md). Accepted covers implementation. The signed-in mobile review is outstanding.
- The owner confirmed the production account. Granted its application admin role and verified that the deployed curriculum editor opened. No curriculum or analytics migration was published to production.
- Rehearsed the analytics migration with rollback, applied `20261230130000_analytics.sql` locally and ran all nine suites through local Studio. All 232 assertions passed, including 21 analytics checks. The two functions passed PL/pgSQL checks. All 73 Vitest tests passed.

## Phase 14 — Privacy, security, recovery and operations (30 December 2026)

- Steps 161–174 implemented locally. Accepted covers implementation and the local logical restore. See [the operator guide](docs/PRIVACY_AND_RECOVERY.md) for deployment settings, export contents, rate limits and recovery boundaries.
- Applied `20261230140000_privacy_operations.sql` only to local Supabase after a rollback rehearsal. All 264 assertions across ten suites passed through Studio. The new PL/pgSQL checks passed. The privacy suite used synthetic identities in a rolled-back transaction. It exercised the three access contexts, export, storage permissions and deletion.
- Verified an active weekly cron job, one JSON catalog snapshot and database readiness. Restored a consistent local snapshot of all 51 application tables into empty temporary tables and validated row equality and app foreign keys. The local media inventory was empty. Tested copying, checksums, missing files and path containment with fixtures.
- Formatting, ESLint, TypeScript, 81 Vitest tests, the media test, a Webpack production build with cached font responses and the browser credential scan (51 assets) passed. Playwright discovered 16 tests. The local server could not bind port 3100 (EPERM), so the new signed-in export and deletion journey awaits execution.
- No hosted migration, off-site archive, live Auth change or media transfer was performed. Before launch, exercise the offline archive process against a disposable Supabase stack and review actual uploaded files and operator access.

## Phase 15 — Broad curriculum (30 December 2026)

- Drafted ten core sections and five parallel starters with 51 units, 259 lessons including 25 stories, 15 checkpoints and 15 bosses, and 1,966 exercises. See the [editorial guide](docs/BROAD_CURRICULUM.md) for generation, counting and release rules.
- In-memory tests imported all numbered batches, rendered every exercise through the admin preview and checked a simulated release. Formatting, lint, TypeScript, 85 tests, Webpack build with cached font responses and the browser credential scan passed.
- No database or production changes. Docker was unavailable and the local dev watcher hit a file limit. Playwright could not launch Chromium in this environment. Qualified review, 456 normal and slow recording pairs, asset approval, database import, phone completion, publication and observation remain open.

## Phase 15.5 — Short lessons and rotating examples (30 December 2026)

- 102 new alternatives across 51 units bring the draft bank to 2,068 questions. Still 259 lessons. The recording queue now contains 536 pairs. See [the rollout checklist](docs/BROAD_CURRICULUM.md#release-order).
- All 87 application tests passed, including simulated import and preview. Formatting, lint, type checking, Webpack build with cached font responses and the browser credential scan passed. Docker was unavailable and the local PostgreSQL fallback could not allocate shared memory. The migration and pgTAP suite await database verification.
- Production check on 30 December found 7 published Foundations lessons and migration history ending at 20261230093000. The health endpoint returned unavailable. No live changes were made.

- Follow-up on 30 December after Docker started. Rehearsed and applied 20261230190000 locally. Schema lint passed. All 270 pgTAP assertions across 11 suites passed through psql, including six rotation tests. The CLI test wrapper could not access the Docker socket.

## Phase 16 — Local release rehearsal (30 December 2026)

- Used the actual local release snapshot and admin import planner with commit 1c23515. Verified the first unit and the combined 51-unit catalog separately through the local bulk and release RPCs in rollback transactions. Published lesson counts reached 11 and 266 respectively, returning to 7 after each rollback. No draft or publication was retained. This checks database compatibility only.
- Local readiness passed. Temporary restore verified 305 rows across 51 application tables. Hosted rollout results follow below.

### Phase 16 release checks and issue log

- [Production](https://urdugo.vercel.app/home) on 30 December 2026. A hosted rollback rehearsal preserved the seven pilot lessons. The live transaction outlasted the HTTP request. A separate query verified committed revision 7 against the live catalog, with 53 published units, 266 published lessons, 2,081 exercises, 26 stories and 32 assessments. Temporary staging was removed. The weekly curriculum job is active with one initial export. Health returned HTTP 200 and signed-in Chrome Home offered First shapes · 1 without starting an attempt.

- Release [42bdbdd](https://github.com/NumanBashir/UrduGo/commit/42bdbdd1933520b3edfecb4da5f8746a6c13b750) passed [CI](https://github.com/NumanBashir/UrduGo/actions/runs/52810231083) with 87 application tests and 16 Chromium tests. Vercel reported success. Local database checks passed 270 assertions. The lesson page now requests one lesson and its skills alongside the active attempt. Audio links load concurrently. Long paths defer offscreen rendering and avoid speculative lesson requests.
- Local browser checks covered a fresh email account, onboarding, time zone and leaderboard privacy changes, keyboard activation, answering Meet Alif, resuming after reload and receiving a badge. The narrow view fit at 360 px. Admin publication, report resolution, history and restore have database coverage. A complete admin browser run remains open.
- The owner approved all 51 generated units for personal use. This approval does not establish independent language review. No audio was uploaded or generated.
- The four approved migrations passed a hosted rollback rehearsal before application. History now ends at 20261230190000. A local encrypted prelaunch copy covers 199 rows across 45 application and migration tables. Auth and storage files are outside this archive. There were no storage objects at backup time. Authenticated decryption passed. Store the key separately before relying on off-site recovery.
- Recovery reference for the owner only. In the ignored backups directory, phase16-prelaunch/application.json.gcm contains a 12-byte nonce, 16-byte authentication tag and AES-256-GCM ciphertext. The raw key is in .keys/phase16-prelaunch.key. Verify authentication before parsing. Restore into an isolated matching schema and check foreign keys and counts before considering a live recovery. For content corrections use admin revision history first.

| Priority | Remaining validation or issue | Pass condition |
| --- | --- | --- |
| P1 | Real phone learning | Complete First shapes on iOS Safari and Android Chrome. Reopen after interruption, repeat the lesson and confirm short sessions and varied questions. |
| P1 | Audio and Urdu quality | Review pronunciations and translations, supply the missing 536 normal/slow recording pairs and test offline or broken playback. Keep TTS paused. |
| P1 | Accessibility | Check mixed long Urdu, Roman Urdu and English with VoiceOver, keyboard only, 200% zoom, reduced motion and contrast checks. |
| P1 | Recovery | Verify a separate off-site copy, key custody and an isolated restore of the hosted snapshot. |
| P2 | Release regression | Time path and lesson loads on a slow phone. Check expired sessions, duplicate taps and a full admin import, correction, report, restore and export on disposable data. |

Record the device, lesson, observed result and expected result for each new issue. Escalate blocked learning or lost progress immediately.
