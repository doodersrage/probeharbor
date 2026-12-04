import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * When a deployment removes a provider's OAuth keys (probeharbor.dev and Nest),
 * households that still have a stored connection are skipped by the history
 * job, not reported as a job failure, and users see plain wording instead of
 * an operator hint. Uses the real configuration check; every lookup that
 * would touch the database is mocked.
 */

const mockListHouseholds = vi.fn();
vi.mock("./households", () => ({
  listHouseholdIdsForCron: (...a: unknown[]) => mockListHouseholds(...a),
}));

const mockGetUserEntitlements = vi.fn();
vi.mock("./entitlements", () => ({
  getUserEntitlements: (...a: unknown[]) => mockGetUserEntitlements(...a),
}));

const mockListConnections = vi.fn();
vi.mock("./thermostatConnections", () => ({
  listConnectionsForHousehold: (...a: unknown[]) => mockListConnections(...a),
  getConnectionForHousehold: vi.fn(),
  updateTokensAfterRefresh: vi.fn(),
}));

const mockInsertSnapshot = vi.fn();
vi.mock("./db/thermostats", () => ({
  insertSnapshot: (...a: unknown[]) => mockInsertSnapshot(...a),
}));

const mockResolveAccessToken = vi.fn();
vi.mock("./thermostatOAuth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./thermostatOAuth")>()),
  resolveAccessTokenForHousehold: (...a: unknown[]) => mockResolveAccessToken(...a),
}));

const NEST_KEYS = ["NEST_CLIENT_ID", "NEST_CLIENT_SECRET", "NEST_PROJECT_ID"] as const;

const fetchSpy = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  for (const key of NEST_KEYS) vi.stubEnv(key, "");
  vi.stubEnv("ECOBEE_CLIENT_ID", "");
  vi.stubGlobal("fetch", fetchSpy);
  mockListHouseholds.mockResolvedValue([{ householdId: "hh-nest", ownerUserId: "owner-pro" }]);
  mockGetUserEntitlements.mockResolvedValue({ canUseThermostatIntegration: true });
  mockListConnections.mockResolvedValue([{ provider: "nest", externalDeviceId: "dev-1" }]);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("thermostat provider no longer configured on this deployment", () => {
  it("skips the household in the history job instead of failing it", async () => {
    const { collectThermostatSnapshotsForAllHouseholds } = await import("./thermostatSnapshots");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const result = await collectThermostatSnapshotsForAllHouseholds();

    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual(["hh-nest: not_configured"]);
    expect(result.householdsProcessed).toBe(1);
    expect(result.snapshotsSaved).toBe(0);
    // Nothing is read: no stored token is used and nothing is sent to Google.
    expect(mockResolveAccessToken).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockInsertSnapshot).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("treats a half-configured Nest (project id missing) the same way", async () => {
    vi.stubEnv("NEST_CLIENT_ID", "client");
    vi.stubEnv("NEST_CLIENT_SECRET", "secret");
    const { collectThermostatSnapshotsForHousehold } = await import("./thermostatSnapshots");

    const result = await collectThermostatSnapshotsForHousehold("hh-nest", "owner-pro");

    expect(result).toEqual({ saved: false, error: "not_configured" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows users plain wording, not the operator variable name", async () => {
    const { fetchThermostatContextWithStatus } = await import("./thermostatCorrelation");

    for (const locale of ["en", "es", "fr", "de", "pt-br"] as const) {
      const result = await fetchThermostatContextWithStatus("hh-nest", "nest", locale);
      expect(result.snapshot).toBeNull();
      expect(result.fetchError).toBe("not_configured");
      expect(result.fetchHint).toBeTruthy();
      expect(result.fetchHint).not.toMatch(/NEST_|PROJECT_ID|deploy/i);
    }
    const en = await fetchThermostatContextWithStatus("hh-nest", "nest", "en");
    expect(en.fetchHint).toBe(
      "Thermostat readings aren’t available on this site. Earlier readings stay in your history, and you can disconnect the thermostat under Dashboard → Devices.",
    );
  });

  it("still reads a provider that is configured", async () => {
    for (const key of NEST_KEYS) vi.stubEnv(key, `${key.toLowerCase()}-value`);
    mockResolveAccessToken.mockResolvedValue(null);
    const { collectThermostatSnapshotsForHousehold } = await import("./thermostatSnapshots");

    const result = await collectThermostatSnapshotsForHousehold("hh-nest", "owner-pro");

    expect(mockResolveAccessToken).toHaveBeenCalledWith("hh-nest", "nest");
    expect(result).toEqual({ saved: false, error: "no_token" });
  });
});
