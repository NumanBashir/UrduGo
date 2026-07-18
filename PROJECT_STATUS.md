# UrduGo Project Status

**Last updated:** 18 July 2026
**Status vocabulary:** Pending · Active · Accepted · Blocked

## Current position

- **Current phase:** Phase 4 implementation and local verification complete
- **Current review:** Phase 4 authentication experience
- **Next delivery:** Connect the external Google OAuth client, then run hosted acceptance
- **Blocked:** Google OAuth requires a Google Cloud client ID and secret; hosted
  six-digit email branding also requires custom SMTP or a paid Supabase plan

## Phase status

| Phase                                        | Roadmap steps | Status   |
| -------------------------------------------- | ------------: | -------- |
| 0 — Build contract                           |           1–5 | Accepted |
| 1 — Application foundation                   |          6–15 | Accepted |
| 2 — Visual and accessibility foundations     |         16–26 | Accepted |
| 3 — Supabase and database safety             |         27–38 | Accepted |
| 4 — Authentication                           |         39–47 | Active   |
| 5 — Onboarding                               |         48–55 | Pending  |
| 6 — Curriculum data model                    |         56–66 | Pending  |
| 7 — First polished vertical slice            |         67–88 | Pending  |
| 8 — Complete exercise engine                 |        89–106 | Pending  |
| 9 — Learning-path progression                |       107–116 | Pending  |
| 10 — Mastery and practice                    |       117–126 | Pending  |
| 11 — Curriculum administration               |       127–143 | Pending  |
| 12 — Gamification                            |       144–151 | Pending  |
| 13 — Analytics                               |       152–160 | Pending  |
| 14 — Privacy, security, recovery, operations |       161–174 | Pending  |
| 15 — Broad curriculum production             |       175–195 | Pending  |
| 16 — Release validation and personal launch  |       196–207 | Pending  |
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
|    39–40 | Active   | Sign-in UI and tested local email OTP flow              |
|       41 | Blocked  | Google Cloud OAuth client credentials required          |
|    42–47 | Active   | Callbacks, guards, sessions, profile, age gate, E2E     |
|   48–212 | Pending  | Implement sequentially under their phase gates         |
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

- Responsive sign-in screen clearly presents email and Google methods; Google is
  safely disabled until provider credentials exist.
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
