---
description: "Run ProbeHarbor locally against a Postgres on your own machine: clone, install with pnpm, fill .env with local values, migrate, seed demo data and start the Astro dev server."
---

# Local development

```bash
git clone https://github.com/doodersrage/probeharbor.git
cd probeharbor
pnpm install
cp .env.example .env   # local values only: see below
pnpm db:migrate        # schema into your local database
pnpm db:seed           # one demo household with simulated readings
pnpm dev               # http://localhost:4321
```

## Two env files

- **`.env`: local development only.** A Postgres on this machine, a
  throwaway `BETTER_AUTH_SECRET`, `SITE_URL` / `ORIGIN` =
  `http://localhost:4321`. Leave out SMTP, SMS, push, Telegram, Discord,
  WhatsApp and live Stripe keys; use Stripe **test** keys if you need billing.
- **`.env.production`: production values** (maintainers only, git-ignored,
  keep it in a password manager). Scripts that work on production read it:
  `secrets:push`, `ops:check`, `operator:check`, `ops:dogfood`,
  `ops:funnel`, `audit:*`, `stripe:*`, `smoke:portfolio-billing`,
  `db:backup`, `db:pending:prod`, `db:migrate:prod`, `setup:github-secrets`,
  `setup:e2e-github-secrets`, `test:e2e:auth` and `e2e:reset-password`.

`.dev.vars` (read by `astro preview` and `wrangler dev`) is local-only too:
`pnpm secrets:push` no longer writes it. If you have one from before, make
sure its `DATABASE_URL` points at your local database.

## Local database

Use a Postgres 18 on this machine (the version production runs).

**1. A database cluster.** Skip this if `pg_isready -h 127.0.0.1` already
says "accepting connections". On Arch and EndeavourOS the `postgresql`
package doesn't create one:

```bash
sudo -iu postgres initdb -D /var/lib/postgres/data
sudo systemctl enable --now postgresql
```

Debian and Ubuntu packages create and start a cluster when installed. On
other systems, follow your package's instructions.

**2. A role and a database** named `probeharbor_dev`, owned by that role.
Run these as the `postgres` superuser:

```bash
sudo -iu postgres createuser --pwprompt probeharbor_dev
sudo -iu postgres createdb --owner probeharbor_dev probeharbor_dev
sudo -iu postgres psql -c "CREATE ROLE migration_reader NOLOGIN"
```

`probeharbor_dev` isn't a superuser and can't create roles. Migration
`0005` grants the `migration_reader` role (used by the CI migration check),
so create it once here. Without it, `pnpm db:migrate` stops at `0005` with
"permission denied to create role".

**3. The connection string in `.env`:**

```bash
DATABASE_URL=postgresql://probeharbor_dev:<password>@127.0.0.1:5432/probeharbor_dev
DATABASE_URL_UNPOOLED=postgresql://probeharbor_dev:<password>@127.0.0.1:5432/probeharbor_dev
```

**4. Schema and demo data:** `pnpm db:migrate && pnpm db:seed`.

Leave `DATABASE_DRIVER` unset: the app connects straight to `DATABASE_URL`
with `pg`. (Production uses `DATABASE_DRIVER=hyperdrive` and the Worker's
`HYPERDRIVE` binding; locally that binding reads
`CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`, which must also
be local.)

**Guard.** `pnpm dev` refuses a database that isn't on this machine
(localhost, a loopback address or a Unix socket), for both drivers, and
every query fails with a message saying so. Set
`ALLOW_REMOTE_DEV_DATABASE=1` to allow another host on purpose. The check
runs in the dev server only, not in builds (`astro preview`, the Worker):
it keys on `import.meta.env.DEV`, which Vite replaces with `false` when
building. `pnpm check:build-dev-guard` reads the built Worker and fails if
the guard isn't compiled off; CI and Deploy run it after every build.

**Demo data.** `pnpm db:seed` creates `demo@probeharbor.test` with a random
password (printed once), a household, two devices (Garage, Crawlspace) with
five sensors, and 48 hours of readings every 5 minutes. The readings are
simulated, not measured; the devices are named "(seed)" and carry
`meta.seed = true`. It only runs against a local database and does nothing
if the account already exists. To start over, drop and recreate the
database, then `pnpm db:migrate && pnpm db:seed`.

Useful scripts:

```bash
pnpm test
pnpm typecheck         # full-repo tsc --noEmit
pnpm build
pnpm test:e2e          # Playwright (needs build / local server per config)
pnpm audit:stripe      # compare STRIPE_DISPLAY_* to live Stripe prices
pnpm docs:dev          # this docs site locally (base /probeharbor/)
pnpm docs:build
```

Authenticated E2E (in `.env.production`): set `E2E_TEST_EMAIL` and `E2E_TEST_PASSWORD`, plus
`E2E_DATABASE_URL` and `E2E_BETTER_AUTH_SECRET`. The last two must match the
preview's `DATABASE_URL` / `BETTER_AUTH_SECRET` (in `dist/server/.dev.vars`):
the helper signs in through Better Auth with them and hands the session cookie
to the browser. Use a test database, not production. CI does the same with
the `E2E_DATABASE_URL` / `E2E_BETTER_AUTH_SECRET` GitHub secrets.

