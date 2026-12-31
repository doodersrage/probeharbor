import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { CAMERA_DAILY_CLIPS, CAMERA_DAILY_STILLS } from "../../../lib/cameraLimits";
import { cameraJson, cameraViewer, canUseCameraControls } from "../../../lib/cameraRequest";
import { isUuid } from "../../../lib/cameraStills";
import { getCameraStatus, requestStill } from "../../../lib/db/camera";

/**
 * GET /api/camera/capture?device_id=…: the camera's check-in time, whether a
 * picture or clip is on its way, and its latest ones.
 * POST {device_id, kind?: "still" | "clip"}: ask for one (owners and members, Pro). The camera
 * picks it up at its next check, within about a minute.
 */
const failed = (error: unknown) => {
  console.error("Camera request failed:", error instanceof Error ? error.message : error);
  return cameraJson(503, { error: "unavailable" });
};

export const GET: APIRoute = async ({ request, cookies, url }) => {
  try {
    const who = await cameraViewer(request, cookies);
    if (who instanceof Response) return who;
    const deviceId = url.searchParams.get("device_id");
    if (!isUuid(deviceId)) return cameraJson(400, { error: "device_id is required" });
    const status = await getCameraStatus(who.householdId, deviceId);
    return status ? cameraJson(200, status) : cameraJson(404, { error: "not_found" });
  } catch (error) {
    return failed(error);
  }
};

export const POST: APIRoute = async ({ request, cookies }) => {
  try {
    const who = await cameraViewer(request, cookies);
    if (who instanceof Response) return who;
    if (!canUseCameraControls(who.role)) return cameraJson(403, { error: "view_only" });
    const body = (await request.json().catch(() => null)) as {
      device_id?: unknown;
      kind?: unknown;
    } | null;
    const deviceId = body?.device_id;
    if (!isUuid(deviceId)) return cameraJson(400, { error: "device_id is required" });
    const kind = body?.kind ?? "still";
    if (kind !== "still" && kind !== "clip") return cameraJson(400, { error: "unknown kind" });
    if (!(await householdCanUseCamera(who.householdId))) return cameraJson(403, { error: "plan" });
    const asked = await requestStill({ ...who, deviceId, kind });
    if (asked === "not_found") return cameraJson(404, { error: "not_found" });
    if (asked === "limit") {
      const limit = kind === "clip" ? CAMERA_DAILY_CLIPS : CAMERA_DAILY_STILLS;
      return cameraJson(429, { error: "limit", limit });
    }
    if (asked !== "ok") return cameraJson(409, { error: asked });
    return cameraJson(202, { ok: true });
  } catch (error) {
    return failed(error);
  }
};
