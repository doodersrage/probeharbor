/**
 * Camera boards and their stored pictures and clips (migrations 0009, 0010, 0012). Every read and
 * write names the household, so an id from another one finds nothing.
 */
import {
  CAMERA_DAILY_CLIPS,
  CAMERA_DAILY_MOTION_STILLS,
  CAMERA_DAILY_STILLS,
  CAMERA_MOTION_GAP_MIN,
  CAMERA_REQUEST_TTL_MIN,
  CAMERA_STILL_DAYS,
} from "../cameraLimits";
import { query } from "./client";

const LIVE = `requested_at > now() - make_interval(mins => ${CAMERA_REQUEST_TTL_MIN})`;
const KEPT = `created_at > now() - make_interval(days => ${CAMERA_STILL_DAYS})`;
const TODAY = "(now() at time zone 'utc')::date";
const USED = `(case when used_on = ${TODAY} then used_count else 0 end)`;

const MOTION_USED = `(case when used_on = ${TODAY} then motion_used_count else 0 end)`;
const CLIPS_USED = `(case when used_on = ${TODAY} then clip_used_count else 0 end)`;

/** Clips are kept next to the pictures, with the same access and expiry. */
export type StillKind = "still" | "clip";
const LIMIT = { still: CAMERA_DAILY_STILLS, clip: CAMERA_DAILY_CLIPS };
const SPENT = { still: USED, clip: CLIPS_USED };

/**
 * A camera checked in: note the time and whether it can record clips, and
 * return its waiting request, if any, and its motion setting.
 */
export async function cameraCheckedIn(
  householdId: string,
  deviceId: string,
  clips: boolean,
): Promise<{ requestId: string | null; kind: StillKind; motion: boolean }> {
  // A device moved to another household doesn't take a waiting request or the
  // motion setting with it.
  const [row] = await query<{
    request_id: string | null;
    request_kind: StillKind;
    motion_pictures: boolean;
  }>(
    `insert into public.camera_devices as c (device_id, household_id, clips) values ($1, $2, $3)
     on conflict (device_id) do update set
       last_check_at = now(),
       household_id = excluded.household_id,
       clips = excluded.clips,
       motion_pictures = c.motion_pictures and c.household_id = excluded.household_id,
       request_id = case when c.household_id = excluded.household_id then c.request_id end,
       requested_at = case when c.household_id = excluded.household_id then c.requested_at end
     returning case when ${LIVE} then request_id end as request_id, request_kind,
       motion_pictures`,
    [deviceId, householdId, clips],
  );
  return {
    requestId: row?.request_id ?? null,
    kind: row?.request_kind ?? "still",
    motion: row?.motion_pictures ?? false,
  };
}

/** False when the device isn't a camera of this household. */
export async function setMotionPictures(
  householdId: string,
  deviceId: string,
  enabled: boolean,
): Promise<boolean> {
  const rows = await query(
    `update public.camera_devices c set motion_pictures = $3
     from public.devices d
     where c.device_id = $1 and c.household_id = $2 and d.id = c.device_id and d.household_id = $2
     returning c.device_id`,
    [deviceId, householdId, enabled],
  );
  return rows.length === 1;
}

/**
 * Room for one movement picture, taken atomically: the setting is on, the
 * last one was long enough ago, and both daily limits allow it.
 */
export async function spendMotionStill(householdId: string, deviceId: string): Promise<boolean> {
  const rows = await query(
    `update public.camera_devices set
       used_count = ${USED} + 1, motion_used_count = ${MOTION_USED} + 1,
       clip_used_count = ${CLIPS_USED}, used_on = ${TODAY},
       last_motion_at = now()
     where device_id = $1 and household_id = $2 and motion_pictures
       and ${USED} < ${CAMERA_DAILY_STILLS} and ${MOTION_USED} < ${CAMERA_DAILY_MOTION_STILLS}
       and (last_motion_at is null
            or last_motion_at <= now() - make_interval(mins => ${CAMERA_MOTION_GAP_MIN}))
     returning device_id`,
    [deviceId, householdId],
  );
  return rows.length === 1;
}

/** Storing failed: don't count it. The gap stays, and the camera doesn't resend. */
export async function refundMotionStill(householdId: string, deviceId: string): Promise<void> {
  await query(
    `update public.camera_devices set
       used_count = greatest(used_count - 1, 0),
       motion_used_count = greatest(motion_used_count - 1, 0)
     where device_id = $1 and household_id = $2`,
    [deviceId, householdId],
  );
}

/**
 * Ask for a picture or a clip. A request already waiting is kept, so pressing
 * twice takes one; "busy" when that one is for the other kind.
 */
export async function requestStill(input: {
  householdId: string;
  deviceId: string;
  userId: string;
  kind: StillKind;
}): Promise<"ok" | "limit" | "busy" | "unsupported" | "not_found"> {
  const [row] = await query<{ busy: boolean; unsupported: boolean; asked: boolean }>(
    `with cam as (
       select c.device_id, ${SPENT[input.kind]} as used,
         coalesce(${LIVE}, false) and c.request_kind <> $4 as busy,
         $4 = 'clip' and not c.clips as unsupported
       from public.camera_devices c
       join public.devices d on d.id = c.device_id
       where c.device_id = $1 and c.household_id = $2 and d.household_id = $2
     ), asked as (
       update public.camera_devices c set
         requested_by = case when ${LIVE} then requested_by else $3 end,
         request_id = case when ${LIVE} then request_id else gen_random_uuid() end,
         requested_at = case when ${LIVE} then requested_at else now() end,
         request_kind = $4
       from cam where c.device_id = cam.device_id and cam.used < ${LIMIT[input.kind]}
         and not cam.busy and not cam.unsupported
       returning 1
     )
     select busy, unsupported, exists (select 1 from asked) as asked from cam`,
    [input.deviceId, input.householdId, input.userId, input.kind],
  );
  if (!row) return "not_found";
  if (row.unsupported) return "unsupported";
  if (row.busy) return "busy";
  return row.asked ? "ok" : "limit";
}

