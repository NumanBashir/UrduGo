# Phase 9 local setup and review

The updated app requires the learning_access RPC. With Docker Desktop running, use the repository's Node version and local Supabase. Preserve existing progress by applying pending migrations without a reset.

```sh
nvm use
npm run db:start
npx supabase migration up --local
npm run db:test
npm run db:lint
npm run test:e2e
npm run dev:local
```

Open /home with a new learner. Try the Alphabet checkpoint before the first lesson. Fail it to inspect weak areas and review links. Pass it to see skipped lessons, then complete the boss to open Joining Letters. Study skipped lessons later for their normal first-completion reward. The path count measures actual completions.

Complete A Mango at Home and open /stories. Try both filters, reread the story, replay segment audio and compare the history and XP before and after. The seed has no reviewed recordings. No cloud speech provider is required.

## Authoring and operations

- Order standard lessons and stories before their checkpoint and finish a major section with a boss. Access follows published order. A checkpoint bypasses earlier regular lessons and stories only within that section.
- Published assessment items follow assessment_exercises order. Use exercises from the assessment lesson. Set minimum_questions per skill in assessment_coverage and configure lives and passing percentage on the assessment.
- Each exercise config may specify skillArea (reading, listening, vocabulary, grammar or comprehension) and masteryKey (a stable opaque identifier without answer text). Without a key, support reduction stays per exercise. Reuse a key only for equivalent items. Three correct unassisted answers across tracks reduce Roman support. Phase 10 adds broader mastery rules.
- Optional tracks open when the published Urdu Foundations path is cleared. The first start records membership. The latest started track is the Home default. Each track keeps one attempt. Switching tracks alone never abandons it.
- The seed only includes Urdu Foundations. The rollback-only learning_paths.test.sql fixture moves the preview section to a parallel track to test concurrent attempts and shared evidence.
- Deploy the matching migrations before serving the new application. The hosted database is separate from local review.
