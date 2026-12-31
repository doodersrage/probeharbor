/** Leak history queries (table leak_events), always scoped by household. */
import { query } from "./client";

export type LeakEventInsert = {
  household_id: string;
  sensor_id: string;
  label: string;
  started_at: string;
  ended_at: string;
};

/**
 * Save finished wet periods; ones already saved (same sensor and start) are
 * skipped, and so is a sensor that isn't this household's. Throws on failure.
 */
export async function insertLeakEvents(rows: LeakEventInsert[]): Promise<void> {
  if (rows.length === 0) return;
  await query(
    `insert into public.leak_events (household_id, sensor_id, label, started_at, ended_at)
     select r.household_id, r.sensor_id, r.label, r.started_at, r.ended_at
     from jsonb_to_recordset($1::jsonb) as r(household_id uuid, sensor_id uuid, label text,
          started_at timestamptz, ended_at timestamptz)
     join public.device_sensors s on s.id = r.sensor_id
     join public.devices d on d.id = s.device_id and d.household_id = r.household_id
     on conflict (sensor_id, started_at) do nothing`,
    [JSON.stringify(rows)],
  );
}

export type LeakEventRow = {
  id: string;
  sensor_id: string | null;
  label: string;
  started_at: string;
  ended_at: string;
};

/** Wet periods that overlap [from, to], newest first; up to `wanted` rows. Throws on failure. */
export function listLeakEvents(
  householdId: string,
  fromIso: string,
  toIso: string,
  wanted: number,
  sensorId?: string | null,
): Promise<LeakEventRow[]> {
  return query<LeakEventRow>(
    `select id, sensor_id, label, started_at, ended_at from public.leak_events
     where household_id = $1 and started_at <= $3 and ended_at >= $2
       and ($5::uuid is null or sensor_id = $5)
     order by started_at desc, id limit $4`,
    [householdId, fromIso, toIso, wanted, sensorId ?? null],
  );
}

/** Each sensor's newest wet/dry reading; sensors that never reported are left out. Throws on failure. */
export function latestLeakStates(
  householdId: string,
  sensorIds: string[],
): Promise<Array<{ sensor_id: string; wet: boolean; recorded_at: string }>> {
  return query(
    `select s.id as sensor_id, l.value_bool as wet, l.recorded_at
     from unnest($2::uuid[]) as s(id)
     cross join lateral (
       select r.value_bool, r.recorded_at from public.sensor_readings r
       where r.sensor_id = s.id and r.household_id = $1 and r.value_bool is not null
       order by r.recorded_at desc, r.id desc limit 1
     ) l`,
    [householdId, sensorIds],
  );
}
