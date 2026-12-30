# UrduGo owner guide

**For everyday content work, open [Admin](https://urdugo.vercel.app/admin).** You can edit lessons, add stories and publish corrections there without starting Docker or pushing code. For your first experiment, use the [local practice setup](#run-urdugo-locally) so you can make mistakes freely.

[Publish a change](#publish-a-change) · [Lessons](#add-a-lesson) · [Stories](#create-a-story) · [Challenges](#create-a-challenge) · [Troubleshooting](#when-something-breaks) · [Tests and deployment](#tests-and-deployment)

| I want to… | Start here |
| --- | --- |
| Learn or check what learners see | [Home](https://urdugo.vercel.app/home) · [Stories](https://urdugo.vercel.app/stories) · [Practice](https://urdugo.vercel.app/practice) |
| Write, reorder or hide a lesson | [Curriculum](https://urdugo.vercel.app/admin#curriculum) |
| Manage words, letters, grammar, images or audio | [Library](https://urdugo.vercel.app/admin#library) |
| Investigate a confusing question | [Reports](https://urdugo.vercel.app/admin#reports) · [Analytics](https://urdugo.vercel.app/admin/analytics) |
| Compare, export or undo changes | [Versions](https://urdugo.vercel.app/admin#versions) |
| Add a complete lesson or section from a file | [Import JSON](https://urdugo.vercel.app/admin#import) |
| Change the design or how grading works | Edit the code locally, test it, then [deploy](#tests-and-deployment) |

**Quick rule:** If you change a question, publish in Admin. If you change how the question looks, deploy the website. If you change what the database stores or how it grades, review a migration.

## Which login do I need?

- **Live UrduGo** — [Sign in](https://urdugo.vercel.app/sign-in) with the Google or email account you used for admin access. Open **Profile → Open admin board** or go directly to [Admin](https://urdugo.vercel.app/admin). If Home opens instead, check the signed-in email. Creating another account gives you a learner profile.
- **Local UrduGo** — Use a test email and retrieve its code in [Mailpit](http://127.0.0.1:54324). Local users, admin roles, content and progress are separate, even with the same email address.
- **[Supabase](https://supabase.com/dashboard)** — Choose UrduGo. Use **Authentication → Users** to investigate logins, **Table Editor** to inspect data and **Storage** to check uploads. Use the app's editor for curriculum changes. Direct table edits can leave the live catalog out of sync with Versions.
- **[GitHub](https://github.com/NumanBashir/UrduGo)** holds the code and [test results](https://github.com/NumanBashir/UrduGo/actions). **[Vercel](https://vercel.com/dashboard)** hosts the website. Open the UrduGo project for deployments, runtime logs and environment variables. These accounts have separate permissions from the app.
- **Supabase CLI** — `npx supabase login` connects your terminal to hosted projects. You can run the local stack without a hosted login. Keep login links, codes, tokens, database passwords and private keys out of Git and screenshots.

## Publish a change

**Try a typo correction first.** Find the lesson in Curriculum, select the exercise and edit the relevant prompt or answer. Keep its existing slug and ID.

1. Select the lesson and open **Learner preview**. Check the Urdu, Roman Urdu, English, correct answer and feedback. Preview lets you try the controls without awarding XP. Test real grading with a local learner.
2. Check visibility. **On release** means included in the proposed release. **Draft** means hidden after publication. For new content, choose **Mark for publishing** on the parent and intended children. Use **Include all children** only if every descendant is ready, including previously hidden ones. Check referenced Library items separately.
3. Click **Save draft**. Look for **Saved v…** at the top. **Live v…** is what learners see. Unsaved edits are browser-only.
4. Choose **Review & publish** and read the complete change list. **Publishing applies the entire shared draft**, including other saved edits. Stop if anything unexpected would change or disappear.
5. Click **Publish changes**. Reopen Home as a learner and check the affected item. A locked lesson still follows normal progression.

To retire a lesson with history, choose **Unpublish**, save and review. Hiding a parent also hides its children. Avoid deleting used records.

## Add a lesson

A **track** is a whole path such as Urdu Foundations. A **section** groups related units. A **unit** contains short **lessons**. Each lesson contains **exercises**.

1. In Curriculum, follow **track → section → unit**. Select the unit, then use **+ Add** under Lessons. To create a unit first, select its section and add it there. The top-level add button creates a track.
2. Set the title, slug (a stable identifier such as `at-the-market`), objective, difficulty, minutes and XP. Select **standard** for an ordinary lesson.
3. Check **Lesson skills**. For a vocabulary lesson, use vocabulary at 100 with primary selected. For multiple skills, weights must total 100 with exactly one primary.
4. Under Exercises, add a question. Give it a unique slug, select the exercise type and fill in the prompt and instructions. For example, choose **match_urdu_english** and add two pairs, **پانی ↔ water** and **چائے ↔ tea**. Set the pair count to 2. For multiple choice, add at least two options and mark the correct answer.
5. **Move up** and **Move down** set the order. Preview and follow [Publish a change](#publish-a-change).

**More variety without longer lessons:** In a standard lesson, give equivalent exercises the same **Variant group**, such as `drink-words`. A new attempt gets one question from that group. Leave it empty for questions everyone must see. Stories and assessments use fixed questions. See [exercise formats](EXERCISE_ENGINE.md).

## Create a story

A story needs both a **story lesson** and its **story record**. The lesson controls its place in the path. The record holds the reading material.

1. Add a lesson inside a unit. Set **Lesson kind → story**, title *Ali drinks water*, slug `ali-drinks-water` and primary skill comprehension at 100.
2. In that lesson, add a **passage_comprehension** exercise. Fill in the Urdu passage and the question “What does Ali drink?” Add *Water* as correct and *Tea* as incorrect.
3. Return to the lesson. Under **Stories**, add the story record and fill in its title, slug and difficulty. Under **Story segments**, add the following example as one segment. Use the same Urdu text in the exercise passage.

   | Urdu | Roman Urdu | English |
   | --- | --- | --- |
   | علی پانی پیتا ہے۔ | Ali paani peeta hai. | Ali drinks water. |

4. Under **Story questions**, link the exercise from this same lesson and select the relevant segment. Repeat for more questions. Check segment and question order.
5. Mark the lesson, story and exercises for publishing. Preview, save and review. Check the path with an eligible learner, then check [Stories](https://urdugo.vercel.app/stories) after completing it.

## Create a challenge

Choose **checkpoint** for a “Try ahead” test that can skip earlier ordinary lessons and stories in that section. Choose **boss** for the final test before the next section. Skipped lessons remain available for study.

1. Add a lesson in the intended unit. Choose the appropriate **Lesson kind** and position it after the content it tests.
2. Add the exercises directly to this lesson. Set a **Skill area** on each. For a simple five-question challenge, use three reading and two vocabulary questions. Give the lesson one primary skill and weights totaling 100.
3. Return to the lesson and add an **Assessment**. Check that the kind matches. Enter a title and slug. Try **80% passing**, **3 lives** and helpful failure guidance such as “Review the letter shapes and drink words, then retry.” For a boss, check the intended next section under **Unlocks section**.
4. Under **Assessment coverage**, add reading with weight 60 and minimum 3 questions, then vocabulary with weight 40 and minimum 2. Coverage weights must independently total 100.
5. Under **Assessment exercises**, link those five exercises in test order. Creating questions alone does not put them in the assessment.
6. Mark the lesson, assessment and questions for publishing. Save and review. Locally, try failing once to check guidance, then passing to check progression. [More on unlocking](LEARNING_PATHS.md)

## Check quality and undo mistakes

- **Reports** — Open a reported question, correct it, preview and publish. Then resolve the report with a short note explaining the fix. Reopen it if needed.
- **Analytics** — Filter by track and activity. Start with **All time** if the sample is small. Look for lots of starts with few completions, repeated errors or frequent hints. Try the lesson before adjusting difficulty. Retries affect answer rates. For your own learning, use [Skills and trends](https://urdugo.vercel.app/progress/insights).
- **Library** — Upload an image with alt text or an audio file with a transcript. Choose normal and slow recordings separately, then link the assets to the exercise. Uploads are public immediately, even while the lesson is a draft. Use JPG, PNG, WebP, MP3, WAV or Ogg up to 10 MiB. Listening questions need actual recordings. There is no automatic voice generation.
- **Import JSON** — Start with the [lesson](curriculum/fixtures/valid/lesson.json) or [section](curriculum/fixtures/valid/section.json) example. Check referenced items first. Select the target unit for a lesson, then **Validate and preview → Import as draft**. Review before publishing. Matching slugs can update existing lessons and omitted questions become drafts. [Import format](CURRICULUM_JSON.md)
- **Versions** — For a single mistake, edit just that item. For a bad release, export the current snapshot, select the earlier release, compare, then **Restore as draft → Review & publish**. This affects the whole curriculum. It does not rewind accounts or progress. Keep exports private because they contain answer keys. They are separate from import JSON.
- **Backups** — The weekly job saves curriculum snapshots inside the hosted database. A separate backup is needed for database loss, learner data and original media. Follow [recovery instructions](PRIVACY_AND_RECOVERY.md) before relying on an archive.

## Run UrduGo locally

Docker Desktop runs the local Supabase services together on your Mac. This gives you a disposable database, login system, storage and test inbox. Next.js runs separately in your terminal. You can close Docker and still use the live site.

From the UrduGo folder, open Docker Desktop and wait for it to start. Use Node 24 with `nvm use` and install dependencies with `npm ci` on first setup or when the lockfile changes. On a fresh clone only, copy .env.example to .env.local and follow the [setup notes](../README.md#local-setup). Keep any existing .env.local intact.

```sh
npm run db:start
npx supabase migration up --local
npm run dev:local
```

Open [local UrduGo](http://localhost:3000). Leave that terminal running. Use another terminal for commands. **Use dev:local for isolated testing.** Plain `npm run dev` follows your environment settings and may connect to production. Local seed content is smaller than the live course.

| Local tool | Practical use |
| --- | --- |
| [Mailpit](http://127.0.0.1:54324) | Read the email code sent to your local test address. |
| [Studio](http://127.0.0.1:54323) | Inspect users, tables and storage. Use SQL Editor for the local admin setup below. |
| [Local admin](http://localhost:3000/admin) | Practise publishing, importing and restoring. Local edits stay local. |
| `npx supabase status` | Check ports and which services are running. Keep output private. |
| Ctrl+C, then `npm run db:stop` | Stop the web server and local services while keeping local data. |
| `npm run db:reset` | **Erases local data** and replays migrations and seed content. Skip this during normal startup. |

**First local admin login:** Sign in once with a test address, finish the profile, then open [local Studio](http://127.0.0.1:54323). In SQL Editor, replace the example with your test email and run this once. Verify the address before granting publishing rights.

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where email = 'owner@urdugo.test'
on conflict (user_id, role) do nothing;
```

Reload [local admin](http://localhost:3000/admin). If no row was added, check the email in Authentication → Users and whether the role already exists. Keep a second local learner account for testing. [Login details](AUTHENTICATION.md)

## Tests and deployment

| What changed? | What to do |
| --- | --- |
| A typo, lesson, story or challenge in live Admin | Save, review and publish there. No Git push or Docker required. |
| The app's screens or behavior | Test locally, commit and push. Check the GitHub workflow and Vercel deployment separately. |
| Database structure, grading functions or access rules | Add a versioned SQL migration, test locally, then apply the reviewed migration to the correct hosted project. |
| Generated course content | `npm run curriculum` generates files. Publishing is a separate admin import and review step. See [course workflow](BROAD_CURRICULUM.md). |

**CI** means automatic checks. A pull request or push to main runs [Quality](../.github/workflows/quality.yml) on a fresh machine. It installs dependencies, checks the code, tests media backups, builds the app, scans browser files for privileged credentials, starts a temporary Supabase stack, tests database rules and recovery, then runs Chromium browser tests.

**CD** means automatic deployment. Vercel builds and deploys main to [production](https://urdugo.vercel.app/home). GitHub checks and Vercel can run in parallel. Check both. A successful website deployment does **not** apply hosted database migrations or publish draft content.

| Command | What it checks |
| --- | --- |
| `npm run check` | Formatting, lint, TypeScript, unit tests and a production build. |
| `npm test` | Fast Vitest tests for features, components and content logic. |
| `npm run db:lint` and `npm run db:test` | SQL problems, grading, permissions and progress rules against local Supabase. |
| `npm run test:e2e` | Playwright opens Chromium and tries real user journeys against local Supabase. It builds and starts the test app on port 3100. Install Chromium once with `npx playwright install chromium`. |

**For a normal code change**, check `git status` and `git diff` first. Stage only the intended files in VS Code, commit and push. If a fix has already been pushed from another checkout, sync before committing a duplicate. With a clean working tree, use `git pull --ff-only`. After deployment, open [Health](https://urdugo.vercel.app/api/health) and try the changed screen on desktop and phone.

**When a migration is needed**, run the following from the project folder with Docker running. Run `npx supabase projects list` and check that the linked project matches UrduGo in Supabase before the hosted dry run. If it is unlinked, see [Supabase setup](SUPABASE_SETUP.md).

```sh
npx supabase migration up --local
npm run db:lint
npm run db:test
npx supabase db push --dry-run
```

The last command lists pending hosted changes. If the list is unexpected, stop. After reviewing the SQL, backup and recovery plan, `npx supabase db push` applies the changes to the linked hosted project. Plan compatible database changes before deploying code that needs them. Never use a reset to fix a live migration issue.

## When something breaks

| Symptom | First check |
| --- | --- |
| Cannot connect to Docker daemon | Open Docker Desktop, wait until the engine is running, then retry `npm run db:start`. |
| No login email | Local codes go to Mailpit. For production, check your real inbox, spam and Supabase Auth logs. |
| A lesson is missing | Check Live vs Saved, parent visibility, the chosen track and learner unlocks. Confirm you edited the correct environment. |
| Admin says the draft is stale | Copy unsaved text first. Reload the latest shared draft and reapply only your changes. |
| Production shows an unexpected error | Open [Health](https://urdugo.vercel.app/api/health). Check Vercel runtime logs for that page and time, then Supabase logs and pending migrations. A healthy response alone cannot confirm every screen works. |
| A GitHub check is red | Open [Actions](https://github.com/NumanBashir/UrduGo/actions), select the run and expand the first failing step. |

## Where the code lives

| Tool | Purpose | Where to look |
| --- | --- | --- |
| Next.js, React and TypeScript | Routes, screens, server logic and type checking | [Pages](../src/app) · [Features](../src/features) · [Admin editor](../src/features/admin) |
| Tailwind CSS | Colors, spacing and responsive layout | [Global styles](../src/app/globals.css) · [Components](../src/components) |
| Supabase and PostgreSQL | Users, curriculum, progress, grading and access policies | [Migrations](../supabase/migrations) · [Database tests](../supabase/tests/database) |
| Docker Desktop and Supabase CLI | Local copies of backend services | [Local configuration](../supabase/config.toml) |
| GitHub Actions and Vercel | Automated checks and hosting | [Pipeline](../.github/workflows/quality.yml) · [Browser tests](../tests/e2e) · [Hosting config](../vercel.json) |
