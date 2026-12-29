# Mastery and practice

## Local review

Use the project's Node version with Docker Desktop running. Apply pending migrations in order, including Phase 9. These commands do not reset learner data.

```sh
nvm use
npm run db:start
npx supabase migration up --local
npm run db:test
npm run db:lint
npm run test:e2e
npm run dev:local
```

Sign in locally and visit /practice. A new learner sees a link to the path. Complete Meet Alif with a mistake followed by a correction. The missed letter should now appear in Review mistakes and Weak words and letters. Start First Words, pause, complete a practice set and return to Home. Check that First Words still resumes, XP and study time changed, and path completion did not. Repeating the same practice mode on the same UTC day should award zero extra XP.

## How a score changes

PostgreSQL computes scores from the learner's answer events. History survives upgrades. No scheduled jobs or external services are required. Equivalent exercises share an authored config.masteryKey across tracks. Otherwise the exercise ID identifies the item. Use config.skillArea for explicit skill tagging. Letter identification and Roman matching default to letters and vocabulary.

1. An incorrect answer earns 0 evidence points. A correct answer starts at 100. Subtract 25 for a hint and 15 for Roman support. Subtract 8 above 15 seconds or 15 above 30 seconds. Response time and assistance come from the client. Correctness is server graded.
2. Keep the five latest answers, weighted 5, 4, 3, 2, 1 from newest to oldest. Include a neutral 50 with weight 1. Round the weighted average to a whole number. A single independent quick success gives 92. A miss followed by a quick success gives 55.
3. Subtract 2 per full day after the first day since the last answer, capped at 30. Floor the score at zero. No evidence means no score.
4. Priority equals 100 minus mastery plus 10 per miss in the five answers plus days since last answer capped at 30. Higher priority wins. Ties use older last answer then item key.

The practice page displays the mean score of eligible items per skill. Shared keys count once. The existing three independent successes rule for Roman support is separate from the practice score.

## Question selection

Only published exercises from completed regular lessons with evidence are eligible. Skips create no evidence. Stories and assessments retain their authored question sets. They can contribute evidence for explicitly shared items. Sessions contain up to ten unique items with retries after errors.

- Review mistakes selects items with a miss among the last five answers within 14 days. Most recent miss wins before priority.
- Weak words and letters selects letters and vocabulary below 75 mastery.
- General practice uses the full eligible pool in priority order.

Regular lessons keep all authored questions and end with the most difficult one. The server fills up to three spaces between them with distinct items from the same track. It selects a weak item by priority, a recently answered item from the last seven days and an older item by oldest answer. Missing groups are omitted. A two-question lesson can fit one review. A single-question lesson stays unchanged.

## Progress and rewards

Practice and path attempts have separate unique indexes. The first selected lesson supplies the existing session URL. The practice flag prevents any lesson, assessment or story completion. One practice set can be paused at a time. Changing modes ends the previous practice attempt.

The first successful set per mode per UTC day earns one XP per original question, capped at five and at half the anchor lesson's XP rounded down. No reward for retries, failure or abandonment. The server locks the attempt, validates the current question and calculates the reward.

Daily study time sums submitted answer durations, capped per answer by 60 seconds and by the server time elapsed since the latest of the learner’s previous answer across attempts, attempt start and local midnight (see [gamification](GAMIFICATION.md)). Fractions are summed before rounding down. An unanswered open page contributes nothing. Both path and practice answers count, including errors.
