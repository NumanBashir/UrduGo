# Learner and admin analytics

## Learner review

Open **Progress → Skills and trends** at `/progress/insights`. Select 7, 28 or 84 days inclusive of today. The period changes the skill overview and daily rows. Each skill opens with Enter or a tap. Each bar has a text value and the score details include counts. No evidence is distinct from a score of zero.

- Reading, listening, vocabulary, grammar and comprehension follow the exercise's skill override or its exercise type. The current curriculum determines that mapping. A practice answer belongs to its actual question. Retries count.
- A skill score averages the existing answer credit over the period. Incorrect answers earn 0. Correct answers start at 100 and lose 25 for a hint, 15 for Roman support and either 8 for over 15 seconds or 15 for over 30 seconds. The comparison covers the immediately preceding period of equal length. Small samples have fewer than five observations.
- Accuracy is correct answers divided by submitted answers in the current study zone. Credited time and targets use the stored study day. A zone change can therefore affect the displayed accuracy date for past answers. Missing study days have no invented goal.
- Weekly XP covers the current UTC week and eleven preceding weeks. It includes completed attempts and award bonuses. Weeks start on Monday.
- Vocabulary uses the same eligible items and decay as Practice. An authored mastery key groups equivalent exercises. Otherwise each exercise is a distinct review item. Weak is below 75, building is 75–89 and mastered is at least 90.
- Sections and tracks count each completed lesson once in the current published path. Replays never increase the denominator.

## Admin review

An administrator can open **Profile → Open admin board → Analytics** at `/admin/analytics`. Admin access is checked in the server page and again inside the database function. The learner function always uses the signed-in learner. Neither report requires a service key or an analytics provider.

The period selects starts on UTC calendar days, including the current day. All time is available for small datasets. Filter by track and activity. The denominator for completion and exhaustion is path starts, including replays, failed, abandoned and still-open attempts. Practice is excluded. Mean elapsed duration covers completed and failed attempts with a recorded duration. Error, hint and Roman support rates count individual answers including retries. Reports count submissions linked to questions in the selected starts. The aggregate response omits learner identities, submitted answers and report text.

## Verification

Run the migrations in order, then run `npm run db:test` and `npm test`. For browser review, run `npm run dev:local`. With a local learner, answer incorrectly once, then finish the two questions correctly. Check that Reading shows two correct answers out of three and two distinct exercises. With a local [admin](AUTHENTICATION.md#administrator-access), check that the lesson gained one start, one completion and one lost life. Check both screens at 360 px, expand the details with Enter and confirm a learner is redirected away from admin analytics.

Production and local accounts have independent role records. Apply the gamification migration before the analytics migration in each environment.
