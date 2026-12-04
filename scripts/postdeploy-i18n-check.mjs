#!/usr/bin/env node
/**
 * After a deploy, check that translated pages carry the new translations in
 * the right slots. The main Worker (templates, English) and the i18n Worker
 * (es/fr/de/pt-br tables) deploy separately, and translations merge by
 * position, so a one-sided deploy serves mismatched text with a 200 and no
 * log (issue #15). Read-only GETs.
 *
 *   node scripts/postdeploy-i18n-check.mjs [base-url]   default https://probeharbor.dev
 *
 * Exit 1 lists what is wrong. Update EXPECT when the checked pages change.
 */

const BASE = (process.argv[2] ?? "https://probeharbor.dev").replace(/\/+$/, "");

/**
 * Per page and locale: section headings (by section id) and items whose
 * position matters, as the start of their expected text. `rows` is the
 * expected number of comparison-table rows, `rowAt` = [index, row heading].
 */
const EXPECT = {
  "/compare/nest": {
    absent: ["thermostat-integration"], // no "Connect your Nest (Pro)" dashboard link
    rows: 8,
    es: {
      headings: {
        "buy-instead": "Confía solo en tu",
        build: "Monta la versión casera",
        limitations: "Dónde se queda corto ProbeHarbor",
      },
      buildAt: [3, "Para ver la casa junto al garaje"],
      limitationAt: [1, "Ver la lectura de Nest requiere"],
      rowAt: [6, "Lectura de la casa junto a la sonda"],
    },
    fr: {
      headings: {
        "buy-instead": "Comptez sur votre",
        build: "Construire la version DIY",
        limitations: "Les limites de ProbeHarbor",
      },
      buildAt: [3, "Pour voir la maison à côté du garage"],
      limitationAt: [1, "Voir la mesure du Nest nécessite"],
      rowAt: [6, "Mesure de la maison à côté de la sonde"],
    },
    de: {
      headings: {
        "buy-instead": "Verlass dich allein auf dein",
        build: "Die DIY-Variante bauen",
        limitations: "Wo ProbeHarbor schwächer ist",
      },
      buildAt: [3, "Um das Haus neben der Garage zu sehen"],
      limitationAt: [1, "Für den Nest-Messwert brauchst du"],
      rowAt: [6, "Hauswert neben dem Fühler"],
    },
    "pt-br": {
      headings: {
        "buy-instead": "Confie só no seu",
        build: "Monte a versão DIY",
        limitations: "Onde o ProbeHarbor fica atrás",
      },
      buildAt: [3, "Para ver a casa ao lado da garagem"],
      limitationAt: [1, "Ver a leitura do Nest exige"],
      rowAt: [6, "Leitura da casa ao lado da sonda"],
    },
  },
  "/compare/ecobee": {
    absent: ["thermostat-integration"], // no "Connect your ecobee (Pro)" dashboard link
    rows: 8,
    es: {
      headings: {
        "buy-instead": "Confía solo en tu",
        build: "Monta la versión casera",
        limitations: "Dónde se queda corto ProbeHarbor",
      },
      buildAt: [3, "Para ver la casa junto al garaje, añade ecobee a Home Assistant"],
      limitationAt: [1, "Ver la lectura del ecobee requiere Home Assistant"],
      rowAt: [6, "Lectura de la casa junto a la sonda"],
    },
    fr: {
      headings: {
        "buy-instead": "Comptez sur votre",
        build: "Construire la version DIY",
        limitations: "Les limites de ProbeHarbor",
      },
      buildAt: [3, "Pour voir la maison à côté du garage, ajoutez ecobee à Home Assistant"],
      limitationAt: [1, "Voir la mesure de l’ecobee nécessite Home Assistant"],
      rowAt: [6, "Mesure de la maison à côté de la sonde"],
    },
    de: {
      headings: {
        "buy-instead": "Verlass dich allein auf dein",
        build: "Die DIY-Variante bauen",
        limitations: "Wo ProbeHarbor schwächer ist",
      },
      buildAt: [3, "Um das Haus neben der Garage zu sehen, binde ecobee in Home Assistant ein"],
      limitationAt: [1, "Für den ecobee-Messwert brauchst du Home Assistant"],
      rowAt: [6, "Hauswert neben dem Fühler"],
    },
    "pt-br": {
      headings: {
        "buy-instead": "Confie só no seu",
        build: "Monte a versão DIY",
        limitations: "Onde o ProbeHarbor fica atrás",
      },
      buildAt: [3, "Para ver a casa ao lado da garagem, adicione o ecobee ao Home Assistant"],
      limitationAt: [1, "Ver a leitura do ecobee exige o Home Assistant"],
      rowAt: [6, "Leitura da casa ao lado da sonda"],
    },
  },
};

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
function decode(entity, name) {
  if (name.startsWith("#x")) return String.fromCodePoint(Number.parseInt(name.slice(2), 16));
  if (name.startsWith("#")) return String.fromCodePoint(Number.parseInt(name.slice(1), 10));
  return NAMED[name] ?? entity;
}
const text = (html) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, decode)
    .replace(/\s+/g, " ")
    .trim();
