import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { CAMERA_CLIP_MAX_BYTES, CAMERA_STILL_MAX_SIDE } from "../../../lib/cameraLimits";
import { cameraDevice, cameraJson, readLimited, takenAt } from "../../../lib/cameraRequest";
import { isUuid, storeStill } from "../../../lib/cameraStills";
import { readClip } from "../../../lib/clipFile";
import { isMaintenanceMode, maintenanceIngestResponse } from "../../../lib/maintenanceMode";

/**
 * POST /api/camera/clip: a short clip the camera was asked for. The body is an
 * AVI file as the firmware writes it (clip.h); X-Ingest-Key is the device key,
 * X-Capture-Id the "clip" id from GET /api/camera/access, X-Taken-At when it
 * started (Unix seconds, optional). Only on request: movement never sends one.
 * 409: used, expired, over the limit, or asked for as a picture; don't resend.
 */
export const POST: APIRoute = async ({ request }) => {
  if (isMaintenanceMode()) return maintenanceIngestResponse();
  try {
    const camera = await cameraDevice(request);
    if (camera instanceof Response) return camera;
    const requestId = request.headers.get("X-Capture-Id")?.trim();
    if (!isUuid(requestId)) return cameraJson(400, { error: "X-Capture-Id is required" });
    if (!(await householdCanUseCamera(camera.householdId))) {
      return cameraJson(403, { error: "The camera needs a Pro plan" });
    }
    const bytes = await readLimited(request, CAMERA_CLIP_MAX_BYTES);
    if (!bytes) return cameraJson(413, { error: `Over ${CAMERA_CLIP_MAX_BYTES} bytes` });
    const clip = readClip(bytes);
    if (!clip || Math.max(clip.width, clip.height) > CAMERA_STILL_MAX_SIDE) {
      return cameraJson(400, { error: "Not a complete clip" });
    }
    const result = await storeStill({
      ...camera,
      requestId,
      bytes,
      width: clip.width,
      height: clip.height,
      clip: { frames: clip.frames.length, durationMs: clip.durationMs },
      takenAt: takenAt(request.headers.get("X-Taken-At"), Date.now()),
    });
    if (result.status === "stored") return cameraJson(201, { ok: true, id: result.id });
    if (result.status === "refused") {
      return cameraJson(409, { error: "Not asked for, or over the limit" });
    }
  } catch (error) {
    console.error("Camera clip failed:", error instanceof Error ? error.message : error);
  }
  return cameraJson(503, { error: "Could not store the clip" }, { "Retry-After": "60" });
};
