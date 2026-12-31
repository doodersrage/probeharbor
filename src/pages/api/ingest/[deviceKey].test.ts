import { beforeEach, describe, expect, it, vi } from "vitest";
import type { APIContext } from "astro";

const mockCheckEdgeRateLimit = vi.fn();
vi.mock("../../../lib/edgeRateLimit", () => ({
  checkEdgeRateLimit: (...a: unknown[]) => mockCheckEdgeRateLimit(...a),
}));

const mockCheckIngestRateLimit = vi.fn();
const mockReadJsonBodyWithLimit = vi.fn();
vi.mock("../../../lib/ingestLimits", () => ({
  checkIngestRateLimit: (...a: unknown[]) => mockCheckIngestRateLimit(...a),
  readJsonBodyWithLimit: (...a: unknown[]) => mockReadJsonBodyWithLimit(...a),
}));

const mockFindDeviceByIngestKeyHash = vi.fn();
const mockTouchDeviceLastSeen = vi.fn();
const mockUpdateDeviceMeta = vi.fn();
const mockUpsertDeviceSensor = vi.fn();
const mockListHouseholdDevices = vi.fn();
vi.mock("../../../lib/devices", () => ({
  findDeviceByIngestKeyHash: (...a: unknown[]) => mockFindDeviceByIngestKeyHash(...a),
  touchDeviceLastSeen: (...a: unknown[]) => mockTouchDeviceLastSeen(...a),
  updateDeviceMeta: (...a: unknown[]) => mockUpdateDeviceMeta(...a),
  upsertDeviceSensor: (...a: unknown[]) => mockUpsertDeviceSensor(...a),
  listHouseholdDevices: (...a: unknown[]) => mockListHouseholdDevices(...a),
}));

const mockInsertSensorReadings = vi.fn();
const mockFetchLatestSensorValues = vi.fn();
vi.mock("../../../lib/sensorReadings", () => ({
  insertSensorReadings: (...a: unknown[]) => mockInsertSensorReadings(...a),
  fetchLatestSensorValues: (...a: unknown[]) => mockFetchLatestSensorValues(...a),
}));

const mockParseIngestPayload = vi.fn();
const mockInferSensorKind = vi.fn();
vi.mock("../../../lib/ingestPayload", () => ({
  parseIngestPayload: (...a: unknown[]) => mockParseIngestPayload(...a),
  inferSensorKind: (...a: unknown[]) => mockInferSensorKind(...a),
}));

const mockParseTempFeedPayload = vi.fn();
vi.mock("../../../lib/tempFeedConfig", () => ({
  parseTempFeedPayload: (...a: unknown[]) => mockParseTempFeedPayload(...a),
}));

const mockDiscoverIngestPayload = vi.fn();
vi.mock("../../../lib/feedDiscovery", () => ({
  discoverIngestPayload: (...a: unknown[]) => mockDiscoverIngestPayload(...a),
}));

const mockEnsureDiscoveredPushSensors = vi.fn();
const mockLabelForPushSensorKey = vi.fn();
vi.mock("../../../lib/pushSensorDiscovery", () => ({
  ensureDiscoveredPushSensors: (...a: unknown[]) => mockEnsureDiscoveredPushSensors(...a),
  labelForPushSensorKey: (...a: unknown[]) => mockLabelForPushSensorKey(...a),
}));

const mockRecordIngestStat = vi.fn();
vi.mock("../../../lib/ingestStats", () => ({
  recordIngestStat: (...a: unknown[]) => mockRecordIngestStat(...a),
}));

const mockEnrichDeviceMetaHistories = vi.fn();
vi.mock("../../../lib/rssiHistory", () => ({
  enrichDeviceMetaHistories: (...a: unknown[]) => mockEnrichDeviceMetaHistories(...a),
}));

const mockListHouseholdMembers = vi.fn();
vi.mock("../../../lib/households", () => ({
  listHouseholdMembers: (...a: unknown[]) => mockListHouseholdMembers(...a),
}));

const mockGetAlertSettingsForUser = vi.fn();
vi.mock("../../../lib/notify", () => ({
  getAlertSettingsForUser: (...a: unknown[]) => mockGetAlertSettingsForUser(...a),
}));

