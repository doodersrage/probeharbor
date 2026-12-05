import { describe, expect, it, vi } from "vitest";

const clients: Array<{ types?: { getTypeParser: (oid: number) => (t: string) => unknown } }> = [];
vi.mock("pg", async (orig) => {
  const real = await orig<typeof import("pg")>();
  class Client {
    constructor(options: (typeof clients)[number]) {
      clients.push(options);
    }
    async connect() {}
    async query() {
      return { rows: [] };
    }
    async end() {}
  }
  return { ...real, default: { ...real.default, Client } };
});

import { pgRunner } from "./client";

describe("pgRunner", () => {
  it("gives each client the app's type parsers (counts as numbers, dates as text)", async () => {
    await pgRunner("postgres://u:p@example.invalid/db")("select count(*) as n", [1]);
    const parse = clients[0]?.types?.getTypeParser;
    expect(parse?.(20)("12")).toBe(12); // bigint
    expect(parse?.(1082)("2026-11-07")).toBe("2026-11-07"); // date stays text
    expect(parse?.(1184)("2026-11-07 16:02:33.474049+00")).toBe("2026-11-07T16:02:33.474049+00:00"); // timestamptz
  });
});

describe("resolveDbTarget", () => {
  const env = (vars: Record<string, string>) => (k: string) => vars[k];
  const hd = { connectionString: "postgresql://hd.invalid/db" };

  it("connects straight to DATABASE_URL by default, with or without a binding", async () => {
    const { resolveDbTarget } = await import("./client");
    expect(resolveDbTarget(env({ DATABASE_URL: "postgresql://db.invalid/db" }), hd)).toEqual({
      via: "direct",
      connectionString: "postgresql://db.invalid/db",
    });
  });

  it("uses Hyperdrive only when DATABASE_DRIVER=hyperdrive and the binding exists", async () => {
    const { resolveDbTarget } = await import("./client");
    expect(
      resolveDbTarget(
        env({ DATABASE_DRIVER: " Hyperdrive ", DATABASE_URL: "postgresql://n/db" }),
        hd,
      ),
    ).toEqual({
      via: "hyperdrive",
      connectionString: hd.connectionString,
    });
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      resolveDbTarget(
        env({ DATABASE_DRIVER: "hyperdrive", DATABASE_URL: "postgresql://n/db" }),
        undefined,
      ),
    ).toEqual({
      via: "direct",
      connectionString: "postgresql://n/db",
    });
    expect(err).toHaveBeenCalledWith(expect.stringContaining("no HYPERDRIVE binding"));
    err.mockRestore();
  });

  it("is null when nothing is configured", async () => {
    const { resolveDbTarget } = await import("./client");
    expect(resolveDbTarget(env({}), undefined)).toBeNull();
    expect(resolveDbTarget(env({ DATABASE_DRIVER: "hyperdrive" }), undefined)).toBeNull();
  });
});

describe("isLocalDatabaseUrl", () => {
  it("accepts localhost, loopback addresses and Unix sockets", async () => {
    const { isLocalDatabaseUrl } = await import("./client");
    for (const url of [
      "postgresql://dev:dev@localhost:5432/probeharbor_dev",
      "postgres://dev@127.0.0.1/probeharbor_dev",
      "postgresql://dev@[::1]:5432/probeharbor_dev",
      "postgresql://dev@LOCALHOST/probeharbor_dev",
      "postgresql:///probeharbor_dev",
      "postgresql://dev@/probeharbor_dev?host=/var/run/postgresql",
    ]) {
      expect(isLocalDatabaseUrl(url), url).toBe(true);
    }
  });

  it("matches the scripts' copy of the rule (scripts/lib/localDb.mjs)", async () => {
    const { isLocalDatabaseUrl } = await import("./client");
    const { isLocalDatabaseUrl: scriptRule } = await import("../../../scripts/lib/localDb.mjs");
    for (const url of [
      "postgresql://dev@localhost:5432/d",
      "postgresql://dev@/d?host=/tmp",
      "postgresql:///d",
      "postgresql://u@db.example.invalid/d",
      "postgresql://u@localhost/d?host=db.example.invalid",
      "host=localhost dbname=d",
    ]) {
      expect(scriptRule(url), url).toBe(isLocalDatabaseUrl(url));
    }
  });

  it("refuses other hosts, a host parameter that overrides a local host, and non-URLs", async () => {
    const { isLocalDatabaseUrl } = await import("./client");
    for (const url of [
      "postgresql://user:pw@db.example.invalid:5432/app?sslmode=require",
      "postgresql://user@10.0.0.5/app",
      "postgresql://user@localhost.example.invalid/app",
      "postgresql://user@localhost/app?host=db.example.invalid",
      "postgresql://user@/app?host=db.example.invalid",
      "host=localhost dbname=app",
      "",
    ]) {
      expect(isLocalDatabaseUrl(url), url).toBe(false);
    }
  });
});

describe("checkDevDbTarget", () => {
  const env = (vars: Record<string, string>) => (k: string) => vars[k];
  const remote = {
    via: "direct" as const,
    connectionString: "postgresql://u:secretpw@db.example.invalid/app",
  };
  const remoteHd = {
    via: "hyperdrive" as const,
    connectionString: "postgresql://u@db.example.invalid/app",
  };
  const local = {
    via: "direct" as const,
    connectionString: "postgresql://dev@127.0.0.1:5432/probeharbor_dev",
  };

  it("refuses a remote target in development, for both drivers, without printing the URL", async () => {
    const { checkDevDbTarget } = await import("./client");
    expect(() => checkDevDbTarget(remote, env({}), true)).toThrow(
      /DATABASE_URL.*ALLOW_REMOTE_DEV_DATABASE=1/,
    );
    expect(() => checkDevDbTarget(remoteHd, env({}), true)).toThrow(
      /Hyperdrive local connection string/,
    );
    expect(() => checkDevDbTarget(remote, env({}), true)).not.toThrow(/secretpw|example\.invalid/);
  });

  it("allows a local target, an explicit override, and anything outside development", async () => {
    const { checkDevDbTarget } = await import("./client");
    expect(checkDevDbTarget(local, env({}), true)).toBe(local);
    expect(checkDevDbTarget(remote, env({ ALLOW_REMOTE_DEV_DATABASE: "1" }), true)).toBe(remote);
    expect(() =>
      checkDevDbTarget(remote, env({ ALLOW_REMOTE_DEV_DATABASE: "true" }), true),
    ).toThrow();
    expect(checkDevDbTarget(remote, env({}), false)).toBe(remote);
    expect(checkDevDbTarget(null, env({}), true)).toBeNull();
  });
});
