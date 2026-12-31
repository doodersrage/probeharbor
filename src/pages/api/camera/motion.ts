import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { cameraJson, cameraViewer, canUseCameraControls } from "../../../lib/cameraRequest";
import { isUuid } from "../../../lib/cameraStills";
import { setMotionPictures } from "../../../lib/db/camera";

/**
 * POST /api/camera/motion {device_id, enabled}: whether this camera watches
 * for movement, reports it as a motion sensor and sends pictures of it
 * (owners and members). Turning it on needs Pro; turning it off never does.
 * The camera picks it up at its next check, within about a minute.
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const who = await cameraViewer(request, cookies);
    if (who instanceof Response) return who;
    if (!canUseCameraControls(who.role)) return cameraJson(403, { error: "view_only" });
    const body = (await request.json().catch(() => null)) as {
      device_id?: unknown;
      enabled?: unknown;
    } | null;
    const deviceId = body?.device_id;
    const enabled = body?.enabled;
    if (!isUuid(deviceId) || typeof enabled !== "boolean") {
      return cameraJson(400, { error: "device_id and enabled are required" });
    }
    if (enabled && !(await householdCanUseCamera(who.householdId))) {
      return cameraJson(403, { error: "plan" });
    }
    return (await setMotionPictures(who.householdId, deviceId, enabled))
      ? cameraJson(200, { ok: true, motion: enabled })
      : cameraJson(404, { error: "not_found" });
  } catch (error) {
    console.error("Camera motion setting failed:", error instanceof Error ? error.message : error);
    return cameraJson(503, { error: "unavailable" });
  }
};
