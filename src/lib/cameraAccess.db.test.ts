/**
 * GET /api/camera/access on Postgres: the household owner's current plan
 * decides, per device key, and no other household's plan leaks in.
 */
import { createHash } from "node:crypto";
import type { APIContext } from "astro";
import { afterEach, describe, expect, it, vi } from "vitest";
import { insertTestUser, useTestDatabase } from "../test/db";

const { runtimeEnv } = vi.hoisted(() => ({ runtimeEnv: {} as Record<string, string | undefined> }));
vi.mock("./runtimeEnv", () => ({
  getRuntimeEnv: (name: string) => runtimeEnv[name],
  hasRuntimeEnv: (name: string) => runtimeEnv[name] !== undefined,
}));

const planOf = new Map<string, string>();
const planCheck = vi.fn(async (userId: string, group: string) => planOf.get(userId) === group);
vi.mock("./adminAccess", () => ({
  MEMBER_GROUP_NAME: "member",
  isUserAdmin: async () => false,
  isUserInGroup: (userId: string, group: string) => planCheck(userId, group),
}));

import { GET } from "../pages/api/camera/access";
import { resetIngestRateLimitStateForTests } from "./ingestLimits";

const db = useTestDatabase();
const ask = (key?: string) =>
  GET({
    request: new Request("https://example.com/api/camera/access", {
      headers: key ? { "X-Ingest-Key": key } : {},
    }),
  } as unknown as APIContext);

async function home(name: string, plan: string) {
  const userId = await insertTestUser(db.client(), `${name}@example.com`);
  planOf.set(userId, plan);
  const member = await db
    .client()
    .query("select household_id from public.household_members where user_id = $1", [userId]);
  const householdId = member.rows[0].household_id as string;
  const key = `${name}-key-0123456789abcdef`;
  await db.client().query(
    `insert into public.devices (household_id, name, source, ingest_key_hash, ingest_key_prefix)
     values ($1, 'Camera', 'push', $2, 'cam')`,
    [householdId, createHash("sha256").update(key).digest("hex")],
  );
  return { userId, householdId, key };
}

afterEach(() => {
  planOf.clear();
  planCheck.mockClear();
  resetIngestRateLimitStateForTests();
  runtimeEnv.MAINTENANCE_MODE = undefined;
});

describe("GET /api/camera/access", () => {
  it.each([
    ["free", false],
    ["member", false],
    ["pro", true],
    ["portfolio", true],
  ])("%s plan: allowed is %s", async (plan, allowed) => {
    const { key } = await home("a", plan);
    const res = await ask(key);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ allowed });
  });

  it("follows a downgrade", async () => {
    const { key, userId } = await home("a", "pro");
    expect(await (await ask(key)).json()).toEqual({ allowed: true });
    planOf.set(userId, "free");
    expect(await (await ask(key)).json()).toEqual({ allowed: false });
  });

  it("uses the owner's plan, not a paying member's or another household's", async () => {
    const free = await home("free", "free");
    const paid = await home("paid", "pro");
    await db
      .client()
      .query(
        "insert into public.household_members (household_id, user_id, role) values ($1, $2, 'member')",
        [free.householdId, paid.userId],
      );
    expect(await (await ask(free.key)).json()).toEqual({ allowed: false });
    expect(await (await ask(paid.key)).json()).toEqual({ allowed: true });
  });

  it("refuses a missing or unknown key", async () => {
    expect((await ask()).status).toBe(401);
    expect((await ask("nope")).status).toBe(401);
  });

  it("answers 503, never a guess, when the plan can't be read or during maintenance", async () => {
    const { key } = await home("a", "pro");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    planCheck.mockRejectedValueOnce(new Error("down"));
    expect((await ask(key)).status).toBe(503);
    log.mockRestore();
    runtimeEnv.MAINTENANCE_MODE = "1";
    expect((await ask(key)).status).toBe(503);
  });

  it("limits repeated checks", async () => {
    const { key } = await home("a", "pro");
    let last = 200;
    for (let i = 0; i < 61; i++) last = (await ask(key)).status;
    expect(last).toBe(429);
  });

  it("leaves the device's last-seen time alone", async () => {
    const { key, householdId } = await home("a", "pro");
    await ask(key);
    const { rows } = await db
      .client()
      .query("select last_seen_at from public.devices where household_id = $1", [householdId]);
    expect(rows[0].last_seen_at).toBeNull();
  });
});
