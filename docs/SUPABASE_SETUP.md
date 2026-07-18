# Supabase setup

UrduGo uses checked-in SQL migrations as the database source of truth. The local
database is disposable: it must always be possible to rebuild it from migrations
and `supabase/seed.sql`.

## Local development

Prerequisites: Node.js 20+, Docker Desktop, and the repository dependencies.

1. Start Docker Desktop.
2. Run `npm run db:start`.
3. Copy the API URL and publishable key from `supabase status` into `.env.local`
   as `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. Rebuild and seed a clean local database with `npm run db:reset`.
5. Run database policy tests with `npm run db:test`.
6. Run strict linting of UrduGo's `public` and `private` schemas with
   `npm run db:lint`. Third-party extension internals are deliberately excluded.

Supabase Studio is available at `http://127.0.0.1:54323` while the local stack is
running. Stop the stack with `npm run db:stop`.

## Database types

After every schema migration, regenerate the application types:

```sh
npm run db:types > src/lib/supabase/database.types.ts
```

Review the generated diff and run `npm run typecheck` before committing it.

## Hosted project

The hosted project is **UrduGo**, in North EU (Stockholm):

- Dashboard: `https://supabase.com/dashboard/project/uiricjdwbmahdnlsbxdx`
- Project reference: `uiricjdwbmahdnlsbxdx`
- API URL: `https://uiricjdwbmahdnlsbxdx.supabase.co`
- Database password: macOS Keychain item `UrduGo Supabase Database`

The repository is linked and migrations `20260717180000`, `20260717181000`, and
`20260717182000` are applied. Auth redirects allow localhost, the production
domain, and project-scoped Vercel previews. The legacy `anon` and `service_role`
JWT keys are disabled; UrduGo uses the newer publishable key. Authentication
flow, Google provider setup, and the hosted mailer limitation are documented in
`docs/AUTHENTICATION.md`.

For a new environment, the setup sequence is:

1. Authenticate without pasting credentials into source control: `npx supabase login`.
2. List the available organizations: `npx supabase orgs list`.
3. Create the project in the dashboard or with `npx supabase projects create UrduGo`.
4. Link this repository: `npx supabase link --project-ref uiricjdwbmahdnlsbxdx`.
5. Preview pending migrations: `npx supabase db push --dry-run`.
6. Apply migrations: `npx supabase db push`.
7. Add the hosted project URL and publishable key to `.env.local` and to the
   Development, Preview, and Production environments in Vercel.
8. Set the Supabase Auth site URL to the production URL and allow only localhost,
   the production URL, and this project's Vercel preview pattern.

The seed contains deterministic, non-login-capable development identities. Do not
run `supabase/seed.sql` against production. Create the real administrator through
Supabase Auth, then grant the `admin` role through a reviewed database operation.

## Secret handling

Only the project URL and publishable key are browser-safe. Never place the secret
key, legacy service-role key, database password, JWT secret, or storage S3 secret
in a `NEXT_PUBLIC_*` variable, commit, client component, browser log, or Vercel
public environment variable.
