/**
 * Database access: Postgres on Layerbase (since 2026-11-15; Neon before,
 * Supabase before that: IMPLEMENTATION_LOG.md).
 *
 * On Workers, queries go through Cloudflare Hyperdrive (DATABASE_DRIVER=
 * hyperdrive and the HYPERDRIVE binding); otherwise straight to
 * DATABASE_URL (local development, scripts). Both use pg. Results are
 * converted to the shapes the app expects (see ./types).
 *
 * Always pass values as parameters ($1, $2, ...); never build SQL from input.
 */
import pg from "pg";
import { getRuntimeEnv } from "../runtimeEnv";
import { makeGetTypeParser } from "./types";

export type QueryRunner = <Row = Record<string, unknown>>(
  text: string,
  params?: readonly unknown[],
) => Promise<Row[]>;

let testRunner: QueryRunner | null = null;
let cached: { url: string; run: QueryRunner } | null = null;

/**
 * A fresh pg client per query, as Cloudflare recommends for Hyperdrive,
 * which keeps the real connections warm (2–6 ms to connect from a Worker,
 * 2026-11-15 spike). No query relies on a session. Without Hyperdrive each
 * query opens its own connection: fine for scripts and local development.
 */
const pgTypes = {
  getTypeParser: makeGetTypeParser(
    pg.types.getTypeParser as (oid: number, format?: "text" | "binary") => unknown,
  ),
};
export function pgRunner(connectionString: string): QueryRunner {
  return async <Row>(text: string, params: readonly unknown[] = []) => {
    const client = new pg.Client({ connectionString, types: pgTypes as never });
    await client.connect();
    try {
      return (await client.query(text, params as unknown[])).rows as Row[];
    } finally {
      await client.end().catch(() => {});
    }
  };
}

/** Where queries go: through Hyperdrive, or straight to DATABASE_URL. */
export type DbTarget = { via: "hyperdrive" | "direct"; connectionString: string };

/**
 * DATABASE_DRIVER=hyperdrive with a HYPERDRIVE binding selects Hyperdrive
 * (production); anything else connects straight to DATABASE_URL. Null when
 * nothing is configured.
 */
export function resolveDbTarget(
  read: (key: string) => string | undefined,
  hyperdrive: { connectionString?: string } | undefined,
): DbTarget | null {
  if (read("DATABASE_DRIVER")?.trim().toLowerCase() === "hyperdrive") {
    const cs = hyperdrive?.connectionString;
    if (cs) return { via: "hyperdrive", connectionString: cs };
    console.error(
      "DATABASE_DRIVER=hyperdrive but there is no HYPERDRIVE binding; using DATABASE_URL.",
    );
  }
  const url = read("DATABASE_URL")?.trim();
  return url ? { via: "direct", connectionString: url } : null;
}

/** The Worker's HYPERDRIVE binding, if any (undefined outside Workers). */
async function hyperdriveBinding(): Promise<{ connectionString?: string } | undefined> {
  try {
    const { env } = await import("cloudflare:workers");
    return (env as unknown as { HYPERDRIVE?: { connectionString?: string } }).HYPERDRIVE;
  } catch {
    return undefined;
  }
}

const LOCAL_DB_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/**
 * True when a connection string points at this machine: localhost, a
 * loopback address, or a Unix socket. pg lets a `host` query parameter
 * override the URL's host, so that wins when present. Anything that doesn't
 * parse as a URL counts as remote.
 */
export function isLocalDatabaseUrl(connectionString: string): boolean {
  // `postgresql://user@/db` (empty host: the default Unix socket) is valid for
  // libpq but not for URL(); give it a local host so it parses.
  const normalized = connectionString.replace(
    /^([a-z][a-z0-9+.-]*:\/\/[^/?#@]*)@(?=[/?#]|$)/i,
    "$1@localhost",
  );
  let url: URL;
  try {
    url = new URL(normalized);
  } catch {
    return false;
  }
  const host = url.searchParams.get("host") ?? url.hostname;
  if (!host || host.startsWith("/")) return true;
  return LOCAL_DB_HOSTS.has(host.toLowerCase());
}

/** Set to 1 to let local development reach a database on another machine. */
export const ALLOW_REMOTE_DEV_DATABASE = "ALLOW_REMOTE_DEV_DATABASE";

/**
 * Local development (`astro dev`) may only reach a database on this machine,
 * so a stray .env can't send dev traffic to production (issue #18). The
 * check covers both drivers: the local Hyperdrive binding's connection string
 * and DATABASE_URL. ALLOW_REMOTE_DEV_DATABASE=1 lifts it. Builds (the
 * deployed Worker, `astro preview`) aren't checked.
 */
export function checkDevDbTarget(
  target: DbTarget | null,
  read: (key: string) => string | undefined,
  isDev: boolean,
): DbTarget | null {
  if (!isDev || !target || isLocalDatabaseUrl(target.connectionString)) return target;
  if (read(ALLOW_REMOTE_DEV_DATABASE)?.trim() === "1") return target;
  throw new Error(
    `Local development refused a database on another machine (${target.via === "hyperdrive" ? "Hyperdrive local connection string" : "DATABASE_URL"}). Point it at a local Postgres (docs/guide/local-dev.md), or set ${ALLOW_REMOTE_DEV_DATABASE}=1 to allow it.`,
  );
}

/** The current target, for code that needs a connection of its own (Better Auth). */
export async function currentDbTarget(): Promise<DbTarget | null> {
  const target = resolveDbTarget(getRuntimeEnv, await hyperdriveBinding());
  return checkDevDbTarget(target, getRuntimeEnv, import.meta.env.DEV === true);
}

/** Error thrown for every failed query: says which statement failed, never the URL or the values. */
export class DbQueryError extends Error {
  readonly cause: unknown;
  constructor(statement: string, cause: unknown) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    super(`Database query failed (${statement}): ${reason}`);
    this.name = "DbQueryError";
    this.cause = cause;
  }
}

/** First words of a statement, for errors and logs ("select ... from push_subscriptions"). */
export function describeStatement(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  const table = /\b(?:from|into|update|join)\s+([a-z_."]+)/i.exec(flat)?.[1];
  const verb = flat.split(" ")[0]?.toLowerCase() ?? "query";
  return table ? `${verb} ${table}` : verb;
}

/**
 * Run one SQL statement and return its rows. Throws DbQueryError on failure;
 * callers decide whether that is fatal or logged.
 */
export async function query<Row = Record<string, unknown>>(
  text: string,
  params: readonly unknown[] = [],
): Promise<Row[]> {
  let run = testRunner;
  if (!run) {
    let target: DbTarget | null;
    try {
      target = await currentDbTarget();
    } catch (error) {
      throw new DbQueryError(describeStatement(text), error);
    }
    if (!target) {
      // Unit tests set this hook (src/test/unitSetup.ts) so a query nobody mocked fails the test.
      (globalThis as { __unconfiguredQuery?: (statement: string) => void }).__unconfiguredQuery?.(
        describeStatement(text),
      );
      throw new DbQueryError(describeStatement(text), new Error("DATABASE_URL is not set"));
    }
    const key = `${target.via}:${target.connectionString}`;
    if (cached?.url !== key) cached = { url: key, run: pgRunner(target.connectionString) };
    run = cached.run;
  }
  try {
    return await run<Row>(text, params);
  } catch (error) {
    throw new DbQueryError(describeStatement(text), error);
  }
}

/** Tests only: send queries to a local Postgres (see src/test/db.ts). */
export function setQueryRunnerForTests(runner: QueryRunner | null): void {
  testRunner = runner;
}
