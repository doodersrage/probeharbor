import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * fetchThermostatAnnotationForHousehold adds the thermostat line to freeze
 * alerts only while the household owner's plan includes thermostat context
 * (issue #17). No database: every lookup is mocked.
 */

const mockListConnections = vi.fn();
vi.mock("./thermostatConnections", () => ({
  listConnectionsForHousehold: (...a: unknown[]) => mockListConnections(...a),
}));

const mockGetFirstOwnerId = vi.fn();
vi.mock("./householdRecord", () => ({
  getFirstOwnerId: (...a: unknown[]) => mockGetFirstOwnerId(...a),
}));

const mockGetUserEntitlements = vi.fn();
vi.mock("./entitlements", () => ({
  getUserEntitlements: (...a: unknown[]) => mockGetUserEntitlements(...a),
}));

const mockResolveAccessToken = vi.fn();
vi.mock("./thermostatOAuth", () => ({
  // A deployment with Nest keys configured.
  listConfiguredThermostatProviders: () => ["nest"],
  resolveAccessTokenForHousehold: (...a: unknown[]) => mockResolveAccessToken(...a),
  forceRefreshAccessTokenForHousehold: vi.fn(),
}));

const nestDevices = {
  devices: [
    {
      type: "sdm.devices.types.THERMOSTAT",
      traits: {
        "sdm.devices.traits.Temperature": { ambientTemperatureCelsius: 20 },
        "sdm.devices.traits.ThermostatMode": { mode: "HEAT" },
      },
    },
  ],
};

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubEnv("NEST_PROJECT_ID", "nest-project-uuid");
  fetchMock = vi
    .fn()
    .mockImplementation(async () => new Response(JSON.stringify(nestDevices), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  mockListConnections.mockReset().mockResolvedValue([{ provider: "nest" }]);
  mockGetFirstOwnerId.mockReset().mockResolvedValue("owner-1");
  mockGetUserEntitlements.mockReset().mockResolvedValue({ canUseThermostatIntegration: true });
  mockResolveAccessToken.mockReset().mockResolvedValue("token");
});

async function annotate() {
  const { fetchThermostatAnnotationForHousehold } = await import("./thermostatCorrelation");
  return fetchThermostatAnnotationForHousehold("house-1", "en");
}

describe("fetchThermostatAnnotationForHousehold", () => {
  it("adds the thermostat line while the owner is on a plan with thermostat context", async () => {
    const line = await annotate();
    expect(line).toMatch(/68/);
    expect(mockGetUserEntitlements).toHaveBeenCalledWith("owner-1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("adds nothing after a downgrade, and never uses the stored token", async () => {
    mockGetUserEntitlements.mockResolvedValue({ canUseThermostatIntegration: false });
    expect(await annotate()).toBeNull();
    expect(mockResolveAccessToken).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("checks the plan only for households with a connection", async () => {
    mockListConnections.mockResolvedValue([]);
    expect(await annotate()).toBeNull();
    expect(mockGetFirstOwnerId).not.toHaveBeenCalled();
    expect(mockGetUserEntitlements).not.toHaveBeenCalled();
  });

  it("adds nothing when the household has no owner", async () => {
    mockGetFirstOwnerId.mockResolvedValue(null);
    expect(await annotate()).toBeNull();
    expect(mockResolveAccessToken).not.toHaveBeenCalled();
  });

  it("fails closed (no line, no throw) when the plan can't be read", async () => {
    mockGetUserEntitlements.mockRejectedValue(new Error("db down"));
    expect(await annotate()).toBeNull();
    mockGetUserEntitlements.mockResolvedValue({ canUseThermostatIntegration: true });
    mockGetFirstOwnerId.mockRejectedValue(new Error("db down"));
    expect(await annotate()).toBeNull();
    expect(mockResolveAccessToken).not.toHaveBeenCalled();
  });
});
