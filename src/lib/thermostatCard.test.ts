import { describe, expect, it } from "vitest";
import { thermostatCardView } from "./thermostatCard";

describe("thermostatCardView", () => {
  describe("on a plan with thermostat context", () => {
    it("lists configured providers, plus connected ones no longer configured", () => {
      expect(thermostatCardView(true, ["nest"], [])).toEqual({ kind: "full", providers: ["nest"] });
      expect(thermostatCardView(true, ["nest"], ["ecobee"])).toEqual({
        kind: "full",
        providers: ["ecobee", "nest"],
      });
      expect(thermostatCardView(true, [], ["ecobee"])).toEqual({
        kind: "full",
        providers: ["ecobee"],
      });
    });

    it("is hidden with nothing configured or connected", () => {
      expect(thermostatCardView(true, [], [])).toEqual({ kind: "hidden" });
    });
  });

  describe("without such a plan (e.g. after a downgrade)", () => {
    it("still lists existing connections so they can be disconnected", () => {
      expect(thermostatCardView(false, ["nest"], ["nest"])).toEqual({
        kind: "connectedWithoutPlan",
        providers: ["nest"],
        showUpgrade: true,
      });
    });

    it("lists only connected providers, never a Connect row", () => {
      expect(thermostatCardView(false, ["nest", "ecobee"], ["ecobee"])).toEqual({
        kind: "connectedWithoutPlan",
        providers: ["ecobee"],
        showUpgrade: true,
      });
    });

    it("lists a connection whose provider is no longer configured, without an upgrade prompt", () => {
      expect(thermostatCardView(false, [], ["ecobee"])).toEqual({
        kind: "connectedWithoutPlan",
        providers: ["ecobee"],
        showUpgrade: false,
      });
    });

    it("shows the upgrade prompt when nothing is connected", () => {
      expect(thermostatCardView(false, ["nest"], [])).toEqual({ kind: "upgrade" });
    });

    it("is hidden with nothing configured or connected", () => {
      expect(thermostatCardView(false, [], [])).toEqual({ kind: "hidden" });
    });
  });
});
