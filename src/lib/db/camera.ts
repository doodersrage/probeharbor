/**
 * Camera boards and their stored pictures (migration 0009). Every read and
 * write names the household, so an id from another one finds nothing.
 */
import { CAMERA_DAILY_STILLS, CAMERA_REQUEST_TTL_MIN, CAMERA_STILL_DAYS } from "../cameraLimits";
import { query } from "./client";

const LIVE = `requested_at > now() - make_interval(mins => ${CAMERA_REQUEST_TTL_MIN})`;
const KEPT = `created_at > now() - make_interval(days => ${CAMERA_STILL_DAYS})`;
const TODAY = "(now() at time zone 'utc')::date";
const USED = `(case when used_on = ${TODAY} then used_count else 0 end)`;

/** A camera checked in: note the time and return its waiting picture request, if any. */
export async function cameraCheckedIn(
  householdId: string,
  deviceId: string,
): Promise<string | null> {
  // A device moved to another household doesn't take a waiting request with it.
  const [row] = await query<{ request_id: string | null }>(
    `insert into public.camera_devices as c (device_id, household_id) values ($1, $2)
     on conflict (device_id) do update set
       last_check_at = now(),
       household_id = excluded.household_id,
       request_id = case when c.household_id = excluded.household_id then c.request_id end,
       requested_at = case when c.household_id = excluded.household_id then c.requested_at end
     returning case when ${LIVE} then request_id end as request_id`,
    [deviceId, householdId],
  );
  return row?.request_id ?? null;
}

/** Ask for a picture. A request already waiting is kept, so pressing twice takes one. */
export async function requestStill(input: {
  householdId: string;
  deviceId: string;
  userId: string;
}): Promise<"ok" | "limit" | "not_found"> {
  const [row] = await query<{ used: number; asked: boolean }>(
    `with cam as (
       select c.device_id, ${USED} as used from public.camera_devices c
       join public.devices d on d.id = c.device_id
       where c.device_id = $1 and c.household_id = $2 and d.household_id = $2
     ), asked as (
       update public.camera_devices c set
         requested_by = case when ${LIVE} then requested_by else $3 end,
         request_id = case when ${LIVE} then request_id else gen_random_uuid() end,
         requested_at = case when ${LIVE} then requested_at else now() end
       from cam where c.device_id = cam.device_id and cam.used < ${CAMERA_DAILY_STILLS}
       returning 1
     )
     select used, exists (select 1 from asked) as asked from cam`,
    [input.deviceId, input.householdId, input.userId],
  );
  if (!row) return "not_found";
  return row.asked ? "ok" : "limit";
}

/**
 * Spend a request, atomically: once, in time, and within the daily limit.
 * Returns when it was made (for restoreStillRequest), or null if refused.
 */
export async function spendStillRequest(
  householdId: string,
  deviceId: string,
  requestId: string,
): Promise<string | null> {
  const [row] = await query<{ requested_at: string }>(
    `with asked as (
       select device_id, requested_at::text as requested_at from public.camera_devices
       where device_id = $1 and household_id = $2 and request_id = $3
         and ${LIVE} and ${USED} < ${CAMERA_DAILY_STILLS}
       for update
     )
     update public.camera_devices c set
       request_id = null, requested_at = null,
       used_count = ${USED} + 1, used_on = ${TODAY}
     from asked where c.device_id = asked.device_id
     returning asked.requested_at`,
    [deviceId, householdId, requestId],
  );
  return row?.requested_at ?? null;
}

/**
 * Storing failed after the request was spent: put it back so the camera can
 * try again, with its original time so it still lapses.
 */
export async function restoreStillRequest(
  householdId: string,
  deviceId: string,
  requestId: string,
  requestedAt: string,
): Promise<void> {
  await query(
    `update public.camera_devices set
       request_id = $3, requested_at = $4::timestamptz, used_count = greatest(used_count - 1, 0)
     where device_id = $1 and household_id = $2 and request_id is null`,
    [deviceId, householdId, requestId, requestedAt],
  );
}

export async function insertStill(input: {
  id: string;
  householdId: string;
  deviceId: string;
  takenAt: string;
  bytes: number;
  width: number;
  height: number;
}): Promise<void> {
  await query(
    `insert into public.camera_stills (id, household_id, device_id, taken_at, byte_size, width, height)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      input.id,
      input.householdId,
      input.deviceId,
      input.takenAt,
      input.bytes,
      input.width,
      input.height,
    ],
  );
}

export type CameraStill = { id: string; takenAt: string; width: number; height: number };
export type CameraStatus = {
  lastCheckAt: string;
  waiting: boolean;
  usedToday: number;
  stills: CameraStill[];
};

/** What the device page shows; null when the device isn't a camera of this household. */
export async function getCameraStatus(
  householdId: string,
  deviceId: string,
  limit = 12,
): Promise<CameraStatus | null> {
  const [camera] = await query<{ last_check_at: string | Date; waiting: boolean; used: number }>(
    `select last_check_at, coalesce(${LIVE}, false) as waiting, ${USED} as used
     from public.camera_devices where device_id = $1 and household_id = $2`,
    [deviceId, householdId],
  );
  if (!camera) return null;
  const stills = await query<{
    id: string;
    taken_at: string | Date;
    width: number;
    height: number;
  }>(
    `select id, taken_at, width, height from public.camera_stills
     where device_id = $1 and household_id = $2 and ${KEPT}
     order by taken_at desc, created_at desc limit $3`,
    [deviceId, householdId, limit],
  );
  return {
    lastCheckAt: new Date(camera.last_check_at).toISOString(),
    waiting: camera.waiting,
    usedToday: camera.used,
    stills: stills.map((s) => ({
      id: s.id,
      takenAt: new Date(s.taken_at).toISOString(),
      width: s.width,
      height: s.height,
    })),
  };
}

/** True when this household still has this picture (and its device). */
export async function stillExists(householdId: string, id: string): Promise<boolean> {
  const rows = await query(
    `select 1 from public.camera_stills
     where id = $1 and household_id = $2 and device_id is not null and ${KEPT}`,
    [id, householdId],
  );
  return rows.length === 1;
}

export async function deleteStillRow(householdId: string, id: string): Promise<void> {
  await query("delete from public.camera_stills where id = $1 and household_id = $2", [
    id,
    householdId,
  ]);
}

/** Pictures past their time, or whose device was deleted. */
export async function stillsToDelete(
  limit: number,
): Promise<Array<{ id: string; household_id: string }>> {
  return query(
    `select id, household_id from public.camera_stills
     where device_id is null or not (${KEPT}) order by created_at limit $1`,
    [limit],
  );
}

export async function deleteStillRows(ids: string[]): Promise<void> {
  await query("delete from public.camera_stills where id = any($1::uuid[])", [ids]);
}