const mockSendReadingWebhook = vi.fn();
vi.mock("../../../lib/readingWebhook", () => ({
  sendReadingWebhook: (...a: unknown[]) => mockSendReadingWebhook(...a),
}));

const mockGetUserRecord = vi.fn();
vi.mock("../../../lib/userRecords", () => ({
  getUserRecord: (...a: unknown[]) => mockGetUserRecord(...a),
}));

const mockRecordDoorSessions = vi.fn();
const mockRecordLeaks = vi.fn();
vi.mock("../../../lib/leakEvents", () => ({
  recordLeaksIfJustDried: (...a: unknown[]) => mockRecordLeaks(...a),
}));
vi.mock("../../../lib/doorEvents", () => ({
  recordDoorSessionsIfJustClosed: (...a: unknown[]) => mockRecordDoorSessions(...a),
}));

const mockGetHouseholdAlertHold = vi.fn();
vi.mock("../../../lib/db/householdHolds", () => ({
  getHouseholdAlertHold: (...a: unknown[]) => mockGetHouseholdAlertHold(...a),
}));

const mockSendThresholdAlertsIfNeeded = vi.fn();
vi.mock("../../../lib/alertNotifications", () => ({
  sendThresholdAlertsIfNeeded: (...a: unknown[]) => mockSendThresholdAlertsIfNeeded(...a),
  sendFloodAlertsIfNeeded: vi.fn().mockResolvedValue(undefined),
  maybeSendRuleAlerts: vi.fn().mockResolvedValue(undefined),
  buildAlertReadingsFromLatestSensors: vi.fn().mockReturnValue([]),
  buildFloodReadingsFromLatestSensors: vi.fn().mockReturnValue([]),
  fetchAlertSensorValues: (...a: unknown[]) => mockFetchLatestSensorValues(...a),
}));

function makeContext(
  options: { deviceKey?: string; headerKey?: string | null; body?: unknown } = {},
): APIContext {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (options.headerKey !== null && options.headerKey !== undefined) {
    headers.set("X-Ingest-Key", options.headerKey);
  } else if (options.headerKey === undefined && !options.deviceKey) {
    headers.set("X-Ingest-Key", "good-key");
  }
  return {
    params: { deviceKey: options.deviceKey ?? "_" },
    request: new Request("https://example.com/api/ingest/_", {
      method: "POST",
      headers,
      body: JSON.stringify(options.body ?? { temp: { "0": { c: 5, f: 41, h: 40 } } }),
    }),
  } as unknown as APIContext;
}

const device = {
  id: "device-1",
  name: "Garage Pi",
  household_id: "house-1",
  sensors: [],
  meta: {},
};

beforeEach(() => {
  mockGetHouseholdAlertHold
    .mockReset()
    .mockResolvedValue({ snoozeUntil: null, vacationUntil: null });
  mockCheckEdgeRateLimit.mockReset().mockResolvedValue(null);
  mockCheckIngestRateLimit.mockReset().mockReturnValue({ ok: true });
  mockReadJsonBodyWithLimit.mockReset().mockResolvedValue({
    ok: true,
    payload: { temp: { "0": { c: 5, f: 41, h: 40 } } },
  });
  mockFindDeviceByIngestKeyHash.mockReset().mockResolvedValue(device);
  mockDiscoverIngestPayload.mockReset().mockReturnValue([]);
  mockEnsureDiscoveredPushSensors.mockReset().mockResolvedValue({
    created: 0,
    error: null,
  });
  mockParseIngestPayload.mockReset().mockReturnValue({
    tempProbes: { "0": { c: 5, f: 41, h: 40 } },
    typed: [],
  });
  mockParseTempFeedPayload.mockReset().mockReturnValue({});
  mockLabelForPushSensorKey.mockReset().mockReturnValue(null);
  mockUpsertDeviceSensor
    .mockReset()
    .mockImplementation(
      async (
        _householdId: string,
        _deviceId: string,
        key: string,
        _label: string,
        kind: string,
      ) => ({
        sensor: { id: `${kind}-${key}` },
        error: null,
      }),
    );
  mockInsertSensorReadings
    .mockReset()
    .mockImplementation(async (rows: unknown[]) => ({ error: null, inserted: rows.length }));
  mockTouchDeviceLastSeen.mockReset().mockResolvedValue(undefined);
  mockUpdateDeviceMeta.mockReset().mockResolvedValue(undefined);
  mockRecordIngestStat.mockReset().mockResolvedValue(undefined);
  mockEnrichDeviceMetaHistories
    .mockReset()
    .mockImplementation((_meta: unknown, patch: Record<string, unknown>) => patch);
  mockListHouseholdMembers.mockReset().mockResolvedValue({ members: [] });
  mockListHouseholdDevices.mockReset().mockResolvedValue({ devices: [] });
  mockFetchLatestSensorValues.mockReset().mockResolvedValue([]);
  mockGetAlertSettingsForUser.mockReset().mockResolvedValue({});
  mockSendReadingWebhook.mockReset().mockResolvedValue(undefined);
  mockSendThresholdAlertsIfNeeded.mockReset().mockResolvedValue(undefined);
  mockRecordLeaks.mockReset().mockResolvedValue(undefined);
  mockRecordDoorSessions.mockReset().mockResolvedValue(undefined);
  mockGetUserRecord.mockReset().mockResolvedValue(null);
});

