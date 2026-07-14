# UrduGo Acceptance Criteria

**Status:** Accepted Phase 0 baseline — 14 July 2026

These checks define when the first vertical slice and the complete personal release are genuinely finished. A feature is not accepted merely because its screen exists.

## A. First polished alphabet vertical slice

### A1. Scope and content

- [ ] One small Section 1 unit contains several short alphabet lessons.
- [ ] The slice uses reviewed Urdu, Roman Urdu, English meanings, and working audio.
- [ ] It includes letter/sound recognition, Urdu-to-English choice, and Urdu-to-Roman matching.
- [ ] It includes one short story, one checkpoint, and one required section boss.
- [ ] Content is loaded from the database rather than hardcoded inside learner screens.

### A2. Complete learner journey

- [ ] A new learner can sign in, complete onboarding, and reach Home.
- [ ] Home shows the current section and a vertical path with locked, active, and completed states.
- [ ] The learner can open an unlocked lesson and see its objective, XP, and estimated duration.
- [ ] Completing a lesson saves progress and unlocks the intended next item.
- [ ] Refreshing, signing out, and signing back in preserves completed progress.

### A3. Lesson rules

- [ ] Every attempt starts with exactly three lives.
- [ ] A wrong answer removes exactly one life.
- [ ] A missed question returns later in the same attempt rather than immediately repeating.
- [ ] The learner must eventually answer all required questions correctly to complete the lesson.
- [ ] Reaching zero lives ends only the current attempt.
- [ ] Restarting immediately creates a clean attempt with three lives.
- [ ] A failed attempt never removes previously completed progress.

### A4. Feedback, audio, and language support

- [ ] Correct and incorrect feedback is understandable without relying only on green or red.
- [ ] Incorrect feedback shows the correct answer and a useful short explanation where needed.
- [ ] Letters and learning items provide replayable audio and visible text or transcripts.
- [ ] Beginner content displays Roman Urdu according to its configured support level.
- [ ] Urdu renders right-to-left correctly beside English and Roman Urdu.

### A5. Story, checkpoint, and boss

- [ ] The story uses mostly material already introduced in the slice.
- [ ] Story comprehension is saved and the completed story can be reopened.
- [ ] The checkpoint can recommend earlier material after failure.
- [ ] Passing the checkpoint unlocks the intended section without falsely mastering skipped items.
- [ ] The boss mixes skills, uses three lives, allows retries, and gates the next section.

### A6. Saved evidence and security

- [ ] The database records the attempt, answer events, correctness, response time, hints/support used, lives lost, and result.
- [ ] Successful completion records accuracy, elapsed time, XP, and progression.
- [ ] XP and unlock decisions are validated on the server.
- [ ] A learner cannot read or change another learner's records.
- [ ] A learner cannot access draft curriculum or admin operations.

### A7. Quality gate

- [ ] Automated checks cover the core lesson rules and one end-to-end route through the slice.
- [ ] Linting, type checks, tests, and a production build pass.
- [ ] The slice is usable on a real phone-sized screen and a desktop browser.
- [ ] Keyboard navigation, visible focus, reduced motion, and basic screen-reader labels work.
- [ ] No known issue prevents completing the path from onboarding through the boss.

The alphabet vertical slice is accepted only when every applicable A-item is checked and the user completes it successfully on a phone.

## B. Complete personal release

### B1. Accounts and privacy

- [ ] Google and email one-time-code sign-in work reliably.
- [ ] Onboarding records age confirmation, confidence, learning goal, and daily goal.
- [ ] Learners can edit their profile, preferences, accessibility settings, and leaderboard choice.
- [ ] Learners can export their data and delete their account and learning history.
- [ ] Authentication, database, storage, and admin permissions pass a role-based security review.

### B2. Broad learning journey

