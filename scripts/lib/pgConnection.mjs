/**
 * One place for how the backup, copy and restore scripts connect, for both
 * libpq tools (pg_dump, pg_restore, psql) and the Node `pg` client (issue #23).
 *
 * The server's certificate and hostname are verified on every host except this
 * machine, whatever the URL's sslmode says: `require`, `prefer` and `verify-ca`
 * all mean verify-full here. The only ways out are explicit:
 * - `sslmode=no-verify`: encrypted, not verified (a self-signed server);
 * - `sslmode=disable`: no encryption.
 * `sslrootcert=/path/ca.pem` in the URL checks against that CA instead of the
 * public ones. This machine: no SSL unless the URL asks for it.
 */
import { readFileSync } from "node:fs";
import { isLocalDatabaseUrl } from "./localDb.mjs";

/** "disable" | "no-verify" | "verify-full" */
export function sslModeOf(url) {
  const asked = url.searchParams.get("sslmode");
  if (asked === "disable" || asked === "no-verify") return asked;
  if (asked === "verify-full" || asked === "verify-ca") return "verify-full";
  if (isLocalDatabaseUrl(url.href)) return asked === "require" ? "no-verify" : "disable";
  return "verify-full";
}

/**
 * Environment for pg_dump / pg_restore / psql, so no URL appears in a process list.
 * @param {URL} url
 * @param {Record<string, string | undefined>} [base]
 * @returns {Record<string, string | undefined>}
 */
export function libpqEnv(url, base = process.env) {
  const { PGSSLROOTCERT: _inherited, ...rest } = base;
  const mode = sslModeOf(url);
  return {
    ...rest,
    PGHOST: url.hostname.replace(/^\[(.*)\]$/, "$1"), // [::1] → ::1
    PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.replace(/^\//, "")) || "postgres",
    PGSSLMODE: mode === "no-verify" ? "require" : mode,
    // "system" = the machine's public CAs (libpq 16+). Without it verify-full
    // needs a ~/.postgresql/root.crt.
    ...(mode === "verify-full"
      ? { PGSSLROOTCERT: url.searchParams.get("sslrootcert") || "system" }
      : {}),
  };
}

/** Config for `new pg.Client()`, with the same rules. */
export function nodePgConfig(url) {
  const env = libpqEnv(url, {});
  const mode = sslModeOf(url);
  const ca = env.PGSSLROOTCERT;
  return {
    host: env.PGHOST,
    port: Number(env.PGPORT),
    user: env.PGUSER,
    password: env.PGPASSWORD,
    database: env.PGDATABASE,
    ssl:
      mode === "disable"
        ? false
        : mode === "no-verify"
          ? { rejectUnauthorized: false }
          : {
              rejectUnauthorized: true,
              ...(ca && ca !== "system" ? { ca: readFileSync(ca, "utf8") } : {}),
            },
  };
}
