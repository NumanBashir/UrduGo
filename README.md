# UrduGo

UrduGo is a mobile-first Urdu learning web application planned from the alphabet through advanced starter tracks.

**[Owner guide](docs/OWNER_GUIDE.md)** — Admin, stories, challenges, logins, local development and deployment.

## Local setup

1. Use Node.js 24 (`nvm use`).
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and add the environment's public Supabase values.
4. Start local Supabase with `npm run db:start`.
5. Start the app with `npm run dev:local` to use Docker Supabase.
6. Open `http://localhost:3000`.

Authentication setup and testing are documented in `docs/AUTHENTICATION.md`.

Phase 8 exercise-engine review and local testing are documented in [docs/EXERCISE_ENGINE.md](docs/EXERCISE_ENGINE.md). Use `npm run dev:local` to explicitly select Docker Supabase without changing hosted settings in `.env.local`.


## Commands

- `npm run dev` — local Next.js server
- `npm run format:check` — verify formatting
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript without emitting files
- `npm run test` — Vitest unit tests
- `npm run test:e2e` — Playwright browser tests
- `npm run build` — production build
- `npm run check` — formatting, linting, types, unit tests, and build

## Source organization

- `src/app` contains App Router route groups and framework files.
- `src/components` contains shared presentation components.
- `src/features` separates authentication, learner profile, curriculum, lessons, progress, gamification, and administration by domain.
- `src/lib` contains shared application infrastructure such as environment validation.
- `tests/e2e` contains browser-level user-flow tests.

The full scope and delivery sequence are documented in `PRODUCT_REQUIREMENTS.md` and `PROJECT_ROADMAP.md`.

## Privacy and operations

See [Privacy and recovery](docs/PRIVACY_AND_RECOVERY.md) for account controls, health checks, weekly curriculum snapshots, offline backups and the local restore rehearsal.
