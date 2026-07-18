# Authentication

UrduGo uses Supabase Auth with server-managed cookies. Email and Google accounts
create the same private learner profile through the database trigger in
`20260717180000_core_schema.sql`.

## Supported sign-in methods

- **Email:** local development sends a branded six-digit code to Mailpit. The
  hosted free-tier Supabase mailer sends a secure one-use link because custom
  templates require either custom SMTP or a paid Supabase plan. The app accepts
  either method.
- **Google:** the application flow and callback are implemented. The button is
  controlled by `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` and must remain `false` until
  the Google OAuth client is connected in hosted Supabase Auth.

## Route and session design

- `/sign-in` requests email sign-in or starts Google OAuth.
- `/auth/callback` exchanges PKCE authorization codes for cookie sessions.
- `/auth/confirm` accepts token-hash email callbacks when a custom template uses
  that format.
- `/auth/error` explains missing, expired, used, or invalid responses without
  exposing provider details.
- `/home`, `/profile`, `/onboarding`, and `/admin` are protected in Next.js
  `proxy.ts` and checked again in server-side data access.
- `/admin` additionally requires an `admin` record in `public.user_roles`.

Only known internal destinations are accepted after sign-in. External URLs,
protocol-relative URLs, and public routes fall back to `/home`.

## Local verification

1. Start Docker Desktop and run `npm run db:start`.
2. Keep the local values from `.env.example` available to the app.
3. Run `npm run test:e2e`.

Playwright starts UrduGo against local Supabase, requests a real OTP, reads it
from Mailpit, signs in, updates the learner profile and 13+ confirmation, checks
admin denial, signs out, and confirms the protected route is inaccessible.

Mailpit can also be opened manually at `http://127.0.0.1:54324`.

## Connect Google OAuth

Create a Google Cloud OAuth 2.0 client of type **Web application** named
`UrduGo`. Add this exact authorized redirect URI:

```text
https://uiricjdwbmahdnlsbxdx.supabase.co/auth/v1/callback
```

Then configure the client ID and client secret under **Supabase Dashboard →
Authentication → Sign In / Providers → Google**. After a successful hosted test,
set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` in Vercel Development, Preview, and
Production and redeploy.

OAuth secrets belong only in Google Cloud and Supabase Auth. They must never be
placed in `.env.local`, Vercel public variables, source control, logs, or browser
code.

## Hosted email delivery

The current Supabase project uses the free default mailer. It does not permit
customizing the magic-link template. To make the hosted email match the local
six-digit UrduGo template, configure a trusted custom SMTP provider or upgrade
the Supabase plan, then apply `supabase/templates/magic_link.html` in the Auth
email-template settings.

The hosted fallback is designed to work without this change: learners receive a
secure one-use link and return through `/auth/callback`. It still requires a
hosted acceptance test with an inbox the project owner controls.

## Administrator access

Creating an account never grants admin access. After the intended administrator
has signed in once, grant the role through a reviewed database operation:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where email = 'replace-with-admin-email@example.com'
on conflict (user_id, role) do nothing;
```

Never infer admin status from a hidden navigation item, email address, or
user-editable metadata.
