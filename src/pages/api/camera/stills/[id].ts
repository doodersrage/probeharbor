import type { APIRoute } from "astro";
import { cameraJson, cameraViewer, canUseCameraControls } from "../../../../lib/cameraRequest";
import { deleteStill, isUuid, stillKey, stillsBucket } from "../../../../lib/cameraStills";
import { stillExists } from "../../../../lib/db/camera";

/**
 * One stored picture, for people signed in to its household only. There is
 * no public or shared address for it. GET shows it, DELETE removes it
 * (owners and members).
 */
const missing = () => cameraJson(404, { error: "not_found" });
const failed = (error: unknown) => {
  console.error("Camera picture request failed:", error instanceof Error ? error.message : error);
  return cameraJson(503, { error: "unavailable" });
};

export const GET: APIRoute = async ({ params, request, cookies }) => {
  try {
    const who = await cameraViewer(request, cookies);
    if (who instanceof Response) return who;
    if (!isUuid(params.id) || !(await stillExists(who.householdId, params.id))) return missing();
    const object = await (await stillsBucket())?.get(stillKey(who.householdId, params.id));
    if (!object) return missing();
    return new Response(object.body, {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(object.size),
        // Not kept by browsers or proxies: access can end, and pictures get deleted.
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "same-origin",
      },
    });
  } catch (error) {
    return failed(error);
  }
};

export const DELETE: APIRoute = async ({ params, request, cookies }) => {
  try {
    const who = await cameraViewer(request, cookies);
    if (who instanceof Response) return who;
    if (!canUseCameraControls(who.role)) return cameraJson(403, { error: "view_only" });
    if (!isUuid(params.id) || !(await deleteStill(who.householdId, params.id))) return missing();
    return cameraJson(200, { ok: true });
  } catch (error) {
    return failed(error);
  }
};
