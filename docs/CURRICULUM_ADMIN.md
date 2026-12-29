# Curriculum administration

## Local review

Start Docker Desktop and run these commands from the repository root.

```sh
npm run db:start
npx supabase migration up --local
npm run db:lint
npm run db:test
npm run dev:local
```

Sign in with email at [localhost](http://localhost:3000). Use [Mailpit](http://127.0.0.1:54324) for the sign-in code. Follow [Administrator access](AUTHENTICATION.md#administrator-access) in **local** Studio for the intended test account. The seeded admin identity has no login credentials. Use a second, ordinary account for learner checks.

Open [Curriculum](http://localhost:3000/admin). A learner should be redirected to Home. An admin sees the current live revision and a single shared working copy. Unsaved changes exist only in the browser. Save before closing the page. A stale revision is rejected, so keep a copy of local edits before reloading after a conflict.

## Verify the administration journey

1. Create a track, section, unit and standard lesson. Fill in titles and unique lowercase hyphenated slugs. Set XP and difficulty. Check the default reading skill or split 100 points across skills with one primary. Add an exercise, prompt and answer options. Mark at least one correct. Choice and matching formats need at least two options. [Exercise authoring](EXERCISE_ENGINE.md#authoring-fields) covers the ten formats and private answer alternatives.
2. Use Move up and Move down to reorder siblings. Check Learner preview with keyboard, phone width, mixed Urdu and Roman Urdu and long answers. It uses learner controls without submitting answers or awarding XP. Save the draft and verify that the learner sees the previous release.
3. In Library create referenced letters, sounds, vocabulary and grammar. Upload a JPEG, PNG or WebP with alt text and separate normal and slow MP3, WAV or Ogg recordings with transcripts. The limit is 10 MiB per file. Try a mismatched file and a missing description. Files use unique public URLs as soon as uploaded. Use only material suitable for public access. Old and abandoned uploads remain in Storage. Replacing a file retains the previous file so restoration can reuse it.
4. For a story, add segments and link passage questions from the same lesson. For a checkpoint or boss, add coverage totaling 100 and link exercises in assessment order. Verify the pass threshold, lives and skill minimums.
5. Mark items for publishing. Include all children stages the entire branch, including previously hidden descendants. Review these individually when updating a lesson. Unpublishing a parent hides its descendants. Mark any referenced library items separately. Save, choose Review & publish, inspect the field changes and confirm Publish changes. This publishes the shared revision as a whole. Incomplete rows can be saved but must satisfy database constraints before release. Check visibility with the learner account.
6. Send a content report from a learner question. In Reports open the exercise, save a correction, publish, resolve the report with a note, then reopen it. Complete any active attempts on changed exercises before publishing. Removing referenced media or lessons with history should fail. Unpublish content that must remain in history.
7. In Versions choose an earlier release, compare fields, preview the lesson and export the snapshot. Restore as draft, check the learner still sees the latest release, then review and publish. Confirm prior learner progress survives. Restores cover the entire curriculum. They exclude user accounts, reports and progress.

## JSON import and backup

Use [Import JSON](http://localhost:3000/admin#import) with a [version 1 envelope](CURRICULUM_JSON.md). The fixtures demonstrate structure. Referenced slugs need to exist in the workspace. For example, the single-lesson fixture needs the letter `alif` and the normal recording `alif-normal`. To test without audio, remove the optional audio slug from a copy and retain the text prompt.

- Select a unit for a single lesson. Matching lesson and exercise slugs retain their IDs. Omitted questions are set to draft. Existing history can prevent removal of used options.
- A section uses its track slug and requires a new section slug. Confirm the preview includes the intended units, stories and assessments. The database stores a private backup revision immediately before each section import.
- Validate and preview, review the proposed additions and edits, then import as draft. Recheck visibility and publish separately. Validation errors include JSON paths or unresolved slugs. Reload to see rejected attempts in Recent import results.
- Every saved revision is a full curriculum snapshot. Export from Versions includes private answer keys and media references. Keep exports private. These are recovery snapshots, separate from the lesson and section import formats. File bytes and learner data need separate backups. Avoid editing live tables externally because publication checks for divergence from the last release.

Run `npm test` for component and import checks. The transactional database suite covers authorization, draft isolation, stale revisions, publication, restore, pre-import backups, report resolution and history protection. Run `npm run test:e2e` for the existing learner and access regression suite. The signed-in admin walkthrough above remains a separate check.
