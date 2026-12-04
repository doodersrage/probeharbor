import type { ThermostatProvider } from "./thermostatConnections";

/**
 * What the thermostat card shows (issue #17).
 *
 * - `full`: on a plan with thermostat context. Configured providers can be
 *   connected; connected ones (even no longer configured) can be disconnected.
 * - `connectedWithoutPlan`: not on such a plan but a connection exists, e.g.
 *   after a downgrade. Only the connections are listed, without readings, so
 *   they can still be disconnected; Connect stays a Pro feature.
 *   `showUpgrade` adds the upgrade prompt when a provider is configured.
 * - `upgrade`: not on such a plan, nothing connected, a provider configured.
 * - `hidden`: nothing to show.
 */
export type ThermostatCardView =
  | { kind: "full"; providers: ThermostatProvider[] }
  | { kind: "connectedWithoutPlan"; providers: ThermostatProvider[]; showUpgrade: boolean }
  | { kind: "upgrade" }
  | { kind: "hidden" };

const ORDER: readonly ThermostatProvider[] = ["ecobee", "nest"];

export function thermostatCardView(
  entitled: boolean,
  configured: readonly ThermostatProvider[],
  connected: readonly ThermostatProvider[],
): ThermostatCardView {
  if (entitled) {
    const providers = ORDER.filter((p) => configured.includes(p) || connected.includes(p));
    return providers.length > 0 ? { kind: "full", providers } : { kind: "hidden" };
  }
  const providers = ORDER.filter((p) => connected.includes(p));
  if (providers.length > 0) {
    return { kind: "connectedWithoutPlan", providers, showUpgrade: configured.length > 0 };
  }
  return configured.length > 0 ? { kind: "upgrade" } : { kind: "hidden" };
}
