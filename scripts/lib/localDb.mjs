/**
 * Whether a Postgres connection string points at this machine. Same rule as
 * isLocalDatabaseUrl in src/lib/db/client.ts (scripts can't import the app's
 * TypeScript): localhost, a loopback address or a Unix socket; a `host` query
 * parameter wins over the URL's host; anything that isn't a URL is remote.
 */
const LOCAL_DB_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function isLocalDatabaseUrl(connectionString) {
  const normalized = String(connectionString ?? "").replace(
    /^([a-z][a-z0-9+.-]*:\/\/[^/?#@]*)@(?=[/?#]|$)/i,
    "$1@localhost",
  );
  let url;
  try {
    url = new URL(normalized);
  } catch {
    return false;
  }
  const host = url.searchParams.get("host") ?? url.hostname;
  if (!host || host.startsWith("/")) return true;
  return LOCAL_DB_HOSTS.has(host.toLowerCase());
}
