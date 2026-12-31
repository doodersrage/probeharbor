import type { APIContext } from "astro";
import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  auth: vi.fn(),
  entitlements: vi.fn(),
  listLeakEvents: vi.fn(),
}));
vi.mock("../../../lib/auth", () => ({ getAuthFromCookies: m.auth }));
vi.mock("../../../lib/entitlements", () => ({ getUserEntitlements: m.entitlements }));
vi.mock("../../../lib/households", () => ({
  getOrCreateHouseholdForUser: async () => ({ householdId: "hh-1" }),
}));
vi.mock("../../../lib/devices", () => ({
  listHouseholdDevices: async () => ({
    devices: [{ name: "Basement", sensors: [{ id: "leak-1", label: "Sump", kind: "flood" }] }],
  }),
}));
vi.mock("../../../lib/db/leaks", () => ({ listLeakEvents: m.listLeakEvents }));

import { LEAK_CSV_LIMIT } from "../../../lib/leakEvents";
import { GET } from "./export.csv";

const get = (query = "") =>
  GET({
    url: new URL(`https://example.com/api/leak-events/export.csv${query}`),
    cookies: { get: () => undefined },
    locals: {},
  } as unknown as APIContext);
const row = {
  id: "e1",
  sensor_id: "leak-1",
  label: "=Sump",
  started_at: "2026-12-30T10:00:00.000Z",
  ended_at: "2026-12-30T10:20:00.000Z",
};

beforeEach(() => {
  m.auth.mockReset().mockResolvedValue({ session: {}, user: { id: "u", email: "a@example.com" } });
  m.entitlements.mockReset().mockResolvedValue({ canDownloadCsv: true, historyDays: 365 });
  m.listLeakEvents.mockReset().mockResolvedValue([row]);
});

describe("GET /api/leak-events/export.csv", () => {
  it("needs a session and a plan with CSV, before reading any history", async () => {
    m.entitlements.mockResolvedValue({ canDownloadCsv: false, historyDays: 7 });
    expect((await get()).status).toBe(403);
    m.auth.mockResolvedValue({ session: null, user: null });
    expect((await get()).status).toBe(401);
    expect(m.listLeakEvents).not.toHaveBeenCalled();
  });

  it("exports the household's leaks, with formulas defused", async () => {
    const res = await get();
    expect(res.status).toBe(200);
    const [header, line] = (await res.text()).split("\n");
    expect(header).toBe("sensor,device,wet_from_utc,dry_at_utc,wet_minutes");
    expect(line).toMatch(
      /'=Sump"?,Basement,2026-12-30T10:00:00.000Z,2026-12-30T10:20:00.000Z,20.0$/,
    );
    expect(m.listLeakEvents.mock.calls[0]![0]).toBe("hh-1");
  });

  it("filters by an own sensor and ignores an unknown one", async () => {
    await get("?sensor=leak-1");
    await get("?sensor=someone-elses");
    expect(m.listLeakEvents.mock.calls.map((c) => c[4])).toEqual(["leak-1", null]);
  });

  it("never starts before the plan's history", async () => {
    m.entitlements.mockResolvedValue({ canDownloadCsv: true, historyDays: 30 });
    await get("?from=2020-01-01");
    expect(Date.parse(m.listLeakEvents.mock.calls[0]![1])).toBeGreaterThan(
      Date.now() - 32 * 86_400_000,
    );
  });

  it("refuses a partial or failed file", async () => {
    m.listLeakEvents.mockResolvedValue(Array(LEAK_CSV_LIMIT + 1).fill(row));
    expect((await get()).status).toBe(422);
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    m.listLeakEvents.mockRejectedValue(new Error("db down"));
    expect((await get()).status).toBe(500);
    errors.mockRestore();
  });
});
