import { describe, expect, it } from "vitest";
import { libpqEnv, nodePgConfig, sslModeOf } from "../../scripts/lib/pgConnection.mjs";

const remote = (query = "") =>
  new URL(`postgresql://us%40er:p%2Fw@db.example.invalid:6543/app${query}`);

describe("database script connections (issue #23)", () => {
  it.each([
    "",
    "?sslmode=require",
    "?sslmode=prefer",
    "?sslmode=verify-ca",
    "?sslmode=verify-full",
  ])("verifies a remote server's certificate with %j", (query) => {
    expect(libpqEnv(remote(query), {})).toMatchObject({
      PGSSLMODE: "verify-full",
      PGSSLROOTCERT: "system",
    });
    expect(nodePgConfig(remote(query)).ssl).toEqual({ rejectUnauthorized: true });
  });

  it("skips verification only when the URL says so", () => {
    expect(libpqEnv(remote("?sslmode=no-verify"), { PGSSLROOTCERT: "system" })).not.toHaveProperty(
      "PGSSLROOTCERT",
    );
    expect(libpqEnv(remote("?sslmode=no-verify"), {}).PGSSLMODE).toBe("require");
    expect(nodePgConfig(remote("?sslmode=no-verify")).ssl).toEqual({ rejectUnauthorized: false });
    expect(sslModeOf(remote("?sslmode=disable"))).toBe("disable");
  });

  it.each(["localhost", "127.0.0.1", "[::1]"])("uses no SSL on this machine (%s)", (host) => {
    const url = new URL(`postgres://u:p@${host}:5432/db`);
    expect(libpqEnv(url, {}).PGSSLMODE).toBe("disable");
    expect(nodePgConfig(url).ssl).toBe(false);
  });

  it("decodes the URL's parts and passes a custom CA to libpq", () => {
    expect(libpqEnv(remote("?sslrootcert=/etc/ca.pem"), { PATH: "/bin" })).toEqual({
      PATH: "/bin",
      PGHOST: "db.example.invalid",
      PGPORT: "6543",
      PGUSER: "us@er",
      PGPASSWORD: "p/w",
      PGDATABASE: "app",
      PGSSLMODE: "verify-full",
      PGSSLROOTCERT: "/etc/ca.pem",
    });
  });
});
