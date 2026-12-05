import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { testDatabaseUrl, useTestDatabase } from "../test/db";

/** `pnpm db:seed` (scripts/db-seed-demo.mjs) against the migrated test database. */
const { client } = useTestDatabase();

const dir = mkdtempSync(path.join(tmpdir(), "probeharbor-seed-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function runSeed() {
  const envFile = path.join(dir, "seed.env");
  writeFileSync(envFile, `DATABASE_URL=${testDatabaseUrl(process.env.PROBEHARBOR_TEST_DB!)}\n`);
  return spawnSync(
    process.execPath,
    [path.resolve(__dirname, "../../scripts/db-seed-demo.mjs"), "--env-file", envFile],
    { encoding: "utf8" },
  );
}

describe("db:seed", () => {
  it("creates the demo account with a credential login, then does nothing on a second run", async () => {
    const first = runSeed();
    expect(first.stderr + first.stdout).toContain("Seeded 2 devices, 5 sensors");
    expect(first.status).toBe(0);

    const { rows } = await client().query<{ same_id: boolean; provider: string }>(
      `select a."accountId" = a."userId"::text as same_id, a."providerId" as provider
       from public.auth_accounts a
       join public.auth_users u on u.id = a."userId"
       where u.email = 'demo@probeharbor.test'`,
    );
    expect(rows).toEqual([{ same_id: true, provider: "credential" }]);

    const second = runSeed();
    expect(second.status).toBe(0);
    expect(second.stdout).toContain("Nothing changed.");
  });
});
