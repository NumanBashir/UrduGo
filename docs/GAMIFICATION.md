# Gamification

## Rewards

The first successful completion of each path lesson, story, checkpoint or boss earns its configured XP. Failed attempts and replays earn no additional path XP. The first successful set per practice mode per UTC day earns the smallest of five XP, the original question count and half the anchor lesson XP rounded down. Changing time zones cannot reset that cap.

The server checks ten achievements covering first and perfect completions, practice, stories, checkpoints, bosses, the Alphabet boss, a seven-day streak, 100 distinct vocabulary items in completed lessons and difficulty five. Each unlock is unique per learner. Seven consecutive goals earn a one-time 10 XP bonus.

## Study days

Home and Progress detect the device time zone once. UTC applies until a valid zone is saved. Change the zone on Progress. Past dates stay fixed. The migration reconstructs earlier days using UTC and the goal configured at migration, since historical preferences are unavailable.

Each day's first answer fixes its target. A later goal change applies to the next new study day. Wrong answers and replays count toward study time. Each answer credits at most the reported duration, 60 seconds and the server time available since the latest of local midnight, attempt start and the learner's previous answer across tabs. Leaving a page open earns nothing by itself.

The current streak includes consecutive completed days ending today or yesterday. Missing a full day breaks it. The best streak remains visible.

## Weekly board

Joining is optional. Only participants see ranked scores. The board shares display name, rank and weekly XP including bonuses. Names containing @ appear as Learner. Scores reset Monday at 00:00 UTC. Ties share a rank. Leaving removes the learner from subsequent queries. Already open views reflect this on refresh.

## Local review

1. Start Docker and run `npm run db:start`. On a fresh checkout apply pending migrations with `npx supabase migration up --local`. Run `npm run dev:local`.
2. Sign in, complete onboarding and visit /progress. Check the detected zone, change it and reload.
3. Complete a lesson and inspect the milestone on the results screen. Replay it and compare XP, study time and badges on Home and Progress.
4. Join with two local learners who have earned XP this week. Leave with one and refresh both screens. Verify the remaining learner cannot see the other name and the former participant cannot read standings.
5. Check Progress on a phone and navigate its controls with the keyboard. Run `npm run db:test` for date boundaries, bonus uniqueness and privacy checks.
