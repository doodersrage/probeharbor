import { describe, expect, it } from "vitest";
import { buildSitemapUrlsetXml } from "../lib/sitemapXml";
import { getPublicSitemapPaths } from "../lib/sitemapPages";
import { getLocalizedAnswers, getLocalizedAnswersRelatedTo } from "./content/answers";
import { TRANSLATED_LOCALES, localizePath } from "./locales";
import { resolveRequestLocale } from "./requestLocale";
import {
  UNTRANSLATED_PATHS,
  getAlternatePaths,
  isEnglishOnlyPath,
  isLocalizablePath,
  localizeHtmlLinks,
} from "./routes";

/**
 * Pages published in English first: one sitemap entry, no hreflang, locale
 * URLs redirect to English (middleware sends a non-localizable path there),
 * and translated pages don't list them.
 */
describe("untranslated (English-first) pages", () => {
  const site = "https://probeharbor.dev";
  const sitemap = buildSitemapUrlsetXml(site);

  it("has at least one path, each a public page", () => {
    expect(UNTRANSLATED_PATHS.length).toBeGreaterThan(0);
    for (const path of UNTRANSLATED_PATHS) {
      expect(getPublicSitemapPaths(), path).toContain(path);
    }
  });

  for (const path of UNTRANSLATED_PATHS) {
    it(`${path}: English only, listed once in the sitemap without hreflang`, () => {
      expect(isEnglishOnlyPath(path)).toBe(true);
      expect(isLocalizablePath(path)).toBe(false);
      expect(getAlternatePaths(path)).toEqual([]);

      const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      expect(locs.filter((loc) => loc === `${site}${path}`)).toHaveLength(1);
      for (const locale of TRANSLATED_LOCALES) {
        expect(locs).not.toContain(`${site}${localizePath(path, locale)}`);
      }
      const entry = sitemap.split("\n").find((line) => line.includes(`<loc>${site}${path}</loc>`));
      expect(entry).not.toContain("hreflang");
    });

    it(`${path}: served in English whatever the visitor's language`, () => {
      expect(
        resolveRequestLocale({
          path,
          prefixLocale: "en",
          user: null,
          cookieLocale: "es",
          acceptLanguage: "de-DE,de;q=0.9",
        }),
      ).toBe("en");
    });

    it(`${path}: links on translated pages point at the English URL`, () => {
      expect(localizeHtmlLinks(`<a href="${path}">x</a>`, "es")).toBe(`<a href="${path}">x</a>`);
    });
  }

  it("translated answer lists leave untranslated answers out", () => {
    const untranslated = new Set(UNTRANSLATED_PATHS);
    const english = getLocalizedAnswers("en").map((a) => a.path);
    for (const path of UNTRANSLATED_PATHS.filter((p) => p.startsWith("/answers/"))) {
      expect(english).toContain(path);
    }
    for (const locale of TRANSLATED_LOCALES) {
      expect(
        getLocalizedAnswers(locale).some((a) => untranslated.has(a.path)),
        locale,
      ).toBe(false);
      expect(
        getLocalizedAnswersRelatedTo(
          "/answers/ds18b20-vs-dht22-freeze-sensor",
          locale,
          [],
          50,
        ).some((a) => untranslated.has(a.path)),
        locale,
      ).toBe(false);
    }
  });
});
