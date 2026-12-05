import { beforeAll, describe, expect, it } from "vitest";
import { ensureAllLocales } from "../i18n/catalog";
import { DEFAULT_ALERT_SETTINGS, findSilentProbes } from "./alerts";

/** One failed probe on a device that still reports (issue #20). */
describe("findSilentProbes", () => {
  beforeAll(async () => {
    await ensureAllLocales();
  });
  const now = Date.parse("2026-12-05T12:00:00Z");
  const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000).toISOString();
  const settings = { ...DEFAULT_ALERT_SETTINGS, enabled: true, outageHours: 2 };
  const sensor = (id: string, label: string, kind = "temperature", visible = true) => ({
    id,
    label,
    kind,
    visible,
  });
  const board = (
    sensors: ReturnType<typeof sensor>[],
    lastSeenAt: string | null = hoursAgo(0.1),
  ) => ({
    name: "Crawlspace",
    enabled: true,
    last_seen_at: lastSeenAt,
    sensors,
  });
  const latest = (entries: Record<string, string>) => new Map(Object.entries(entries));

  it("flags a probe silent past the outage window while its device reports", () => {
    const found = findSilentProbes(
      settings,
      board([sensor("pipe", "Pipe probe"), sensor("air", "Air")]),
      latest({ pipe: hoursAgo(3.2), air: hoursAgo(0.1) }),
      now,
    );
    expect(found).toHaveLength(1);
    expect(found[0]?.sensorId).toBe("pipe");
    expect(found[0]?.lastAt).toBe(hoursAgo(3.2));
    expect(found[0]?.message).toBe(
      "Crawlspace is still reporting, but its Pipe probe reading has stopped: nothing for 3.2 hours (outage threshold 2h). Check that probe and its wiring, or hide the sensor under Devices if you removed it.",
    );
  });

  it("does not flag a probe inside the window", () => {
    expect(
      findSilentProbes(
        settings,
        board([sensor("pipe", "Pipe")]),
        latest({ pipe: hoursAgo(1.9) }),
        now,
      ),
    ).toEqual([]);
  });

  it("leaves a silent device to the device outage alert", () => {
    expect(
      findSilentProbes(
        settings,
        board([sensor("pipe", "Pipe"), sensor("air", "Air")], hoursAgo(5)),
        latest({ pipe: hoursAgo(5), air: hoursAgo(5) }),
        now,
      ),
    ).toEqual([]);
    expect(
      findSilentProbes(settings, board([sensor("pipe", "Pipe")], null), latest({}), now),
    ).toEqual([]);
  });

  it("skips hidden sensors, on-change kinds and sensors that never reported", () => {
    const sensors = [
      sensor("hidden", "Removed probe", "temperature", false),
      sensor("door", "Door", "door"),
      sensor("leak", "Leak", "flood"),
      sensor("never", "Humidity", "humidity"),
    ];
    expect(
      findSilentProbes(
        settings,
        board(sensors),
        latest({ hidden: hoursAgo(9), door: hoursAgo(9), leak: hoursAgo(9) }),
        now,
      ),
    ).toEqual([]);
  });

  it("checks humidity probes too", () => {
    const found = findSilentProbes(
      settings,
      board([sensor("rh", "Humidity", "humidity")]),
      latest({ rh: hoursAgo(4) }),
      now,
    );
    expect(found.map((p) => p.sensorId)).toEqual(["rh"]);
  });

  it("stays quiet with alerts off, outage alerts off, or the device disabled", () => {
    const args = [board([sensor("pipe", "Pipe")]), latest({ pipe: hoursAgo(5) }), now] as const;
    expect(findSilentProbes({ ...settings, enabled: false }, ...args)).toEqual([]);
    expect(findSilentProbes({ ...settings, outageHours: 0 }, ...args)).toEqual([]);
    expect(findSilentProbes(settings, { ...args[0], enabled: false }, args[1], now)).toEqual([]);
  });

  it("writes the message in the member's language", () => {
    const [probe] = findSilentProbes(
      settings,
      board([sensor("pipe", "Rohr")]),
      latest({ pipe: hoursAgo(3) }),
      now,
      "de",
    );
    expect(probe?.message).toContain("aber der Messwert Rohr fehlt seit 3,0 Stunden");
  });
});