const section = (page, id) =>
  new RegExp(`<section[^>]*id="${id}"[^>]*>([\\s\\S]*?)</section>`).exec(page)?.[1] ?? "";
const items = (html, tag) =>
  [...html.matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "g"))].map((m) => text(m[1]));

let failed = 0;
for (const [pagePath, spec] of Object.entries(EXPECT)) {
  for (const [locale, e] of Object.entries(spec)) {
    if (typeof e !== "object" || Array.isArray(e)) continue;
    const url = `${BASE}/${locale}${pagePath}`;
    const problems = [];
    let page = "";
    try {
      const res = await fetch(url, {
        headers: { "user-agent": "probeharbor-postdeploy-check", "cache-control": "no-cache" },
        signal: AbortSignal.timeout(30_000),
      });
      if (res.status !== 200) problems.push(`HTTP ${res.status}`);
      page = await res.text();
    } catch (error) {
      problems.push(`fetch failed: ${error.message}`);
    }
    if (page) {
      const lang = locale === "pt-br" ? "pt-BR" : locale;
      if (!page.includes(`lang="${lang}"`)) problems.push(`html lang is not ${lang}`);
      for (const [id, want] of Object.entries(e.headings)) {
        const got = text(/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(section(page, id))?.[1] ?? "");
        if (!got.startsWith(want))
          problems.push(`#${id} heading: ${JSON.stringify(got.slice(0, 60))}`);
      }
      const at = (list, [i, want], label) => {
        if (!list[i]?.startsWith(want))
          problems.push(`${label} ${i + 1}: ${JSON.stringify(list[i]?.slice(0, 60) ?? null)}`);
      };
      at(items(section(page, "build"), "li"), e.buildAt, "build step");
      at(items(section(page, "limitations"), "li"), e.limitationAt, "limitation");
      const tbody = page.slice(page.indexOf("<tbody"), page.indexOf("</tbody>"));
      const rows = items(tbody, "th");
      if (rows.length !== spec.rows)
        problems.push(`table has ${rows.length} rows, expected ${spec.rows}`);
      if (rows[e.rowAt[0]] !== e.rowAt[1])
        problems.push(`table row ${e.rowAt[0] + 1}: ${JSON.stringify(rows[e.rowAt[0]] ?? null)}`);
      for (const needle of spec.absent ?? [])
        if (page.includes(needle)) problems.push(`unexpected "${needle}"`);
    }
    if (problems.length) failed++;
    console.log(
      `${problems.length ? "FAIL" : "ok  "} ${url}${problems.map((p) => `\n     - ${p}`).join("")}`,
    );
  }
}
process.exit(failed ? 1 : 0);
