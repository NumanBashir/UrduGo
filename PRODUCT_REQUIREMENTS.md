# UrduGo Personal V1 — Build Contract

**Status:** Accepted Phase 0 baseline — 14 July 2026  
**Source:** `masterplan.md`  
**Purpose:** Record the non-negotiable requirements for the first genuinely usable personal release.

## 1. Product shape

- UrduGo is a mobile-first responsive web application for learners aged 13 and above.
- The interface and explanations are in English; learning content uses Urdu, Roman Urdu, English, and audio as appropriate.
- The personal version is online-only and free, with no subscription or advertising.
- The product uses one modular application, one primary database, one learner experience, and one admin experience.
- A learner must be able to progress from no Urdu knowledge through everyday and intermediate Urdu, with starter advanced tracks.

## 2. Accounts and onboarding

- Authentication is required before learning begins.
- Sign-in supports Google and an email one-time code; traditional passwords are not required.
- Onboarding records confidence level, learning goal, daily goal, and age confirmation.
- UrduGo recommends either the alphabet or a suitable checkpoint, but the learner makes the final choice.
- Learners can edit their profile, learning preferences, accessibility settings, and leaderboard choice.

## 3. Curriculum structure

- Curriculum follows: learning path → track → section → unit → lesson → exercise.
- All learners share an alphabet and core-language foundation before optional parallel tracks.
- The alphabet covers every letter, sounds, joining behavior, positional forms, similar-letter distinctions, syllables, and early real words.
- Roman Urdu acts as temporary support and reduces as mastery increases.
- Grammar uses examples first, a short explanation second, and active application third.
- Stories, checkpoints, and required section bosses are part of progression rather than detached demonstrations.
- Passing a checkpoint may unlock later material but must not falsely mark skipped content as mastered.
- The broad personal release should contain a coherent journey of roughly 8–12 sections, 50–80 units, 250–400 short lessons, and 25–40 stories; quality can justify adjusting these ranges.

## 4. Lesson experience

- A normal lesson contains approximately 8–12 questions and takes about 3–5 minutes.
- Each attempt starts with three lives.
- A wrong answer removes one life and returns later in the same attempt.
- At zero lives, the attempt ends and can be restarted immediately with three lives.
- Completed progress is never removed because of a failed attempt.
- Feedback clearly communicates correctness, the right answer, useful explanation, and remaining lives without relying only on color.
- Letters, words, and relevant sentences provide replayable audio and visible text or transcripts.
- Relevant learning content supports reviewed normal-speed and slow-speed audio.
- Beginner content includes Roman Urdu and hints that can reduce through transparent mastery rules.
- Learners receive a completion summary containing accuracy, mistakes, and earned XP.

## 5. Required exercise types

The engine must support all ten agreed types:

1. Choose the correct image.
2. Match Urdu with English.
3. Match Urdu with Roman Urdu.
4. Arrange words into the correct sentence.
5. Select the missing word.
6. Listen and choose what was said.
7. Hear a word and select its meaning.
8. Identify the correct letter or sound.
9. Type a short answer.
10. Read a passage and answer comprehension questions.

Typed answers must accept configured harmless alternatives, spacing differences, and Roman Urdu variants. Typing supports the device keyboard, a full on-screen Urdu keyboard, and a restricted beginner keyboard where appropriate.

## 6. Progression, review, and assessment

- The Home screen shows current position, the vertical path, daily-goal progress, streak, XP, and links to Practice and Progress.
- Server-enforced unlock rules control lesson, section, checkpoint, and boss access.
- Practice includes recent mistakes, weak words and letters, and general review of completed material.
- Practice counts toward the daily goal, awards less XP than new learning, and does not unlock new path content directly.
- Mastery tracks letters, vocabulary, grammar, listening, and related learning items.
- Review ordering uses understandable rules based on correctness, recency, response time, hints, Roman support, and repeated mistakes.
- Learners can reread completed stories and review comprehension history.

## 7. Motivation and progress

- UrduGo saves XP, 5/10/15-minute daily goals, current/best streaks, and achievements.
- A weekly XP leaderboard is optional and exposes only limited profile information.
- A learner can opt out of the leaderboard completely.
- Progress views cover reading, listening, vocabulary, grammar, comprehension, accuracy, study time, mastery, sections, and tracks.
- Progress indicators are motivational estimates, not official fluency certificates.
- XP and achievement rules are validated by the server rather than trusted from the browser.

## 8. Administration and content operations

- An authorized admin can create, edit, reorder, preview, publish, unpublish, and safely remove curriculum content.
- Administration covers tracks, sections, units, lessons, all exercise types, stories, checkpoints, bosses, vocabulary, grammar, accepted answers, and XP/difficulty settings.
- Images and normal/slow audio can be uploaded and replaced without changing application code.
- JSON import supports a complete section and an individual lesson.
- Imports follow validation → preview → draft import → explicit publication.
- Published content retains restorable version history without erasing learner progress.
- Every learner question includes a discreet content-report action, and admins can resolve reports.
- Curriculum, progress, reports, roles, and media references can be exported and backed up.

## 9. Urdu, accessibility, and visual identity

- UrduGo uses an original dark-green, Pakistan-inspired identity and an original Markhor mascot.
- The interface supports correct Urdu right-to-left rendering alongside English and Roman Urdu.
- Early alphabet instruction uses a clear learning-friendly Urdu font; natural reading gradually introduces Nastaliq.
- Core interactions support mobile touch, desktop keyboard navigation, visible focus, screen readers, strong contrast, reduced motion, and adjustable Urdu text size.
- Feedback never depends solely on red and green.
- Essential audio has visible text or a transcript.
- Images include useful alternative text where the image conveys learning meaning.

## 10. Architecture, privacy, and reliability

- The implementation is a Next.js, React, and TypeScript modular monolith backed initially by Supabase PostgreSQL, Auth, and Storage and deployed on Vercel.
- Database migrations and generated types define reproducible application state.
- Row-level security restricts learners to their own private data and restricts administration to authorized roles.
- Privileged credentials never enter browser code.
- UrduGo collects only the identity, profile, preference, learning, and optional leaderboard data it needs.
- Learners can export their data and delete their account and learning history.
- Curriculum, database data, and media references have tested backup and restore processes.
- The release includes production error visibility and basic health monitoring without leaking private learning data.

## 11. Explicitly outside personal v1

- Native iOS or Android applications.
- Offline lessons or progress synchronization.
- Pronunciation grading or learner speech evaluation.
- Learner-facing AI tutor or admin-integrated AI generation.
- Handwriting recognition or advanced tracing.
- Friends, messaging, and social challenges.
- Paid subscriptions, advertising, gems, and a shop.
- Push notifications.
- Multiple interface/teaching languages.
- A separate online staging environment.
- Complex multi-person editorial approval workflows.

## Definition of accepted Step 1

Step 1 is accepted when this document accurately captures the required personal-v1 product and separates it from deferred and public-readiness work. Any changed requirement must be reflected here before it changes implementation scope.