```bash
pnpm test:e2e:auth
```

`pnpm setup:e2e-github-secrets` copies the four `E2E_*` values to GitHub for
CI. `pnpm e2e:reset-password` sets a new e2e password in `DATABASE_URL` and
`E2E_DATABASE_URL` and writes it to `.env.production`; sync GitHub afterwards.

## Environment variables

Configure in `.env` (local), and in `.env.production` plus Cloudflare Worker secrets / vars (production). Full list: [`.env.example`](https://github.com/doodersrage/probeharbor/blob/main/.env.example). Do **not** commit either file.

| Variable | Purpose |
|----------|---------|
| `DATABASE_DRIVER` | `hyperdrive` = Postgres through the `HYPERDRIVE` binding (production); unset = straight to `DATABASE_URL` |
| `DATABASE_URL` | Postgres when not using Hyperdrive: your local database in `.env`, Layerbase in `.env.production` (what `ops:dogfood` reads) — server only |
| `DATABASE_URL_UNPOOLED` | Direct connection for `db:migrate` / `db-copy` (`.env`) and `db:migrate:prod` (`.env.production`); not pushed |
| `PROD_READONLY_DATABASE_URL` | `.env.production` only: read-only login for `ops:funnel`, `audit:billing`, `db:backup` and `db:pending:prod`; created by `pnpm db:readonly:setup`; not pushed |
| `ALLOW_REMOTE_DEV_DATABASE` | `1` lets `pnpm dev` use a database on another machine (refused otherwise) |
| `BETTER_AUTH_SECRET` | Signs sessions (Better Auth) |
| `GOOGLE_*` / `DISCORD_*` / `GITHUB_*` | OAuth sign-in apps |
| `GARAGE_TEMP_FEED_URL` | Default public probe JSON feed (guest Home demo) |
| `OPENWEATHER_API_KEY` / `OPENWEATHER_CITY_ID` | Outdoor weather (server-only; map tiles via `/api/weather/tiles`) |
| `TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_TOKEN` | Bot protection on contact and auth forms |
| `SMTP_MAIL_FROM` / `SMTP_MAIL_TO` | From address + ops/contact To |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Billing + webhooks |
| `STRIPE_PRICE_ID` / `STRIPE_PRICE_ID_PRO` / `STRIPE_PRICE_ID_PORTFOLIO` | Monthly Member / Pro / Portfolio price IDs |
| `STRIPE_PRICE_ID_ANNUAL` / `STRIPE_PRICE_ID_PRO_ANNUAL` / `STRIPE_PRICE_ID_PORTFOLIO_ANNUAL` | Annual Member / Pro / Portfolio price IDs |
| `STRIPE_DISPLAY_MEMBER_*` / `STRIPE_DISPLAY_PRO_*` / `STRIPE_DISPLAY_PORTFOLIO_*` | Display-only USD amounts on `/pricing` (must match Stripe) |
| `PRICING_DEFAULT_INTERVAL` | `monthly` (default) or `annual`: interval `/pricing` opens on |
| `TWILIO_*` | Pro SMS |
| `VAPID_*` | Pro browser Web Push — `pnpm generate:vapid` |
| `FCM_*` | Pro Android FCM (HTTP v1 service account) |
| `SITE_URL` / `ORIGIN` | OAuth, password reset, Stripe redirects |
| `CRON_SECRET` | Bearer for manual history cron (`/api/cron/collect-history`) |
| `INGEST_KEY_ENCRYPTION_SECRET` | Encrypt recoverable push ingest keys for Reveal ingest key |
| `AMBIENT_APPLICATION_KEY` | Operator key for Ambient Weather personal stations |
| `OPS_DISCORD_WEBHOOK_URL` | Optional Discord when jobs / pages fail |

## Database

Migrations live in [`db/migrations/`](https://github.com/doodersrage/probeharbor/tree/main/db/migrations)
(`NNNN_name.sql`, applied in order and recorded in `public.schema_migrations`):

```bash
pnpm db:pending        # list what isn't applied yet (exit 1 if any); read-only
pnpm db:migrate        # apply them (DATABASE_URL_UNPOOLED from .env: local)
pnpm db:pending:prod   # the same against production (.env.production)
pnpm db:migrate:prod
```

Access is enforced in the server-side queries, each scoped in SQL to the
signed-in user or household. Database tests (`pnpm test:db`) run the real
queries against a local Postgres.

## Deploy (production)

See [Deploy & ops](/guide/deploy). Short path:

```bash
pnpm ops:check
pnpm test && pnpm typecheck && pnpm build
pnpm db:pending:prod   # then pnpm db:migrate:prod if anything is listed
pnpm secrets:push
pnpm deploy
```

Worker name on Cloudflare may still be `garage-temp`; the product brand is ProbeHarbor. Set `SITE_URL` / `ORIGIN` to `https://probeharbor.dev`.

## Docs site only

```bash
pnpm --dir docs --ignore-workspace install
pnpm docs:dev
```

Pages deploy runs from `.github/workflows/docs.yml` on pushes that touch `docs/`, `sketches/`, or `public/openapi.yaml`.
