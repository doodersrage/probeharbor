---
description: "Deploy and operate a ProbeHarbor instance: checks, database migrations, Worker secrets, Cloudflare deploys, and cron jobs."
---

# Deploy & ops

Production app: [probeharbor.dev](https://probeharbor.dev).

```bash
pnpm ops:check              # verify .env.production has core keys
pnpm test && pnpm typecheck && pnpm build
pnpm db:pending:prod        # migrations not applied yet (then pnpm db:migrate:prod)
pnpm secrets:push           # sync .env.production → Worker secrets
pnpm deploy                 # astro build + wrangler deploy
```

After deploy:

1. **Infra IDs vs brand** — Cloudflare Worker name may stay `garage-temp`; some API paths like `/api/garage-temps/*` are stable URLs. User-facing brand is **ProbeHarbor**.
2. Set `SITE_URL` / `ORIGIN` Worker secrets to `https://probeharbor.dev`
3. Confirm cron triggers (`0 * * * *` and `15,30,45 * * * *` in `wrangler.jsonc`) are active
4. Enable Cloudflare **Email Sending** for the domain in `SMTP_MAIL_FROM` (see below)
5. Point Stripe webhooks at `/api/stripe/webhook` with `STRIPE_WEBHOOK_SECRET`
6. Optional: `pnpm stripe:rename` (reads `.env.production`) to rename Stripe product labels

Keep display amounts aligned with live Stripe:

```bash
pnpm audit:stripe
# or open /dashboard/ops → Stripe display price audit
```

## Outbound email (Cloudflare Email)

`wrangler.jsonc` uses an unrestricted `MAILER` `send_email` binding so drip, trial, alert, and digest mail can reach user addresses. Enable **Email Sending** for the domain in `SMTP_MAIL_FROM`:

1. Cloudflare Dashboard → **Email** → **Email Sending**, or
2. CLI: `wrangler email sending enable <your-sending-domain>`

If the binding is locked with `destination_address`, mail to other inboxes fails with `email to … not allowed`. Drip cron treats that as **restricted** (job stays success) until Email Sending is enabled. The contact form still targets `SMTP_MAIL_TO`.

Helpers: [`src/lib/mailer.ts`](https://github.com/doodersrage/probeharbor/blob/main/src/lib/mailer.ts) (`sendPlainEmail`, `sendMailerRaw`).

## GitHub Actions deploy

Astro **inlines** `import.meta.env` at build time. Deploy must use real production secrets — never CI placeholders — or auth breaks.

One-time (Cloudflare API token with Workers edit):

```bash
CLOUDFLARE_API_TOKEN=... pnpm setup:github-secrets
```

That syncs `CLOUDFLARE_*` plus build secrets from `.env.production` into GitHub Actions secrets. Pushes to `main` then run [`.github/workflows/deploy.yml`](https://github.com/doodersrage/probeharbor/blob/main/.github/workflows/deploy.yml). Without those secrets the workflow succeeds with a skip notice (use `pnpm deploy` locally).

### App version

Each workflow deploy gets a date-based version: `YYYY.MM.DD` (UTC), then
`YYYY.MM.DD.1`, `.2`, … for later deploys the same day
([`scripts/app-version.mjs`](https://github.com/doodersrage/probeharbor/blob/main/scripts/app-version.mjs)).
The workflow:

- builds with `APP_VERSION` set, so the site footer shows `v2026.10.28` and
  Sentry groups Worker and browser errors under that release;
- passes it to `wrangler deploy --tag`, so it appears as the tag in
  `wrangler deployments list`;
- after the deploy succeeds, publishes a GitHub Release `app-v<version>`
  (which creates the tag on the deployed commit), with the commits since the
  previous app release as its notes.

A push that changes only planning files (`IMPLEMENTATION_PLAN.md`,
`IMPLEMENTATION_LOG.md`, `IMPROVEMENT_PLAN.md`), `CLAUDE.md` or `AGENTS.md`
since the last app release doesn't deploy (a notice says so). Run the Deploy
workflow by hand (`workflow_dispatch`) to force one.

`node scripts/app-version.mjs` prints the next version. A local `pnpm deploy`
has no version: the footer hides it, the Worker's Sentry release falls back
to the Cloudflare version id and the browser's to the Sentry build plugin's. Firmware (`FIRMWARE_VERSION` / `public/firmware/manifest.json`)
and the OpenAPI spec keep semver, because devices and integrators compare them.

## Migrations and deploy order

Pushes to `main` deploy the Workers automatically. **Database migrations do
not run in CI**: apply them yourself with `pnpm db:migrate:prod` (files in
`db/migrations/`, direct connection `DATABASE_URL_UNPOOLED` from
`.env.production`; plain `pnpm db:migrate` uses `.env`, your local database).
Each file runs in its own transaction and is recorded with a checksum; a
changed file stops the run. Run `pnpm db:pending:prod` first to list what
isn't applied yet.

- **Additive migrations** (new nullable column, new table, new index) can
  go first, then push the code. That's the default order.
- If new code **writes** to a new column or table, apply the migration
  **before** pushing. Otherwise those writes fail until it lands.
- If a migration **removes or tightens** something the old code still uses,
  deploy the code first, then apply the migration.
- Each recent migration file starts with a comment giving its deploy order
  and the SQL to undo it. Read it before `pnpm db:migrate:prod`.
- Before pushing, `pnpm db:pending:prod` lists migrations not yet applied to
  production (exit 1 if any). It's read-only.
- After applying, run the read-only check from the migration's entry in
  `IMPLEMENTATION_LOG.md` when there is one (e.g. backfill counts).
- **Migration gate.** The deploy checks production before building
  (`node scripts/db-migrate.mjs --gate`) and **stops** when a migration is
  pending and not marked `-- deploy: after`, or when an applied file was
  edited or is missing. Fix: `pnpm db:migrate:prod`, then re-run the Deploy
  workflow (Actions → Deploy → Run workflow). A migration the code doesn't
  need yet (a drop of something the old code still reads) gets a header line
  `-- deploy: after`: it doesn't block, and the log lists it to apply after
  the deploy. If the database can't be reached the deploy stops too; in an
  emergency, run Deploy by hand with **Skip the pending-migration check**.
  CI's `migrations` job runs the same check on every push as an early
  **warning**. Both connect as `ci_migration_check`, a role that can read
  only `public.schema_migrations` (migration 0005), and never print the
  database host. One-time setup (done for production), after applying 0005:

  ```bash
  # as the owner, on production; PASSWORD is a long random value
  psql "$DATABASE_URL_UNPOOLED" -c "CREATE ROLE ci_migration_check LOGIN PASSWORD '<PASSWORD>' IN ROLE migration_reader"
  # the same direct (unpooled) URL with that user and password:
  gh secret set MIGRATION_CHECK_DATABASE_URL   # paste postgresql://ci_migration_check:<PASSWORD>@<host>/<db>?sslmode=verify-full
  ```

  Use `verify-full`: `pg` 8 treats `require` the same way but warns, and `pg` 9
  will stop checking the server's certificate for `require`.

  Without the secret both only print a notice (the deploy goes ahead). To revoke: delete the
  secret and `DROP ROLE ci_migration_check`.

## Rollback and recovery

**Rehearsed:** restoring a `pnpm db:backup` dump (2026-11-11, see below).
**Not rehearsed:** a Worker rollback, a Layerbase restore from its own backups, and R2.
Treat those parts as the procedure to follow and test, not as proof that they
work.

### Roll back the code (Workers)

Two Workers are deployed: `garage-temp` (the app, `dist/server/wrangler.json`)
and `probeharbor-i18n` (translations, `workers/i18n/wrangler.jsonc`).

```bash
pnpm build                                              # creates dist/server/wrangler.json
npx wrangler deployments list --config dist/server/wrangler.json   # tag column = app version
npx wrangler rollback <version-id> --config dist/server/wrangler.json -m "reason"
```

- A rollback swaps the running code within seconds. It does **not** undo
  database migrations, Worker secrets or cron changes.
- The next push to `main` deploys again. To keep the old code, also
  `git revert` the bad commit and push (CI then deploy takes about 15
  minutes).
- If the bad version came with a migration the old code can't handle, undo
  the migration first, using the SQL in its header comment, after checking
  what data the undo would drop.
- Roll back both Workers together when a release changed translations:
  `npx wrangler deployments list --config workers/i18n/wrangler.jsonc`, then
  `npx wrangler rollback <version-id> --config workers/i18n/wrangler.jsonc -m "reason"`.
  Translations merge by position, so a main Worker paired with the other
  release's tables serves text in the wrong slots without an error (issue #15).
  Main Worker isolates that already loaded tables keep them until they recycle.
  Not rehearsed.

### Database backups (Layerbase)

Layerbase has no point-in-time restore; it keeps its own backup every 12
hours (not verified here). The copies that matter are the ones you make: if
the database is lost or corrupted between them, every reading, alert,
account and device key since the last copy is gone.

Off-site copies are made every 6 hours (below). Also make a local one
before a migration that changes or removes data:

```bash
pnpm db:backup
```

- It reads `PROD_READONLY_DATABASE_URL` from `.env.production` (see
  [Read-only login](#read-only-login)), or another variable with
  `--url-env NAME`. It must be a **direct** connection string; a pooled one
  doesn't work with `pg_dump`.
- It needs `pg_dump` 18 or newer (the database runs Postgres 18).
- It writes `backups/probeharbor-<UTC time>.dump` (compressed, custom
  format; `backups/` is gitignored). It only reads from the database.
- A failed run leaves no file behind.
- The backup, copy and restore scripts verify the server's certificate on any
  host but this machine, even with `sslmode=require` in the URL. For a server
  with its own CA add `sslrootcert=/path/ca.pem`; for a self-signed one,
  `sslmode=no-verify` skips the check.
- The dump holds user data and hashed credentials: keep it encrypted, off
  shared drives, and delete old ones you don't need.
- Check a dump with `pg_restore --list <file> | head`.

To restore into a **new, empty** database (never over the live database
without a fresh dump first), put its connection string in `.env` (e.g. as
`RESTORE_DATABASE_URL`) and run:

```bash
node scripts/db-restore.mjs <file>.dump --to-env RESTORE_DATABASE_URL
```

It refuses a target that already has tables, and works for any Postgres 18+.
A plain `pg_restore` of a **Layerbase** dump fails on Postgres elsewhere
(`unrecognized parameter "pg_attver"`: Layerbase marks columns with a private
option that pg_dump writes out); the script leaves those options out (they
hold no data) and restores the rest in one transaction, stopping at the
first error. Rehearsed 2026-11-15: a Layerbase production dump into plain
Postgres 18: 54 tables, 301,924 rows, 479 options left out.

Restoring loses everything written after the dump.

**Rehearsal (2026-11-11), into a throwaway local Postgres 18.6:** a fresh
`pnpm db:backup` (3.5 MB) restored with the command above in under a second,
0 errors. All 57 public tables matched production row for row, except
`sensor_readings`, where the only difference was the readings posted after the
dump started (every production row up to the dump's newest id was present).
11 users and 8 password logins came back. To check a restore the same way,
count rows per table on both sides:

```sql
-- run on the restored database, then run its output on both databases
select string_agg(format('select %L t, count(*) n from public.%I', table_name, table_name), ' union all ')
  from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE';
```

Run it on production inside `begin read only; … rollback;`. Not covered by
the rehearsal: restoring into a new Layerbase database and pointing the
Worker at it (the Hyperdrive config's connection string, and `DATABASE_URL`), and signing in against a restored copy.

### Read-only login

`ops:funnel`, `audit:billing`, `db:backup` and `db:pending:prod` only read
production, so they use a login that can't write. Create it once:

```bash
pnpm db:readonly:setup
```

It connects as the owner (`DATABASE_URL_UNPOOLED` in `.env.production`),
creates the role `prod_readonly` (`SELECT` on every table in `public`, now and
later; `BYPASSRLS`, because every table has row-level security), checks that a
write is refused, and saves the URL as `PROD_READONLY_DATABASE_URL` in
`.env.production`. Run it again to replace the password. Without it those
commands stop with an error; they never fall back to the owner login. The URL
still reads all user data: treat it as a secret.

### Automatic off-site backups

`.github/workflows/db-backup.yml` runs `scripts/db-backup-offsite.sh` every
6 hours (02:17, 08:17, 14:17, 20:17 UTC; the database is Layerbase since
2026-11-15, which has no point-in-time restore) (and on demand: Actions → Database backup → Run workflow):

1. `pg_dump` (via `scripts/db-backup.mjs`) with a read-only role;
2. checks the dump with `pg_restore --list` and refuses one without
   `sensor_readings` data;
3. encrypts it with [age](https://age-encryption.org) to your public key and
   deletes the plain copy;
4. uploads `db/probeharbor-<UTC time>.dump.age` to a private R2 bucket;
5. downloads it again and compares checksums.

The repo is public, so the dump is never a GitHub artifact and the database
host is masked in the log. Only the age **private** key can read a backup:
keep it in a password manager. Lose it and the backups are useless. A failed
run (including "not configured") emails whoever last changed the schedule.

**Setup (once):**

1. **Key pair.** Install age (`sudo pacman -S age`, `brew install age`),
   then `age-keygen -o probeharbor-backup-key.txt`. Put that file in your
   password manager and delete it from disk. Save the public key it prints:
   `gh variable set BACKUP_AGE_RECIPIENT --body "age1…"`.
2. **Bucket.** `pnpm wrangler r2 bucket create probeharbor-db-backups`, and
   a lifecycle rule deleting `db/` objects after 35 days (dashboard: R2 →
   the bucket → Settings → Object lifecycle rules). Then
   `gh variable set R2_BACKUP_BUCKET --body probeharbor-db-backups` and
   `gh variable set R2_ACCOUNT_ID --body <Cloudflare account id>`.
3. **R2 token.** Dashboard: R2 → Manage API tokens → Create: *Object Read &
   Write*, that bucket only. `gh secret set R2_BACKUP_ACCESS_KEY_ID` and
   `gh secret set R2_BACKUP_SECRET_ACCESS_KEY` (paste when asked).
4. **Read-only database role.** Every table has row-level security, so the
   role needs `BYPASSRLS` to see all rows. On Layerbase (`psql` with the
   direct string), as the owner `postgres`, in database `probeharbor`:

   ```sql
   create role backup_reader login bypassrls password '<long random>';
   grant connect on database probeharbor to backup_reader;
   grant usage on schema public to backup_reader;
   grant select on all tables in schema public to backup_reader;
   grant select on all sequences in schema public to backup_reader;
   alter default privileges for role postgres in schema public grant select on tables to backup_reader;
   alter default privileges for role postgres in schema public grant select on sequences to backup_reader;
   ```

   If a host refuses `bypassrls`, use the owner's direct connection string
   instead; it works, with more access than a
   backup needs. Either way use the **direct** (unpooled) string:
   `gh secret set BACKUP_DATABASE_URL`.
5. **First run.** `gh workflow run db-backup.yml`, then check the run's
   summary ("Backed up N tables, … verified") and that the object is in the
   bucket.

**Status:** set up 2026-11-14 on Neon; restore rehearsed the same day into
an empty local Postgres 18 (no errors; schema identical to a database built
from the migrations). Moved to Layerbase with the database (2026-11-15:
`backup_reader` with `BYPASSRLS` there, every 6 hours). The dump still
leaves out a `neon_auth` schema if one exists (Neon's own auth product,
unused; Layerbase has none). `BACKUP_DATABASE_URL` may be the bare URL or a
`psql '…'` form.

**Restore from R2:** download the object (dashboard,
`pnpm wrangler r2 object get probeharbor-db-backups/db/<file> --remote --file <file>`, or
`aws s3 cp s3://probeharbor-db-backups/db/<file> . --endpoint-url https://<account id>.r2.cloudflarestorage.com`
with an R2 token), then
`age -d -i probeharbor-backup-key.txt <file>.dump.age > <file>.dump` and
restore it with `scripts/db-restore.mjs` as above, into a new, empty database.

### Other state

- **R2 `thermaltrace-history`** (history archives and chart images): R2
  has no object versioning, so a deleted or overwritten object can't be
  recovered. The archive job had written no objects as of 2026-10-27
  (`history_archives` was empty); the bucket mainly holds shared chart
  images, which aren't in the database dump.
- **Worker secrets** come from your local `.env.production` via
  `pnpm secrets:push`, which refuses a file whose `DATABASE_URL` is on this
  machine or whose `SITE_URL` isn't probeharbor.dev
  (`ALLOW_NON_PROD_WORKER_SECRETS=1` overrides). It passes the same file to
  wrangler (`--env-file`) and needs `CLOUDFLARE_API_TOKEN` in it, so wrangler
  never falls back to whichever Cloudflare account `wrangler login` signed in.
  Run other wrangler commands against production the same way, e.g.
  `npx wrangler tail garage-temp --env-file .env.production`. Keep `.env.production` in a
  password manager. A lost `.env.production` means rotating every key.
- **Stripe** is the source of truth for subscriptions. After a database
  restore, subscription rows can be older than Stripe; compare affected
  accounts against the Stripe dashboard. (`pnpm audit:stripe` checks
  display prices only.)

## Custom domain

The Worker binds **probeharbor.dev** (and **www** → apex via middleware). Legacy hostnames listed in `wrangler.jsonc` redirect with 301. Set `SITE_URL` and `ORIGIN` to `https://probeharbor.dev`, then `pnpm secrets:push`.

## Public smoke (no auth)

```bash
pnpm smoke:public
pnpm ops:smoke              # smoke + sitemap coverage + IndexNow dry run
pnpm ping:sitemaps          # submit public URLs to IndexNow (also runs after each deploy)
```

Submit `https://probeharbor.dev/sitemap-index.xml` in [Google Search Console](https://search.google.com/search-console) → Sitemaps.

Sitemaps are SSR routes (`/sitemap-0.xml`, `/sitemap-index.xml`) so they stay available on Cloudflare Workers even when static Asset uploads omit build-time XML.

Admin channel tests (SMS/push) run from **Dashboard → Ops** after sign-in.

## External heartbeat

The Worker's "collect-history overdue" email runs inside the same cron it
checks, so if the cron stops or the Worker is down, nothing gets sent. Point
an uptime monitor that runs **outside Cloudflare** at:

```
GET https://probeharbor.dev/api/health
```

| Response | Meaning |
| --- | --- |
| `200 {"status":"ok"}` | collect-history succeeded within the last ~35 minutes |
| `503 {"status":"stale"}` | no successful poll in ~35 minutes (two missed 15-minute runs plus grace) |
| `503 {"status":"unknown"}` | the database couldn't be read |
| no answer or a 5xx from Cloudflare | Worker or edge down |

Alert on any non-200. Check every 5 minutes; a 1-minute interval adds
load and catches nothing sooner, because the threshold is ~35 minutes. The
endpoint needs no auth, returns no per-user or per-job detail and is not
cached.

What watches it: **GitHub Actions** (`.github/workflows/heartbeat.yml`),
from outside Cloudflare, three tries a minute apart. A failed run emails
whoever last changed the schedule. **It is best effort.** The schedule asks
for :07, :22, :37 and :52, but GitHub skips most of those runs: in December
2026 it started a few a day, often 3 to 10 hours apart, so an outage can go
unnoticed for hours. GitHub also pauses schedules after 60 days without repo
activity; re-enable under Actions → Heartbeat if that happens. There is no
second monitor for now (issue #22); any uptime service outside Cloudflare
that checks every 5 minutes and alerts on non-200 would close the gap.

## Check a build locally before merging

`pnpm preview` runs only the main Worker. Without the `probeharbor-i18n`
Worker the `I18N` binding fails, and every translated page silently falls
back to English (the preview log shows `i18n: could not load es:site;
serving English`). To check translated pages against a production build, run
both Workers in one `wrangler dev`, with the database pointed at a closed
port so nothing can reach a real database:

```sh
DATABASE_URL= DATABASE_URL_UNPOOLED= DATABASE_DRIVER= \
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE= pnpm build

# The build copies .dev.vars into dist/server; replace its database URL.
sed -i -E 's#^DATABASE_URL=.*#DATABASE_URL=postgresql://none:none@127.0.0.1:1/none#' dist/server/.dev.vars

DATABASE_URL=postgresql://none:none@127.0.0.1:1/none \
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=postgresql://none:none@127.0.0.1:1/none \
npx wrangler dev -c dist/server/wrangler.json -c workers/i18n/wrangler.jsonc \
  --port 4392 --ip 127.0.0.1 --local-upstream localhost:4392

# In a second terminal:
node scripts/postdeploy-i18n-check.mjs http://127.0.0.1:4392
```

`--local-upstream` is required: without it, every page answered with a 301
to its own URL when this was last tested (the config's routes point at the
production domains, which the redirects in `src/middleware.ts` act on). Marketing pages
render without a database; pages that need one fail, which is expected here.

## Post-deploy smoke checklist

- [ ] `/system-status` — healthy + recent cron runs
- [ ] `/pricing` — amounts match Stripe (monthly/annual toggle)
- [ ] `/compare`, `/docs/api`, case study CTAs → `/pricing`
- [ ] Deploy's last step, **Check translated pages**, passed (`pnpm ops:i18n-check`
      runs it by hand): translated pages show the new translations in the right
      slots (both Workers live), and changed wording is live in every locale.
      If it fails, the new version is already live.
      Update `EXPECT` (positional list content) or `TEXT_EXPECT` (text that must
      appear or be gone) in `scripts/postdeploy-i18n-check.mjs` when a release
      changes translated content.
- [ ] Dashboard → **Ops** (admin) — email + channel smoke tests (SMS/push when configured)
- [ ] Enable **NWS freeze alerts** under Alerts after migration
- [ ] Save display prefs / alert settings (Actions) without full reload
- [ ] Optional: `OPS_DISCORD_WEBHOOK_URL` for failure Discord
- [ ] Test alert → Share page webhook delivery log (Pro)

CI on every push to `main`: `astro sync` + typecheck, unit tests, build, Playwright smoke.
