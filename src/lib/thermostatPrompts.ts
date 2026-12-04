import { LOCALE_META, type Locale } from "../i18n/locales";
import type { ThermostatProvider } from "./thermostatConnections";

/**
 * Brand names for thermostat prompts (Overview nudge, upgrade nudge, first-run
 * link). Only providers this deployment can actually connect are named, so a
 * prompt never offers ecobee when ECOBEE_CLIENT_ID is unset (issue #16).
 */
const BRAND: Record<ThermostatProvider, string> = { nest: "Nest", ecobee: "Ecobee" };
const ORDER: readonly ThermostatProvider[] = ["nest", "ecobee"];

/** Brand names of the configured providers, in a fixed order (Nest first). */
export function thermostatBrands(configured: readonly ThermostatProvider[]): string[] {
  return ORDER.filter((provider) => configured.includes(provider)).map(
    (provider) => BRAND[provider],
  );
}

/**
 * "Nest or Ecobee" / "Nest o Ecobee" / "Nest" for the locale, or null when no
 * provider is configured (callers then hide the prompt).
 */
export function formatThermostatBrands(
  configured: readonly ThermostatProvider[],
  locale: Locale,
): string | null {
  const brands = thermostatBrands(configured);
  if (brands.length === 0) return null;
  return new Intl.ListFormat(LOCALE_META[locale].intl, { type: "disjunction" }).format(brands);
}
