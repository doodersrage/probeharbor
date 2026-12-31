/**
 * Camera pictures and clips in the private HISTORY_ARCHIVE bucket. The path is built
 * from the household and picture ids, never read from the database or a
 * request, so it can't point at another household's file or an archive.
 */
import * as db from "./db/camera";

export const CAMERA_STILL_PREFIX = "camera-stills/";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && UUID.test(value);

export const CLIP_TYPE = "video/x-msvideo";

export const householdStillPrefix = (householdId: string) =>
  `${CAMERA_STILL_PREFIX}${householdId}/`;

export function stillKey(householdId: string, id: string, kind: db.StillKind): string {
  if (!isUuid(householdId) || !isUuid(id)) throw new Error("bad picture id");
  return `${householdStillPrefix(householdId)}${id}.${kind === "clip" ? "avi" : "jpg"}`;
}

export async function stillsBucket(): Promise<R2Bucket | null> {
  try {
    // Dynamic import: a static cloudflare:workers import breaks prerendered pages at build time.
    const { env } = await import("cloudflare:workers");
    return (env as unknown as { HISTORY_ARCHIVE?: R2Bucket }).HISTORY_ARCHIVE ?? null;
  } catch {
    return null;
  }
}

/**
 * Store a picture or clip the camera was asked for, or (requestId null) one it took
 * because something moved. File first, so a row always has
 * its file.
 */
export async function storeStill(input: {
  householdId: string;
  deviceId: string;
  requestId: string | null;
  takenAt: string;
  bytes: Uint8Array;
  width: number;
  height: number;
  /** Set when it's a clip. */
  clip?: { frames: number; durationMs: number };
}): Promise<{ status: "stored"; id: string } | { status: "refused" | "failed" }> {
  const { householdId, deviceId, requestId } = input;
  const bucket = await stillsBucket();
  if (!bucket) return { status: "failed" };
  const kind = input.clip ? "clip" : "still";
  let undo: () => Promise<void>;
  if (requestId) {
    const requestedAt = await db.spendStillRequest(householdId, deviceId, requestId, kind);
    if (!requestedAt) return { status: "refused" };
    undo = () => db.restoreStillRequest(householdId, deviceId, requestId, requestedAt, kind);
  } else {
    if (!(await db.spendMotionStill(householdId, deviceId))) return { status: "refused" };
    undo = () => db.refundMotionStill(householdId, deviceId);
  }
  const id = crypto.randomUUID();
  const key = stillKey(householdId, id, kind);
  try {
    await bucket.put(key, input.bytes, {
      httpMetadata: { contentType: kind === "clip" ? CLIP_TYPE : "image/jpeg" },
    });
    await db.insertStill({
      ...input,
      id,
      bytes: input.bytes.length,
      source: requestId ? "request" : "motion",
    });
    return { status: "stored", id };
  } catch (error) {
    console.error("Camera picture not stored:", error instanceof Error ? error.message : error);
    // Each on its own: one failing must not skip the other.
    await Promise.allSettled([bucket.delete(key), undo()]);
    return { status: "failed" };
  }
}

/** File first: if that fails the row stays, and so does the chance to try again. */
export async function deleteStill(householdId: string, id: string): Promise<boolean> {
  const bucket = await stillsBucket();
  if (!bucket) throw new Error("picture storage is not configured");
  const kind = await db.stillKind(householdId, id);
  if (!kind) return false;
  await bucket.delete(stillKey(householdId, id, kind));
  await db.deleteStillRow(householdId, id);
  return true;
}

const BATCH = 500;

/** Hourly: delete pictures past their time and those of deleted devices. */
export async function cleanUpStills(maxBatches = 10): Promise<{ deleted: number }> {
  const bucket = await stillsBucket();
  if (!bucket) throw new Error("picture storage is not configured");
  let deleted = 0;
  for (let i = 0; i < maxBatches; i++) {
    const rows = await db.stillsToDelete(BATCH);
    if (rows.length === 0) break;
    await bucket.delete(rows.map((r) => stillKey(r.household_id, r.id, r.kind)));
    await db.deleteStillRows(rows.map((r) => r.id));
    deleted += rows.length;
    if (rows.length < BATCH) break;
  }
  return { deleted };
}