describe("POST /api/ingest/[deviceKey]", () => {
  it("answers 503 with Retry-After in maintenance mode, before touching the database", async () => {
    vi.stubEnv("MAINTENANCE_MODE", "1");
    try {
      const { POST } = await import("./[deviceKey]");
      const response = await POST(makeContext({ headerKey: "any-key" }));
      expect(response.status).toBe(503);
      expect(response.headers.get("Retry-After")).toBe("120");
      expect(mockFindDeviceByIngestKeyHash).not.toHaveBeenCalled();
      expect(mockInsertSensorReadings).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("returns 400 when the device key is missing", async () => {
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ deviceKey: "_", headerKey: null }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Missing device key" });
  });

  it("returns 401 for an invalid device key", async () => {
    mockFindDeviceByIngestKeyHash.mockResolvedValue(null);
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "bad-key" }));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "Invalid device key" });
  });

  it("returns 429 when rate limited", async () => {
    mockCheckIngestRateLimit.mockReturnValue({
      ok: false,
      error: "Too many requests",
      retryAfterSec: 5,
    });
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext());

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("5");
  });

  it("ingests classic temp readings and returns a success summary", async () => {
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));
    const body = await response.json();

    expect(mockFindDeviceByIngestKeyHash).toHaveBeenCalled();
    // Every device/sensor write names the key's own household.
    expect(mockEnsureDiscoveredPushSensors.mock.calls[0]?.slice(0, 2)).toEqual([
      "house-1",
      "device-1",
    ]);
    expect(mockUpsertDeviceSensor).toHaveBeenCalled();
    expect(
      mockUpsertDeviceSensor.mock.calls.every((c) => c[0] === "house-1" && c[1] === "device-1"),
    ).toBe(true);
    expect(mockInsertSensorReadings).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          sensor_id: "temperature-0",
          household_id: "house-1",
          value_num: 41,
        }),
        expect.objectContaining({
          sensor_id: "humidity-0",
          value_num: 40,
        }),
      ]),
      // Server-stamped readings never go through the duplicate skip.
      { skipDuplicates: false },
    );
    expect(mockTouchDeviceLastSeen).toHaveBeenCalledWith("house-1", "device-1");
    expect(mockRecordIngestStat).toHaveBeenCalledWith("house-1", "device-1", true);
    expect(response.status).toBe(200);
    expect(body).toEqual({ ok: true, readings: 2, sensors_created: 0 });
  });

  it("stores the good values and reports an implausible one instead of storing it", async () => {
    mockParseIngestPayload.mockReturnValue({
      tempProbes: {},
      typed: [
        { key: "temp1", kind: "temperature", value: -196.6 },
        { key: "temp2", kind: "temperature", value: 41 },
      ],
    });
    mockInferSensorKind.mockImplementation((_key: string, item: { kind: string }) => item.kind);
    const { POST } = await import("./[deviceKey]");
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const response = await POST(makeContext({ headerKey: "good-key" }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(mockInsertSensorReadings).toHaveBeenCalledWith(
      [expect.objectContaining({ value_num: 41 })],
      {
        skipDuplicates: false,
      },
    );
    expect((body as { rejected: unknown }).rejected).toEqual([
      { key: "temp1", kind: "temperature", value: -196.6, reason: "sensor_fault" },
    ]);
  });

  it("answers 400 with the reasons when every value is implausible", async () => {
    mockParseIngestPayload.mockReturnValue({
      tempProbes: {},
      typed: [{ key: "temp1", kind: "temperature", value: 185 }],
    });
    mockInferSensorKind.mockImplementation((_key: string, item: { kind: string }) => item.kind);
    const { POST } = await import("./[deviceKey]");
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const response = await POST(makeContext({ headerKey: "good-key" }));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "No valid sensor values",
      rejected: [{ key: "temp1", kind: "temperature", value: 185, reason: "sensor_fault" }],
    });
    expect(mockInsertSensorReadings).not.toHaveBeenCalled();
    expect(mockRecordIngestStat).toHaveBeenCalledWith("house-1", "device-1", false);
  });

  it("hides the database error from the device when storing fails", async () => {
    mockInsertSensorReadings.mockResolvedValue({
      error: 'relation "sensor_readings" violates constraint xyz',
      inserted: 0,
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));
    const text = await response.text();

    expect(response.status).toBe(500);
    expect(text).toBe(JSON.stringify({ error: "Could not store readings. Try again." }));
    expect(text).not.toContain("sensor_readings");
    expect(mockRecordIngestStat).toHaveBeenCalledWith("house-1", "device-1", false);
  });

  it("answers 500, not 'no sensor values', when no sensor could be saved", async () => {
    mockUpsertDeviceSensor.mockResolvedValue({ sensor: null, error: "connection reset" });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Could not store readings. Try again." });
    expect(mockInsertSensorReadings).not.toHaveBeenCalled();
  });

  it("ignores null or blank battery/rssi instead of recording 0", async () => {
    mockReadJsonBodyWithLimit.mockResolvedValue({
      ok: true,
      payload: { temp: { "0": { c: 5, f: 41, h: 40 } }, battery: null, rssi: "" },
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockUpdateDeviceMeta).not.toHaveBeenCalled();
    expect(mockTouchDeviceLastSeen).toHaveBeenCalledWith("house-1", "device-1");
  });

  it("records numeric-string battery and rssi values", async () => {
    mockReadJsonBodyWithLimit.mockResolvedValue({
      ok: true,
      payload: { temp: { "0": { c: 5, f: 41, h: 40 } }, battery_pct: "87", rssi: -61 },
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockEnrichDeviceMetaHistories).toHaveBeenCalledWith(
      expect.anything(),
      { battery_pct: 87, rssi: -61 },
      expect.any(String),
    );
  });

  it("keeps alerting later household members when one member's alerts throw", async () => {
    mockListHouseholdMembers.mockResolvedValue({
      members: [{ user_id: "user-a" }, { user_id: "user-b" }],
    });
    mockSendThresholdAlertsIfNeeded
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(undefined);
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));

    expect(response.status).toBe(200);
    expect(mockSendThresholdAlertsIfNeeded).toHaveBeenCalledTimes(2);
    expect(mockSendThresholdAlertsIfNeeded.mock.calls[1][0]).toBe("user-b");
    expect(mockSendThresholdAlertsIfNeeded.mock.calls[1][5]).toEqual(
      expect.objectContaining({ latestSensors: [] }),
    );
  });

  it("uses the device's loaded sensors instead of querying per reading", async () => {
    mockFindDeviceByIngestKeyHash.mockResolvedValue({
      ...device,
      sensors: [
        { id: "t0", key: "0", kind: "temperature", unit: "F" },
        { id: "h0", key: "0", kind: "humidity", unit: "%" },
      ],
    });
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));

    expect(response.status).toBe(200);
    expect(mockUpsertDeviceSensor).not.toHaveBeenCalled();
    expect(mockInsertSensorReadings).toHaveBeenCalledWith(
      [
        expect.objectContaining({ sensor_id: "t0", value_num: 41 }),
        expect.objectContaining({ sensor_id: "h0", value_num: 40 }),
      ],
      { skipDuplicates: false },
    );
  });

  it("still upserts a known temperature sensor whose unit needs correcting to °F", async () => {
    mockFindDeviceByIngestKeyHash.mockResolvedValue({
      ...device,
      sensors: [
        { id: "t0", key: "0", kind: "temperature", unit: "C" },
        { id: "h0", key: "0", kind: "humidity", unit: "%" },
      ],
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockUpsertDeviceSensor).toHaveBeenCalledTimes(1);
    expect(mockUpsertDeviceSensor).toHaveBeenCalledWith(
      "house-1",
      "device-1",
      "0",
      expect.any(String),
      "temperature",
      "F",
    );
  });

  it("looks up each household member once for webhooks and alerts together", async () => {
    mockGetUserRecord.mockImplementation(async (id: string) => ({
      id,
      email: `${id}@example.com`,
      user_metadata: {},
    }));
    mockListHouseholdMembers.mockResolvedValue({
      members: [{ user_id: "user-a" }, { user_id: "user-b" }],
    });
    mockGetAlertSettingsForUser.mockResolvedValue({
      readingWebhookUrl: "https://hooks.example.com/x",
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockListHouseholdMembers).toHaveBeenCalledTimes(1);
    expect(mockGetUserRecord).toHaveBeenCalledTimes(2);
    expect(mockGetUserRecord).toHaveBeenCalledWith("user-a");
    expect(mockGetUserRecord).toHaveBeenCalledWith("user-b");
    expect(mockGetAlertSettingsForUser).toHaveBeenCalledTimes(2);
    expect(mockSendReadingWebhook).toHaveBeenCalledTimes(2);
    expect(mockSendThresholdAlertsIfNeeded).toHaveBeenCalledTimes(2);
  });

  it("reads the household's hold once and holds this household's alerts with it, not the reading webhook", async () => {
    const until = new Date(Date.now() + 3600_000).toISOString();
    mockGetHouseholdAlertHold.mockResolvedValueOnce({ snoozeUntil: until, vacationUntil: null });
    mockListHouseholdMembers.mockResolvedValue({
      members: [{ user_id: "user-a" }, { user_id: "user-b" }],
    });
    mockGetAlertSettingsForUser.mockResolvedValue({
      snoozeUntil: null,
      vacationUntil: null,
      readingWebhookUrl: "https://hooks.example.com/x",
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockGetHouseholdAlertHold).toHaveBeenCalledTimes(1);
    expect(mockSendThresholdAlertsIfNeeded.mock.calls.map((call) => call[2].snoozeUntil)).toEqual([
      until,
      until,
    ]);
    // The members' own settings object is left alone.
    expect(mockSendReadingWebhook.mock.calls.every((call) => call[1].snoozeUntil === null)).toBe(
      true,
    );
  });

  it("answers the device before alerts run when the Worker context is available", async () => {
    mockListHouseholdMembers.mockResolvedValue({ members: [{ user_id: "user-a" }] });
    const waitUntil = vi.fn();
    const { POST } = await import("./[deviceKey]");

    const response = await POST({
      ...makeContext({ headerKey: "good-key" }),
      locals: { cfContext: { waitUntil } },
    } as never);

    expect(response.status).toBe(200);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    await waitUntil.mock.calls[0]![0];
    expect(mockSendThresholdAlertsIfNeeded).toHaveBeenCalledTimes(1);
  });

  it("saves door history when a door reports closed, even with no household members or rules", async () => {
    mockFindDeviceByIngestKeyHash.mockResolvedValue({
      ...device,
      sensors: [{ id: "door-1", key: "garage", label: "Garage door", kind: "door", unit: null }],
    });
    mockParseIngestPayload.mockReturnValue({
      tempProbes: {},
      typed: [{ key: "garage", kind: "door", bool: false }],
    });
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));

    expect(response.status).toBe(200);
    expect(mockRecordDoorSessions).toHaveBeenCalledWith(
      "house-1",
      [{ id: "door-1", label: "Garage door" }],
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
    );
  });

  it("does not look for door sessions when a door reports open or no door reports", async () => {
    mockFindDeviceByIngestKeyHash.mockResolvedValue({
      ...device,
      sensors: [{ id: "door-1", key: "garage", label: "Garage door", kind: "door", unit: null }],
    });
    mockParseIngestPayload.mockReturnValue({
      tempProbes: {},
      typed: [{ key: "garage", kind: "door", bool: true }],
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));
    mockParseIngestPayload.mockReturnValue({
      tempProbes: { "0": { c: 5, f: 41, h: 40 } },
      typed: [],
    });
    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockRecordDoorSessions).not.toHaveBeenCalled();
  });

  it("still answers 200 and runs alerts when saving door history fails", async () => {
    mockListHouseholdMembers.mockResolvedValue({ members: [{ user_id: "user-a" }] });
    mockFindDeviceByIngestKeyHash.mockResolvedValue({
      ...device,
      sensors: [{ id: "door-1", key: "garage", label: "Garage door", kind: "door", unit: null }],
    });
    mockParseIngestPayload.mockReturnValue({
      tempProbes: {},
      typed: [{ key: "garage", kind: "door", bool: false }],
    });
    mockRecordDoorSessions.mockRejectedValue(new Error("db down"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ headerKey: "good-key" }));

    expect(response.status).toBe(200);
    expect(mockSendThresholdAlertsIfNeeded).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledWith("Ingest door history failed:", expect.any(Error));
    errorSpy.mockRestore();
  });

  describe("leak history", () => {
    const withLeak = (wet: boolean) => {
      mockFindDeviceByIngestKeyHash.mockResolvedValue({
        ...device,
        sensors: [{ id: "leak-1", key: "leak1", label: "Leak", kind: "flood", unit: null }],
      });
      mockParseIngestPayload.mockReturnValue({
        tempProbes: {},
        typed: [{ key: "leak1", kind: "flood", bool: wet }],
      });
    };

    it("is checked when a leak sensor reports dry, not while it's wet", async () => {
      const { POST } = await import("./[deviceKey]");
      withLeak(true);
      await POST(makeContext({ headerKey: "good-key" }));
      expect(mockRecordLeaks).not.toHaveBeenCalled();

      withLeak(false);
      await POST(makeContext({ headerKey: "good-key" }));
      expect(mockRecordLeaks).toHaveBeenCalledWith("house-1", [
        expect.objectContaining({ id: "leak-1", label: "Leak", sawWet: false }),
      ]);
    });

    it("failing doesn't fail the upload or the alerts", async () => {
      mockListHouseholdMembers.mockResolvedValue({ members: [{ user_id: "user-a" }] });
      withLeak(false);
      mockRecordLeaks.mockRejectedValue(new Error("relation does not exist"));
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
      const { POST } = await import("./[deviceKey]");
      const response = await POST(makeContext({ headerKey: "good-key" }));
      expect(response.status).toBe(200);
      expect(mockSendThresholdAlertsIfNeeded).toHaveBeenCalledTimes(1);
      expect(errorSpy).toHaveBeenCalledWith("Ingest leak history failed:", expect.any(Error));
      errorSpy.mockRestore();
    });
  });

  it("learns how often the device reports", async () => {
    mockFindDeviceByIngestKeyHash.mockResolvedValue({
      ...device,
      last_seen_at: new Date(Date.now() - 10 * 60_000).toISOString(),
    });
    const { POST } = await import("./[deviceKey]");

    await POST(makeContext({ headerKey: "good-key" }));

    expect(mockUpdateDeviceMeta).toHaveBeenCalledWith(
      "house-1",
      "device-1",
      expect.objectContaining({ report_interval_s: 600, report_intervals_s: [600] }),
    );
  });

  it("accepts the device key from the path when the header is absent", async () => {
    const { POST } = await import("./[deviceKey]");

    const response = await POST(makeContext({ deviceKey: "path-key", headerKey: null }));

    expect(response.status).toBe(200);
    expect(mockFindDeviceByIngestKeyHash).toHaveBeenCalled();
  });

  describe("Cloudflare rate limiter", () => {
    it("returns 429 with Retry-After when the edge limiter says no", async () => {
      mockCheckEdgeRateLimit.mockResolvedValue(false);
      const { POST } = await import("./[deviceKey]");

      const response = await POST(makeContext());

      expect(response.status).toBe(429);
      expect(response.headers.get("Retry-After")).toBe("60");
      expect(mockCheckEdgeRateLimit).toHaveBeenCalledWith(
        "INGEST_RATE_LIMITER",
        expect.any(String),
      );
      expect(mockCheckIngestRateLimit).not.toHaveBeenCalled();
    });

    it("falls back to the in-memory limit when the binding isn't available", async () => {
      mockCheckEdgeRateLimit.mockResolvedValue(null);
      const { POST } = await import("./[deviceKey]");

      await POST(makeContext());

      expect(mockCheckIngestRateLimit).toHaveBeenCalled();
    });
  });
});
