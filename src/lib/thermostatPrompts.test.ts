import { beforeAll, describe, expect, it } from "vitest";
import { fmt } from "../i18n";
import { ensureAllLocales } from "../i18n/catalog";
import { LOCALES } from "../i18n/locales";
import { shellMessages } from "../i18n/messages/app/shell";
import { deviceSetupThermostatMessages } from "../i18n/messages/app/deviceSetup/thermostat";
import { overviewNudgesMessages } from "../i18n/messages/app/overview/nudges";
import { getNudgeContent } from "./planComparison";
import { formatThermostatBrands, thermostatBrands } from "./thermostatPrompts";

describe("thermostatBrands", () => {
  it("names only configured providers, Nest first", () => {
    expect(thermostatBrands([])).toEqual([]);
    expect(thermostatBrands(["nest"])).toEqual(["Nest"]);
    expect(thermostatBrands(["ecobee"])).toEqual(["Ecobee"]);
    expect(thermostatBrands(["ecobee", "nest"])).toEqual(["Nest", "Ecobee"]);
  });
});

describe("formatThermostatBrands", () => {
  it("is null when no provider is configured, so prompts are hidden", () => {
    expect(formatThermostatBrands([], "en")).toBeNull();
  });

  it("never mentions ecobee when only Nest is configured (ECOBEE_CLIENT_ID unset)", () => {
    for (const locale of LOCALES) {
      expect(formatThermostatBrands(["nest"], locale)).toBe("Nest");
    }
  });

  it("joins both providers with the locale's 'or'", () => {
    expect(formatThermostatBrands(["nest", "ecobee"], "en")).toBe("Nest or Ecobee");
    expect(formatThermostatBrands(["nest", "ecobee"], "es")).toBe("Nest o Ecobee");
    expect(formatThermostatBrands(["nest", "ecobee"], "fr")).toBe("Nest ou Ecobee");
    expect(formatThermostatBrands(["nest", "ecobee"], "de")).toBe("Nest oder Ecobee");
    expect(formatThermostatBrands(["nest", "ecobee"], "pt-br")).toBe("Nest ou Ecobee");
  });
});

/** Every prompt that names thermostat brands must take them from {brands} (issue #16). */
describe("thermostat prompt copy", () => {
  beforeAll(async () => {
    await ensureAllLocales();
  });

  for (const locale of LOCALES) {
    it(`${locale}: names no brand itself and fills {brands}`, () => {
      const nudge = overviewNudgesMessages(locale).nest;
      const upgrade =
        locale === "en"
          ? getNudgeContent("free", "thermostat_integration")?.title
          : shellMessages(locale).nudge.items.thermostat_integration.title;
      const prompts = [nudge.title, nudge.bodyEntitled, nudge.bodyNotEntitled, upgrade ?? ""];
      for (const text of prompts) {
        expect(text).toContain("{brands}");
        expect(text).not.toMatch(/ecobee/i);
        expect(fmt(text, { brands: "Nest" })).not.toMatch(/ecobee|\{brands\}/i);
      }
    });

    it(`${locale}: the ecobee hint points to the Home Assistant guide`, () => {
      const hint = deviceSetupThermostatMessages(locale).indoor.ecobeeHintHtml;
      expect(hint).toContain('href="/integrations/home-assistant#indoor-temperature"');
    });
  }
});
