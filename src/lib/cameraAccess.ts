import { getUserEntitlements } from "./entitlements";
import { getFirstOwnerId } from "./householdRecord";

/**
 * Whether a household may use camera boards: its owner's *current* plan, like
 * the Pro API (apiPlan.ts), so a downgrade turns the camera off. Throws when
 * the owner or plan can't be read; callers answer 503 instead of guessing.
 */
export async function householdCanUseCamera(householdId: string): Promise<boolean> {
  const ownerId = await getFirstOwnerId(householdId);
  if (!ownerId) return false;
  return (await getUserEntitlements(ownerId)).canUseCamera;
}