- [ ] The published curriculum provides a coherent path from the alphabet through everyday and intermediate Urdu.
- [ ] Starter advanced, Formal, Islamic, and Academic Urdu material is available where approved.
- [ ] The release contains approximately 8–12 sections, 50–80 units, 250–400 lessons, and 25–40 stories, unless a documented quality decision changes the numbers.
- [ ] Every major section has an appropriate checkpoint and required boss.
- [ ] Parallel tracks can be studied without duplicating or corrupting shared mastery.
- [ ] Roman Urdu reduces progressively while remaining revealable where configured.

### B3. Complete lesson engine

- [ ] All ten exercise types in `PRODUCT_REQUIREMENTS.md` work reliably.
- [ ] All exercises consistently support lives, mistake re-queuing, feedback, reporting, and progress recording.
- [ ] Typed-answer normalization accepts only configured harmless alternatives.
- [ ] Full and restricted on-screen Urdu keyboards work on touch and desktop devices.
- [ ] Relevant content provides reviewed normal and slow audio plus accessible transcripts.
- [ ] Stories, checkpoints, and bosses reuse the same reliable exercise foundations.

### B4. Progression, mastery, and practice

- [ ] Server-side prerequisite rules prevent invalid progression.
- [ ] Checkpoint skipping never grants unearned item mastery.
- [ ] Mastery and review priority respond predictably to performance, recency, hints, response time, and Roman support.
- [ ] Mistake Review, Weak Words and Letters, and General Practice choose appropriate completed material.
- [ ] Practice contributes to daily goals, awards reduced XP, and does not directly unlock path lessons.
- [ ] Mastery calculations have deterministic automated tests.

### B5. Motivation and insight

- [ ] XP, daily goals, streaks, achievements, and their milestone states persist correctly.
- [ ] The optional weekly leaderboard exposes only approved minimal profile information.
- [ ] Leaderboard opt-out removes the learner from public results.
- [ ] Progress views show reading, listening, vocabulary, grammar, comprehension, accuracy, study time, mastery, sections, and tracks.
- [ ] Displayed learner and admin metrics agree with their underlying events.

### B6. Curriculum administration

- [ ] An admin can create, edit, reorder, preview, publish, unpublish, and safely remove every curriculum item type.
- [ ] Image and normal/slow audio uploads validate authorization, type, size, transcript, and alt text.
- [ ] Bulk-section and single-lesson JSON imports validate, preview, import as draft, and require explicit publication.
- [ ] Published changes create restorable versions without erasing learner history.
- [ ] Learner content reports can be reviewed and resolved.
- [ ] Curriculum and media can be maintained without application-code changes.

### B7. Accessibility and device support

- [ ] Mixed Urdu RTL, English, and Roman Urdu layouts remain correct across supported screen sizes.
- [ ] Core journeys work with touch, keyboard, visible focus, screen-reader labels, reduced motion, and adjustable Urdu text size.
- [ ] Feedback does not rely only on color, and essential audio has text or transcripts.
- [ ] Current mobile Safari, mobile Chrome, and supported desktop browsers pass the core journey tests.

### B8. Reliability and operations

- [ ] Interrupted lessons, duplicate submissions, expired sessions, slow networks, and failed media have safe behavior.
- [ ] Production errors and health can be observed without logging private learning content unnecessarily.
- [ ] Database, curriculum, reports, roles, and media references are backed up.
- [ ] Original media is retained separately from database backups.
- [ ] A backup has been restored successfully into a clean environment.
- [ ] Production performance is acceptable on a normal phone connection.

### B9. Personal launch proof

- [ ] A clean account completes sign-in → onboarding → lessons → story → checkpoint → boss → practice → progress without manual database intervention.
- [ ] The full admin create/import → preview → publish → correct → report → restore → export journey succeeds.
- [ ] The production deployment passes a smoke test after final curriculum and media import.
- [ ] Numan can use UrduGo for sustained daily learning beyond the alphabet without a release-blocking problem.

The personal release is accepted only after all applicable B-items pass and the production experience satisfies the definition above.
