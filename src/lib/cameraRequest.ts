/** Shared by the /api/camera routes: JSON answers, and who is asking. */
import type { AstroCookies } from "astro";
import { getAuthFromRequest } from "./auth";
import { findDeviceByIngestKeyHash } from "./devices";
import { checkEdgeRateLimit } from "./edgeRateLimit";
import { getUserHouseholdId, getUserHouseholdRole, type HouseholdRole } from "./households";
import { checkIngestRateLimit } from "./ingestLimits";

export function cameraJson(
  status: number,
  payload: Record<string, unknown>,
  extra: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra },
  });
}

/** Pictures of a home: not for alert-only contacts or property managers. */
export function canViewCamera(role: HouseholdRole | null): boolean {
  return role === "owner" || role === "member" || role === "viewer";
}

/** Taking and deleting pictures. */
export function canUseCameraControls(role: HouseholdRole | null): boolean {
  return role === "owner" || role === "member";
}

/** The signed-in person's current household and role, or the answer to give instead. */
export async function cameraViewer(
  request: Request,
  cookies: AstroCookies,
): Promise<{ userId: string; householdId: string; role: HouseholdRole } | Response> {
  const { session, user } = await getAuthFromRequest(request, cookies);
  if (!session || !user) return cameraJson(401, { error: "Sign in first." });
  const householdId = await getUserHouseholdId(user.id);
  const role = householdId ? await getUserHouseholdRole(user.id, householdId) : null;
  if (!householdId || !role || !canViewCamera(role)) {
    return cameraJson(403, { error: "Your role can't see this camera." });
  }
  return { userId: user.id, householdId, role };
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The camera itself, by its device key (X-Ingest-Key), or the answer to give instead. */
export async function cameraDevice(
  request: Request,
): Promise<{ deviceId: string; householdId: string } | Response> {
  const key = request.headers.get("X-Ingest-Key")?.trim() ?? "";
  if (!key) return cameraJson(401, { error: "Send the device key in X-Ingest-Key" });
  const keyHash = await sha256Hex(key);
  // Its own counter, so cameras never use up a probe's upload allowance.
  const limitKey = `camera:${keyHash}`;
  const edge = await checkEdgeRateLimit("INGEST_RATE_LIMITER", limitKey);
  if (!(edge ?? checkIngestRateLimit(limitKey).ok)) {
    return cameraJson(
      429,
      { error: "Rate limit exceeded. Try again shortly." },
      { "Retry-After": "60" },
    );
  }
  const device = await findDeviceByIngestKeyHash(keyHash);
  if (!device) return cameraJson(401, { error: "Invalid device key" });
  return { deviceId: device.id, householdId: device.household_id };
}

/** The body, or null as soon as it's over the limit (Content-Length may be missing or wrong). */
export async function readLimited(request: Request, max: number): Promise<Uint8Array | null> {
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
export function takenAt(header: string | null, now: number): string {
  const ms = Number(header) * 1000;
  return new Date(ms > 0 && Math.abs(ms - now) < 10 * 60_000 ? ms : now).toISOString();
}
