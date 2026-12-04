import { beforeEach, describe, expect, it, vi } from "vitest";
import type { APIContext } from "astro";
import type { HouseholdRole } from "../../../../lib/households";

/**
 * Disconnect works on any plan (issue #17): after a downgrade a household
 * must still be able to remove a thermostat connection. Uses the real role
 * check (requireHouseholdManager / canManageHousehold); only the household
 * lookups, auth and the delete are mocked. No database.
 */

const mockGetAuthFromCookies = vi.fn();
vi.mock("../../../../lib/auth", () => ({
  getAuthFromCookies: (...a: unknown[]) => mockGetAuthFromCookies(...a),
}));

const mockRole = vi.fn<() => HouseholdRole | null>();
vi.mock("../../../../lib/households", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../lib/households")>()),
  getUserHouseholdId: async () => "house-1",
  getUserHouseholdRole: async () => mockRole(),
}));

const mockGetUserEntitlements = vi.fn();
vi.mock("../../../../lib/entitlements", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../../../lib/entitlements")>()),
  getUserEntitlements: (...a: unknown[]) => mockGetUserEntitlements(...a),
}));

const mockDeleteConnection = vi.fn();
vi.mock("../../../../lib/thermostatConnections", () => ({
  deleteConnection: (...a: unknown[]) => mockDeleteConnection(...a),
}));

function makeContext(provider: string): APIContext {
  const form = new FormData();
  form.set("redirect", "/dashboard/devices?view=setup&tab=thermostat");
  return {
    params: { provider },
    request: { formData: () => Promise.resolve(form) } as unknown as Request,
    cookies: {},
    redirect: (path: string) => new Response(null, { status: 302, headers: { Location: path } }),
  } as unknown as APIContext;
}

beforeEach(() => {
  mockGetAuthFromCookies.mockReset().mockResolvedValue({
    session: { access_token: "at" },
    user: { id: "user-1" },
  });
  mockRole.mockReset();
  mockGetUserEntitlements.mockReset().mockResolvedValue({ canUseThermostatIntegration: false });
  mockDeleteConnection.mockReset().mockResolvedValue(undefined);
});

describe("POST /api/integrations/[provider]/disconnect, any plan", () => {
  it.each<HouseholdRole>(["owner", "member"])(
    "lets a %s disconnect without a plan that includes thermostats",
    async (role) => {
      mockRole.mockReturnValue(role);
      const { POST } = await import("./disconnect");

      const response = await POST(makeContext("ecobee"));

      expect(mockDeleteConnection).toHaveBeenCalledWith("house-1", "ecobee");
      expect(response.headers.get("Location")).toContain("thermostat_disconnected=ecobee");
      expect(mockGetUserEntitlements).not.toHaveBeenCalled();
    },
  );

  it.each<HouseholdRole>(["viewer", "property_manager", "alert_only"])(
    "refuses a %s",
    async (role) => {
      mockRole.mockReturnValue(role);
      const { POST } = await import("./disconnect");

      const response = await POST(makeContext("nest"));

      expect(mockDeleteConnection).not.toHaveBeenCalled();
      expect(response.headers.get("Location")).toContain("error=manager_required");
    },
  );
});
