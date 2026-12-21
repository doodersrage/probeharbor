import { env } from "cloudflare:workers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CATALOG_VERSIONS } from "../../workers/i18n/src/versions.generated";
import { defineMessages, ensureLocale, resetCatalogForTests } from "./catalog";
import { matchingTables, VERSIONS_KEY } from "./catalogVersions";

const pricing = defineMessages("pricing", { title: "English" });
const layout = defineMessages("layout", { title: "English" });
const tables = () => ({ pricing: { title: "Preise" }, layout: { title: "Aufbau" } });

describe("translations from another version (issue #15)", () => {
  const load = vi.fn();
  const bindings = env as unknown as Record<string, unknown>;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("DEV", false);
    vi.stubEnv("SSR", true);
    vi.spyOn(console, "error").mockImplementation(() => {});
    resetCatalogForTests();
    load.mockReset();
    bindings.I18N = { load };
  });
  afterEach(() => {
    delete bindings.I18N;
    resetCatalogForTests();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("uses matching translations and asks once", async () => {
    load.mockImplementation(async () => ({ ...tables(), [VERSIONS_KEY]: CATALOG_VERSIONS }));
    await ensureLocale("de", ["site"]);
    await ensureLocale("de", ["site"]);
    expect(pricing("de").title).toBe("Preise");
    expect(load).toHaveBeenCalledTimes(1);
    expect(console.error).not.toHaveBeenCalled();
  });

  it("serves English for a mismatched namespace only, logs it, and recovers", async () => {
    load.mockImplementation(async () => ({
      ...tables(),
      [VERSIONS_KEY]: { ...CATALOG_VERSIONS, pricing: "old" },
    }));
    await ensureLocale("de", ["site"]);
    expect(pricing("de").title).toBe("English");
    expect(layout("de").title).toBe("Aufbau");
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining("pricing"));

    // Not on every request…
    await ensureLocale("de", ["site"]);
    expect(load).toHaveBeenCalledTimes(1);

    // …but again after 30 s; a failed retry keeps what is loaded.
    vi.advanceTimersByTime(30_001);
    load.mockRejectedValueOnce(new Error("down"));
    await ensureLocale("de", ["site"]);
    expect(layout("de").title).toBe("Aufbau");

    vi.advanceTimersByTime(30_001);
    load.mockImplementation(async () => ({ ...tables(), [VERSIONS_KEY]: CATALOG_VERSIONS }));
    await ensureLocale("de", ["site"]);
    expect(pricing("de").title).toBe("Preise");
  });

  it("uses tables from an i18n Worker older than the check as they are", () => {
    expect(matchingTables(tables(), CATALOG_VERSIONS)).toEqual({
      tables: tables(),
      mismatched: [],
    });
  });

  it("drops a namespace this build doesn't know", () => {
    const received = { gone: { a: 1 }, [VERSIONS_KEY]: { gone: "x" } };
    expect(matchingTables(received, {})).toEqual({ tables: {}, mismatched: ["gone"] });
  });
});
