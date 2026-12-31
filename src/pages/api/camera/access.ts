import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { cameraDevice, cameraJson } from "../../../lib/cameraRequest";
import { cameraCheckedIn } from "../../../lib/db/camera";
import { isMaintenanceMode, maintenanceIngestResponse } from "../../../lib/maintenanceMode";

/**
 * GET /api/camera/access (X-Ingest-Key): a camera board asks, about once a
 * minute, whether its household's plan includes the camera, whether someone
 * asked for a picture or a clip, and whether to watch for movement ->
 * {"allowed": boolean, "capture"|"clip"?: request id, "motion"?: true}.
 * X-Camera-Features: clips says its firmware can record them; clips are only
 * offered then.
 * The firmware keeps its live page off until this says true (main.cpp,
 * cameraAccessTick) and keeps its last answer on anything but 200 or 401.
 *
 * Doesn't touch the device's "last seen": the page would show a probe whose
 * sensors stopped reporting as healthy. The camera has its own check-in time.
 */
export const GET: APIRoute = async ({ request }) => {
  if (isMaintenanceMode()) return maintenanceIngestResponse();
  try {
    const camera = await cameraDevice(request);
    if (camera instanceof Response) return camera;
    const allowed = await householdCanUseCamera(camera.householdId);
    let asked: Awaited<ReturnType<typeof cameraCheckedIn>> = {
      requestId: null,
      kind: "still",
      motion: false,
    };
    try {
      asked = await cameraCheckedIn(
        camera.householdId,
        camera.deviceId,
        request.headers.get("X-Camera-Features") === "clips",
      );
    } catch (error) {
      // The live page doesn't depend on this.
      console.error("Camera check-in not saved:", error instanceof Error ? error.message : error);
    }
    // The firmware looks for exactly "allowed":true (no spaces).
    return cameraJson(200, {
      allowed,
      ...(allowed && asked.requestId
        ? { [asked.kind === "clip" ? "clip" : "capture"]: asked.requestId }
        : {}),
      ...(allowed && asked.motion ? { motion: true } : {}),
    });
  } catch (error) {
    console.error("Camera access check failed:", error instanceof Error ? error.message : error);
    return cameraJson(
      503,
      { error: "Could not check the plan. Try again." },
      { "Retry-After": "60" },
    );
  }
};
