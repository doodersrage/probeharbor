import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { CAMERA_STILL_MAX_BYTES, CAMERA_STILL_MAX_SIDE } from "../../../lib/cameraLimits";
import { cameraDevice, cameraJson, readLimited, takenAt } from "../../../lib/cameraRequest";
import { isUuid, storeStill } from "../../../lib/cameraStills";
import { jpegSize } from "../../../lib/jpegSize";
import { isMaintenanceMode, maintenanceIngestResponse } from "../../../lib/maintenanceMode";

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