/**
 * Spend a request, atomically: once, in time, for what was asked, and within
 * that kind's daily limit.
 * Returns when it was made (for restoreStillRequest), or null if refused.
 */
export async function spendStillRequest(
  householdId: string,
  deviceId: string,
  requestId: string,
  kind: StillKind,
): Promise<string | null> {
  const [row] = await query<{ requested_at: string }>(
    `with asked as (
       select device_id, requested_at::text as requested_at from public.camera_devices
       where device_id = $1 and household_id = $2 and request_id = $3
         and request_kind = $4 and ${LIVE} and ${SPENT[kind]} < ${LIMIT[kind]}
       for update
     )
     update public.camera_devices c set
       request_id = null, requested_at = null,
       used_count = ${USED} + $5::int, clip_used_count = ${CLIPS_USED} + $6::int,
       motion_used_count = ${MOTION_USED}, used_on = ${TODAY}
     from asked where c.device_id = asked.device_id
     returning asked.requested_at`,
    [deviceId, householdId, requestId, kind, kind === "still" ? 1 : 0, kind === "clip" ? 1 : 0],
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
  kind: StillKind,
): Promise<void> {
  await query(
    `update public.camera_devices set
       request_id = $3, requested_at = $4::timestamptz, request_kind = $5,
       used_count = greatest(used_count - $6::int, 0),
       clip_used_count = greatest(clip_used_count - $7::int, 0)
     where device_id = $1 and household_id = $2 and request_id is null`,
    [
      deviceId,
      householdId,
      requestId,
      requestedAt,
      kind,
      kind === "still" ? 1 : 0,
      kind === "clip" ? 1 : 0,
    ],
  );
}

/** Someone asked for it, or something moved. */
export type StillSource = "request" | "motion";

export async function insertStill(input: {
  id: string;
  householdId: string;
  deviceId: string;
  takenAt: string;
  bytes: number;
  width: number;
  height: number;
  source: StillSource;
  clip?: { frames: number; durationMs: number };
}): Promise<void> {
  await query(
    `insert into public.camera_stills (id, household_id, device_id, taken_at, byte_size, width, height, source,
       kind, frame_count, duration_ms)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [
      input.id,
      input.householdId,
      input.deviceId,
      input.takenAt,
      input.bytes,
      input.width,
      input.height,
      input.source,
      input.clip ? "clip" : "still",
      input.clip?.frames ?? null,
      input.clip?.durationMs ?? null,
    ],
  );
}

export type CameraStill = {
  id: string;
  takenAt: string;
  width: number;
  height: number;
  source: StillSource;
  kind: StillKind;
};
export type CameraStatus = {
  lastCheckAt: string;
  waiting: boolean;
  waitingFor: StillKind;
  /** Its firmware can record clips. */
  clips: boolean;
  usedToday: number;
  /** It watches for movement and sends pictures of it. */
  motion: boolean;
  stills: CameraStill[];
};

/** What the device page shows; null when the device isn't a camera of this household. */
export async function getCameraStatus(
  householdId: string,
  deviceId: string,
  limit = 12,
): Promise<CameraStatus | null> {
  const [camera] = await query<{
    last_check_at: string | Date;
    waiting: boolean;
    used: number;
    motion_pictures: boolean;
    clips: boolean;
    request_kind: StillKind;
  }>(
    `select last_check_at, clips, request_kind, coalesce(${LIVE}, false) as waiting, ${USED} as used, motion_pictures
     from public.camera_devices where device_id = $1 and household_id = $2`,
    [deviceId, householdId],
  );
  if (!camera) return null;
  const stills = await query<{
    id: string;
    taken_at: string | Date;
    width: number;
    height: number;
    source: StillSource;
    kind: StillKind;
  }>(
    `select id, taken_at, width, height, source, kind from public.camera_stills
     where device_id = $1 and household_id = $2 and ${KEPT}
     order by taken_at desc, created_at desc limit $3`,
    [deviceId, householdId, limit],
  );
  return {
    lastCheckAt: new Date(camera.last_check_at).toISOString(),
    waiting: camera.waiting,
    waitingFor: camera.request_kind,
    usedToday: camera.used,
    motion: camera.motion_pictures,
    clips: camera.clips,
    stills: stills.map((s) => ({
      id: s.id,
      takenAt: new Date(s.taken_at).toISOString(),
      width: s.width,
      height: s.height,
      source: s.source,
      kind: s.kind,
    })),
  };
}

/** What it is, or null unless this household still has it (and its device). */
export async function stillKind(householdId: string, id: string): Promise<StillKind | null> {
  const [row] = await query<{ kind: StillKind }>(
    `select kind from public.camera_stills
     where id = $1 and household_id = $2 and device_id is not null and ${KEPT}`,
    [id, householdId],
  );
  return row?.kind ?? null;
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
): Promise<Array<{ id: string; household_id: string; kind: StillKind }>> {
  return query(
    `select id, household_id, kind from public.camera_stills
     where device_id is null or not (${KEPT}) order by created_at limit $1`,
    [limit],
  );
}

export async function deleteStillRows(ids: string[]): Promise<void> {
  await query("delete from public.camera_stills where id = any($1::uuid[])", [ids]);
}
