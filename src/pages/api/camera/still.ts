import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { CAMERA_STILL_MAX_BYTES, CAMERA_STILL_MAX_SIDE } from "../../../lib/cameraLimits";
import { cameraDevice, cameraJson } from "../../../lib/cameraRequest";
import { isUuid, storeStill } from "../../../lib/cameraStills";
import { jpegSize } from "../../../lib/jpegSize";
import { isMaintenanceMode, maintenanceIngestResponse } from "../../../lib/maintenanceMode";

/** The body, or null as soon as it's over the limit (Content-Length may be missing or wrong). */
async function readLimited(request: Request, max: number): Promise<Uint8Array | null> {
  if (Number(request.headers.get("content-length")) > max) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const chunk of chunks) {
    all.set(chunk, at);
    at += chunk.length;
  }
  return all;
}

/** The camera's own time if it's believable (within 10 minutes), else now. Unix seconds. */
function takenAt(header: string | null, now: number): string {
  const ms = Number(header) * 1000;
  return new Date(ms > 0 && Math.abs(ms - now) < 10 * 60_000 ? ms : now).toISOString();
}

/**
 * POST /api/camera/still: a picture the camera was asked for, or one it took
 * because something moved (X-Capture-Reason: motion instead of X-Capture-Id;
 * only while the household has that turned on, at most one every 5 minutes
 * and 30 a day). The body is a
 * JPEG; X-Ingest-Key is the device key, X-Capture-Id the request id from
 * GET /api/camera/access, X-Taken-At the time (Unix seconds, optional).
 * A request works once and movement has its own limits, so a leaked device key can't fill the storage.
 * 409: used, expired, turned off, too soon or over the limit; don't resend.
 */
export const POST: APIRoute = async ({ request }) => {
  if (isMaintenanceMode()) return maintenanceIngestResponse();
  try {
    const camera = await cameraDevice(request);
    if (camera instanceof Response) return camera;
    const moved = request.headers.get("X-Capture-Reason") === "motion";
    const requestId = moved ? null : request.headers.get("X-Capture-Id")?.trim();
    if (requestId !== null && !isUuid(requestId))
      return cameraJson(400, { error: "X-Capture-Id is required" });
    if (!(await householdCanUseCamera(camera.householdId))) {
      return cameraJson(403, { error: "The camera needs a Pro plan" });
    }
    const bytes = await readLimited(request, CAMERA_STILL_MAX_BYTES);
    if (!bytes) return cameraJson(413, { error: `Over ${CAMERA_STILL_MAX_BYTES} bytes` });
    const size = jpegSize(bytes);
    if (!size || Math.max(size.width, size.height) > CAMERA_STILL_MAX_SIDE) {
      return cameraJson(400, { error: "Not a complete JPEG of a supported size" });
    }
    const result = await storeStill({
      ...camera,
      ...size,
      requestId,
      bytes,
      takenAt: takenAt(request.headers.get("X-Taken-At"), Date.now()),
    });
    if (result.status === "stored") return cameraJson(201, { ok: true, id: result.id });
    if (result.status === "refused") {
      return cameraJson(409, {
        error: "Not asked for, too soon, or over the limit",
      });
    }
  } catch (error) {
    console.error("Camera picture failed:", error instanceof Error ? error.message : error);
  }
  return cameraJson(503, { error: "Could not store the picture" }, { "Retry-After": "60" });
};
