import type { APIRoute } from "astro";
import { householdCanUseCamera } from "../../../lib/cameraAccess";
import { findDeviceByIngestKeyHash } from "../../../lib/devices";
import { checkEdgeRateLimit } from "../../../lib/edgeRateLimit";
import { checkIngestRateLimit } from "../../../lib/ingestLimits";
import { isMaintenanceMode, maintenanceIngestResponse } from "../../../lib/maintenanceMode";

/**
 * GET /api/camera/access (X-Ingest-Key): a camera board asks whether its
 * household's plan includes the camera -> {"allowed": boolean}. The firmware
 * keeps its live page off until this says true (main.cpp, cameraAccessTick)
 * and keeps its last answer on anything but 200 or 401.
 *
 * Doesn't touch "last seen": the device page would show a probe whose sensors
 * stopped reporting as healthy.
 */

function json(
  status: number,
  payload: Record<string, unknown>,
  extra: Record<string, string> = {},
) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra },
  });
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const GET: APIRoute = async ({ request }) => {
  if (isMaintenanceMode()) return maintenanceIngestResponse();
  const key = request.headers.get("X-Ingest-Key")?.trim() ?? "";
  if (!key) return json(401, { error: "Send the device key in X-Ingest-Key" });

  const keyHash = await sha256Hex(key);
  // Its own counter, so these checks never use up a probe's upload allowance.
  const limitKey = `camera:${keyHash}`;
  const edge = await checkEdgeRateLimit("INGEST_RATE_LIMITER", limitKey);
  if (!(edge ?? checkIngestRateLimit(limitKey).ok)) {
    return json(429, { error: "Rate limit exceeded. Try again shortly." }, { "Retry-After": "60" });
  }

  try {
    const device = await findDeviceByIngestKeyHash(keyHash);
    if (!device) return json(401, { error: "Invalid device key" });
    return json(200, { allowed: await householdCanUseCamera(device.household_id) });
  } catch (error) {
    console.error("Camera access check failed:", error instanceof Error ? error.message : error);
    return json(503, { error: "Could not check the plan. Try again." }, { "Retry-After": "60" });
  }
};
