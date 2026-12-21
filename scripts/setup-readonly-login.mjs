#!/usr/bin/env node
/**
 * Create (or give a new password to) the read-only production login that
 * ops:funnel, audit:billing, db:backup and db:pending:prod use (issue #21),
 * and save its URL as PROD_READONLY_DATABASE_URL in .env.production.
 *
 * Usage: pnpm db:readonly:setup [--env-file .env.production]
 *
 * Connects as the owner with DATABASE_URL_UNPOOLED. The role `prod_readonly`
 * can SELECT every table in `public`, including ones added later, and nothing
 * else. It has BYPASSRLS because every table has row-level security. Before
 * saving, it signs in as the new role and checks that a write is refused.
 * Run it again to replace the password. Prints no secrets.
 */
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import pg from "pg";
import { nodePgConfig, sslModeOf } from "./lib/pgConnection.mjs";
import { READONLY_ENV } from "./lib/readonlyDb.mjs";
import { parseEnvFile } from "./parseEnvFile.mjs";

const ROLE = "prod_readonly";
const i = process.argv.indexOf("--env-file");
const envPath = resolve((i > 0 && process.argv[i + 1]) || ".env.production");

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!existsSync(envPath)) stop(`${envPath} not found. Nothing changed.`);
const before = readFileSync(envPath, "utf8");
let url;
try {
  url = new URL(parseEnvFile(before).DATABASE_URL_UNPOOLED ?? "");
} catch {
  stop("DATABASE_URL_UNPOOLED is not a postgres:// URL in the env file. Nothing changed.");
}

const password = randomBytes(32).toString("hex");
const owner = new pg.Client(nodePgConfig(url));
try {
  await owner.connect();
  await owner.query("begin");
  const { rows } = await owner.query(
    "select current_user as me, current_database() as db, exists (select 1 from pg_roles where rolname = $1) as found",
    [ROLE],
  );
  const { me, db, found } = rows[0];
  const id = (name) => `"${name.replace(/"/g, '""')}"`;
  await owner.query(
    `${found ? "alter" : "create"} role ${ROLE} login bypassrls nosuperuser nocreatedb nocreaterole password '${password}'`,
  );
  // A second guard: sessions start read-only. The missing grants are the real one.
  await owner.query(`alter role ${ROLE} set default_transaction_read_only = on`);
  await owner.query(`grant connect on database ${id(db)} to ${ROLE}`);
  await owner.query(`grant usage on schema public to ${ROLE}`);
  await owner.query(`grant select on all tables in schema public to ${ROLE}`);
  await owner.query(`grant select on all sequences in schema public to ${ROLE}`);
  for (const what of ["tables", "sequences"]) {
    await owner.query(
      `alter default privileges for role ${id(me)} in schema public grant select on ${what} to ${ROLE}`,
    );
  }
  await owner.query("commit");
  console.log(`1/3 Login ${ROLE} ${found ? "updated" : "created"}.`);
} catch (error) {
  await owner.query("rollback").catch(() => {});
  stop(`Could not set up the login: ${error.message}. Nothing changed.`);
} finally {
  await owner.end().catch(() => {});
}

url.username = ROLE;
url.password = password;
if (sslModeOf(url) === "verify-full") url.searchParams.set("sslmode", "verify-full");
const reader = new pg.Client(nodePgConfig(url));
try {
  await reader.connect();
  await reader.query("select count(*) from public.schema_migrations");
  // Rolled back whatever happens. Ask for a writable transaction, so this tests
  // the grants and not only the read-only default.
  await reader.query("begin read write");
  const refused = await reader
    .query("delete from public.schema_migrations where false")
    .then(() => false)
    .catch((error) => error.code === "42501");
  await reader.query("rollback");
  if (!refused) throw new Error("a write was not refused");
  console.log("2/3 It can read, and a write is refused.");
} catch (error) {
  stop(
    `The new login failed its check: ${error.message}. The role exists, but ${READONLY_ENV} was not saved.`,
  );
} finally {
  await reader.end().catch(() => {});
}

const line = `${READONLY_ENV}="${url.href}"`;
const existing = new RegExp(`^${READONLY_ENV}=.*$`, "m");
if (existing.test(before))
  writeFileSync(
    envPath,
    before.replace(existing, () => line),
  );
else {
  appendFileSync(
    envPath,
    `${before === "" || before.endsWith("\n") ? "" : "\n"}\n# Read-only login for scripts that only read (pnpm db:readonly:setup)\n${line}\n`,
  );
}
console.log(`3/3 Saved as ${READONLY_ENV}.`);
