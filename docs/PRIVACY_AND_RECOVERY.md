# Privacy and recovery

## Learner controls

Profile lets a learner edit their display name, manage the weekly leaderboard, download a private JSON file and delete their account. The export includes identity, preferences, role names, attempts, questions, answers, reports, progress, study days and achievements. It omits passwords, tokens, answer keys and other learners. The download uses a same-origin POST and sends a private no-store response.

Deletion requires a new sign-in within ten minutes, a checkbox and the exact phrase `DELETE MY ACCOUNT`. The database checks the authenticated ID, confirmation and session creation time. A token refresh does not count as signing in again. Account deletion removes the Auth user and associated learning records in one transaction. Shared curriculum and de-identified operation records remain. Older backups can still contain personal data. Honor prior erasures before returning a restored database to service. If an account owns storage objects and deletion is blocked, review the objects in Storage and transfer appropriate shared content before retrying. Do not remove object metadata with SQL.

## Access and monitoring

- Admins can read the editorial workspace, reports, aggregate metrics and their own learner history. The raw learner tables no longer give administrators blanket read access. New private tables have RLS enabled and no browser grants.
- The admin endpoint validates commands, revision numbers and import payloads. Drafts can be incomplete. Publishing uses the existing release checks and transactional database constraints. App uploads require a valid type and signature, accessibility text and a maximum of 10 MiB. Storage requires a generated admin permit valid for five minutes. Replacements get new names. Both buckets reject browser overwrites and deletes. Hosting request limits may be lower.
- Database limits per authenticated learner per calendar minute are 120 answers, 30 starts, 8 reports, 30 profile changes, 60 preference changes, 30 workspace changes, 12 upload permits and 3 exports. The server also limits email sends and verification attempts per address, and Google sign-in starts per request source, using bounded per-instance memory. These counters reset on instance restart. Supabase Auth supplies the shared project limits. Local email cooldown is 30 seconds and code lifetime is ten minutes. Verify hosted Auth settings separately.
- Keep only the publishable key in the browser. Set `NEXT_PUBLIC_APP_URL` to the canonical deployment origin. Check `npm run check:client` after building. Error reports use fixed categories. Never add email, cookies, OTPs, query strings or answer payloads to telemetry. Limit access to infrastructure logs.
- Check `GET /api/health` after deployment. HTTP 200 means the database responded, the expected progress functions and buckets exist and a published track is available. HTTP 503 calls for checking Supabase availability, migration order and environment settings. This endpoint does not test the entire sign-in journey. Check Vercel logs for `urdugo.request_failed` and review `private.operation_log` as a database operator. Upload records capture permission issuance, not transfer completion.
- Run `npm run db:test` after schema changes. The privacy suite probes application tables as anonymous, learner and admin roles, verifies the storage boundary and exercises deletion only against a generated local identity in a rolled-back transaction. Run `npm run test:e2e` with local Supabase for the signed-in download and deletion journey.

## Weekly curriculum and daily offline copies

The migration writes a full live catalog JSON snapshot. Where pg_cron is available, `urdugo-weekly-curriculum` runs each Monday at 03:15 on the database scheduler clock. The function keeps up to twelve weeks. It does not publish drafts. Revisions and pre-import snapshots are separate. Check the scheduler as a database operator.

```sql
select week_of, saved_at, jsonb_array_length(catalog->'lessons') as lessons
from private.weekly_exports order by week_of desc;
select jobname, schedule, active from cron.job where jobname='urdugo-weekly-curriculum';
```

Without pg_cron, schedule `select private.save_weekly_export();` weekly through an operator connection. A same-database snapshot is lost with its database. Keep offline copies.

1. Use PostgreSQL command-line tools matching the server major version or newer. Configure a restricted libpq service profile in `~/.pg_service.conf` and a private password file with mode 0600. Verify the destination with `psql -X -w -c 'select current_database(), current_user'` after setting PGSERVICE. Use a protected direct or session connection with TLS for hosted backups. Never save credentials in the repository.
2. Keep the original file bytes under the exact Storage bucket and path, for example `public-media/curriculum/<uuid>.jpg` beneath the originals folder. Include replaced and unpublished files. Download missing originals using authorized Storage access. Preserve source recordings or editable masters separately as well.
3. Choose an encrypted backup location outside both the repository and originals tree. Create the two directories before running the command. Pause publishing and media edits during the copy, since catalog and inventory queries run separately from the dump.

```sh
export PGSERVICE=urdugo
export URDUGO_ORIGINALS="$HOME/UrduGo-originals"
export URDUGO_BACKUPS="/Volumes/Encrypted/UrduGo"
npm run backup
npm run backup:verify -- "$URDUGO_BACKUPS/<timestamp>/media"
```

Run daily or after a significant change. A successful folder contains a PostgreSQL custom archive of public, private, auth and migration schemas, a full live curriculum JSON file, copied originals and a manifest of paths, MIME types, byte sizes and SHA-256 digests. The command checks archive entries, matches live media references with Storage metadata and verifies copies against the originals. A failed run leaves a .partial folder. The manifest checks consistency with the supplied originals. It cannot prove a same-size original matched remote bytes without comparing the remote file. The archive contains sensitive authentication data. Limit access and retain only the copies needed for recovery. Keep an encrypted second copy on another device.

## Rehearsal and recovery

On an isolated local stack, run the same transactional restore check used in CI.

```sh
docker exec -i supabase_db_urdugo psql -X -U postgres -d postgres -v ON_ERROR_STOP=1 < scripts/restore-rehearsal.sql
```

The check takes a consistent JSON snapshot of every public and private table, restores it into new empty temporary tables with constraints and indexes, compares every row and validates the app-to-app foreign keys. Rollback removes the scratch tables. No existing learner database is reset.

For disaster recovery, use a **separate disposable Supabase stack** matching the backup's PostgreSQL and Auth versions. Review `pg_restore --list database.dump` and prepare a reviewed restore list against the target schema. Do not replay managed schema definitions, sessions or refresh tokens over a running service. Restore user identities with the supported Auth migration process, retaining IDs. Restore the matching app schema and rows with constraints and sequence values, resolving seed collisions in the disposable target only. Reconcile deletions and roles, verify media hashes and upload files to the original bucket paths through the Storage API. Run the tests and health check, confirm known lesson totals and progress, and test fresh sign-in before switching traffic. The temporary-schema test does not exercise external archive recovery, identity-provider configuration or Storage service recovery.
