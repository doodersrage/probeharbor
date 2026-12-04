import { readdirSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { aboutJourneys } from "../lib/aboutJourneys";
import { getAboutFaqs } from "../lib/aboutFaqs";
import { getExpandedAboutContent } from "../lib/aboutExpandedContent";
import { aboutMegaGroups } from "../lib/aboutNavigation";
import { aboutPages } from "../lib/aboutPages";
import { ACCESSORIES } from "../lib/accessories";
import { answers } from "../lib/answers";
import { COMPANION_APPS } from "../lib/companionApps";
import { compareGuides } from "../lib/compareGuides";
import { HARDWARE_RECIPES } from "../lib/hardwareRecipes";
import { INTEGRATION_CARDS } from "../lib/integrationsHub";
import { getMarketingFaqs, type MarketingFaqKey } from "../lib/marketingFaqs";
import { PLAN_FEATURE_ROWS } from "../lib/planComparison";
import { stories } from "../lib/stories";
import { contentModules, ensureAllLocales, getCatalogEntry } from "./catalog";
import { TRANSLATED_LOCALES, type TranslatedLocale } from "./locales";

/**
 * mergeTranslation lays arrays over English index by index (the English
 * length wins). An overlay array whose length differs from English means items
 * were added, removed or reordered on one side only, so translated text lands
 * in the wrong slot or English items are left untranslated. See issue #15.
 *
 * Checks every message namespace and every content dataset that merges
 * arrays, against the English source the page actually renders.
 */

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

/** Paths where an overlay array's length differs from the English array it overlays. */
function arrayLengthMismatches(base: unknown, overlay: unknown, at: string): string[] {
  if (overlay === undefined || overlay === null) return [];
  if (Array.isArray(base)) {
    if (!Array.isArray(overlay)) return [];
    const own =
      overlay.length === base.length
        ? []
        : [`${at}: ${overlay.length} translated, ${base.length} in English`];
    return [
      ...own,
      ...base.flatMap((item, i) => arrayLengthMismatches(item, overlay[i], `${at}[${i}]`)),
    ];
  }
  if (isPlainObject(base) && isPlainObject(overlay)) {
    return Object.keys(base).flatMap((key) =>
      arrayLengthMismatches(base[key], overlay[key], `${at}.${key}`),
    );
  }
  return [];
}

const byKey = <T>(items: readonly T[], keyOf: (item: T) => string) =>
  Object.fromEntries(items.map((item) => [keyOf(item), item]));

/** One locale's overlay for a content dataset part, with every part file merged. */
function contentOverlay(dataset: string, part: string | undefined, locale: TranslatedLocale) {
  const merged: Record<string, unknown> = {};
  for (const [file, mod] of Object.entries(
    contentModules<Record<string, unknown>>(dataset, part),
  )) {
    if (file.startsWith(`./${locale}/`)) Object.assign(merged, mod.default);
  }
  return merged;
}

/**
 * English source for each content dataset, shaped like its overlay files.
 * `null`: the dataset's getters never merge arrays (strings only, read with ??).
 */
type EnglishSource = (overlay: Record<string, unknown>) => unknown;
const CONTENT_SOURCES: Record<string, Record<string, EnglishSource> | null> = {
  aboutExpanded: {
    "": (o) =>
      Object.fromEntries(Object.keys(o).map((slug) => [slug, getExpandedAboutContent(slug)])),
  },
  aboutFaqs: {
    "": (o) => Object.fromEntries(Object.keys(o).map((slug) => [slug, getAboutFaqs(slug)])),
  },
  aboutNavigation: {
    "": () => ({
      megaGroups: byKey(aboutMegaGroups, (g) => g.id),
      journeys: byKey(aboutJourneys, (j) => j.id),
    }),
  },
  aboutPages: { "": () => byKey(aboutPages, (p) => p.slug) },
  aboutPhotos: null,
  accessories: { accessories: () => byKey(ACCESSORIES, (a) => a.id), claimPuck: () => ({}) },
  answers: { "": () => byKey(answers, (a) => a.slug) },
  apps: { "": () => ({ companionApps: byKey(COMPANION_APPS, (a) => a.id) }) },
  compareGuides: { "": () => byKey(compareGuides, (g) => g.slug) },
  guideHub: null,
  hardwareRecipes: { "": () => byKey(HARDWARE_RECIPES, (r) => r.id) },
  integrations: { cards: () => byKey(INTEGRATION_CARDS, (c) => c.id), taglines: () => ({}) },
  marketingFaqs: {
    "": (o) =>
      Object.fromEntries(
        Object.keys(o).map((key) => [key, getMarketingFaqs(key as MarketingFaqKey)]),
      ),
  },
  planComparison: { "": () => byKey(PLAN_FEATURE_ROWS, (r) => r.id) },
  stories: { "": () => byKey(stories, (s) => s.slug) },
};

type MessageGetterLike = { namespace: string; en: unknown };
const messageGetters = Object.values(
  import.meta.glob<Record<string, unknown>>("./messages/**/index.ts", { eager: true }),
).flatMap((mod) =>
  Object.values(mod).filter(
    (v): v is MessageGetterLike =>
      typeof v === "function" && typeof (v as Partial<MessageGetterLike>).namespace === "string",
  ),
);

describe("translated arrays match their English length", () => {
  beforeAll(async () => {
    await ensureAllLocales();
  });

  it("lists every content dataset", () => {
    const datasets = readdirSync(path.join(__dirname, "content"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    expect(datasets).toEqual(Object.keys(CONTENT_SOURCES).sort());
  });

  it("finds every message namespace", () => {
    expect(messageGetters.length).toBeGreaterThan(100);
  });

  for (const locale of TRANSLATED_LOCALES) {
    it(`${locale}: message namespaces`, () => {
      const found = messageGetters.flatMap((getter) =>
        arrayLengthMismatches(
          getter.en,
          getCatalogEntry(getter.namespace, locale),
          getter.namespace,
        ),
      );
      expect(found).toEqual([]);
    });

    it(`${locale}: content datasets`, () => {
      const found = Object.entries(CONTENT_SOURCES).flatMap(([dataset, parts]) =>
        Object.entries(parts ?? {}).flatMap(([part, english]) => {
          const overlay = contentOverlay(dataset, part || undefined, locale);
          return arrayLengthMismatches(
            english(overlay),
            overlay,
            `content/${dataset}${part ? `/${part}` : ""}`,
          );
        }),
      );
      expect(found).toEqual([]);
    });
  }
});
