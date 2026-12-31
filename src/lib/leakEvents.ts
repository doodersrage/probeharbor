import { escapeCsvField } from "./csvEscape";
import * as db from "./db/leaks";
import type { DeviceWithSensors } from "./devices";
import { findOpenStartBefore, lastDoorStateBefore, readDoorSessions } from "./doorEvents";

/**
 * Leak history: each wet period of a leak ("flood") sensor. A finished one is
 * saved when the sensor reports dry again; one still going is worked out from
 * the readings. It uses the door code's on/off helpers, which work for any
 * true/false sensor (true = open, or wet).
 *
 * Start and end are reading times. A probe sends its leak state with its
 * regular reading, so a wet period between two readings isn't seen.
 */

/** Most rows on the History "Leaks" tab (newest first). */
export const LEAK_REPORT_LIMIT = 500;
/** Most rows in one CSV; more than this and the export asks for fewer days. */
export const LEAK_CSV_LIMIT = 5000;
const LOOKBACK_MS = 24 * 60 * 60 * 1000;

/** What one upload said about a leak sensor that reported dry in it. */
export type DriedLeak = {
  id: string;
  label: string;
  /** Its earliest reading in the upload (a probe that was offline sends several). */
  firstAt: string;
  /** The upload also has a wet reading for it. */
  sawWet: boolean;
};

/**
 * Ingest entry point. A sensor that was dry before the upload and never wet in
 * it has nothing to save, so the usual every-minute "dry" costs one small query.
 */
export async function recordLeaksIfJustDried(
  householdId: string,
  sensors: DriedLeak[],
  now = Date.now(),
): Promise<void> {
  for (const sensor of sensors) {
    if (!sensor.sawWet && !(await lastDoorStateBefore(householdId, sensor.id, sensor.firstAt)))
      continue;
    const since = Math.min(Date.parse(sensor.firstAt), now - LOOKBACK_MS);
    const periods = await readDoorSessions(householdId, sensor, new Date(since).toISOString());
    await db.insertLeakEvents(
      periods.flatMap((p) =>
        p.closedAt
          ? [
              {
                household_id: householdId,
                sensor_id: sensor.id,
                label: sensor.label,
                started_at: p.openedAt,
                ended_at: p.closedAt,
              },
            ]
          : [],
      ),
    );
  }
}

export type LeakSensor = { id: string; label: string; deviceName: string };

/** The household's leak sensors, by name. */
export function leakSensors(devices: DeviceWithSensors[]): LeakSensor[] {
  return devices
    .flatMap((d) =>
      d.sensors
        .filter((s) => s.kind === "flood")
        .map((s) => ({ id: s.id, label: s.label, deviceName: d.name })),
    )
    .sort((a, b) => a.label.localeCompare(b.label) || a.deviceName.localeCompare(b.deviceName));
}

/** The sensor filter if it names one of these sensors; otherwise every sensor. */
export function validLeakFilter(
  raw: string | null | undefined,
  sensors: LeakSensor[],
): string | null {
  const wanted = raw?.trim();
  return wanted && sensors.some((s) => s.id === wanted) ? wanted : null;
}

export type LeakPeriod = {
  id: string;
  label: string;
  /** Null when the sensor has been deleted. */
  deviceName: string | null;
  startedAt: string;
  endedAt: string;
  durationMs: number;
};

/** A sensor whose newest reading is wet. */
export type OngoingLeak = {
  sensorId: string;
  label: string;
  deviceName: string;
  startedAt: string;
  /** That newest reading: an offline sensor may have changed since. */
  lastReadingAt: string;
};

/** Finished wet periods that overlap [fromIso, toIso], newest first. Throws on failure. */
export async function loadLeakPeriods(
  householdId: string,
  sensors: LeakSensor[],
  range: { fromIso: string; toIso: string },
  limit: number,
  sensorId?: string | null,
): Promise<{ periods: LeakPeriod[]; truncated: boolean }> {
  const byId = new Map(sensors.map((s) => [s.id, s]));
  // One row past the limit tells us there are more.
  const rows = await db.listLeakEvents(
    householdId,
    range.fromIso,
    range.toIso,
    limit + 1,
    sensorId,
  );
  return {
    truncated: rows.length > limit,
    periods: rows.slice(0, limit).map((row) => ({
      id: row.id,
      label: row.label,
      deviceName: (row.sensor_id && byId.get(row.sensor_id)?.deviceName) || null,
      startedAt: row.started_at,
      endedAt: row.ended_at,
      durationMs: Date.parse(row.ended_at) - Date.parse(row.started_at),
    })),
  };
}

/** Sensors whose newest reading is wet, and since when. Throws on failure. */
export async function loadOngoingLeaks(
  householdId: string,
  sensors: LeakSensor[],
): Promise<OngoingLeak[]> {
  if (sensors.length === 0) return [];
  const states = await db.latestLeakStates(
    householdId,
    sensors.map((s) => s.id),
  );
  const wet = new Map(states.filter((s) => s.wet).map((s) => [s.sensor_id, s.recorded_at]));
  return Promise.all(
    sensors
      .filter((s) => wet.has(s.id))
      .map(async (s) => {
        const lastReadingAt = wet.get(s.id)!;
        return {
          sensorId: s.id,
          label: s.label,
          deviceName: s.deviceName,
          startedAt: (await findOpenStartBefore(householdId, s.id, lastReadingAt)) ?? lastReadingAt,
          lastReadingAt,
        };
      }),
  );
}

/** CSV with UTC ISO times. */
export function buildLeakEventsCsv(periods: LeakPeriod[]): string {
  const lines = periods.map((p) =>
    [p.label, p.deviceName ?? "", p.startedAt, p.endedAt, (p.durationMs / 60000).toFixed(1)]
      .map(escapeCsvField)
      .join(","),
  );
  return ["sensor,device,wet_from_utc,dry_at_utc,wet_minutes", ...lines].join("\n");
}
