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
 * Exit 1 lists what is wrong. Update EXPECT / TEXT_EXPECT when the checked pages change.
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

/**
 * Pages whose wording changed with the Nest/ecobee sweep (hosted service has no
 * direct thermostat connection). Per locale: text that must appear (FAQ
 * entries as "question answer-start", which also catches a question paired
 * with the wrong answer) and old wording that must be gone. "en" has no prefix.
 */
const TEXT_EXPECT = {
  "/pricing": {
    en: {
      contains: [
        "Nest & ecobee via Home Assistant",
        "House context from a thermostat (indoor reference via Home Assistant)",
      ],
      absent: ["Nest thermostat connection", "Nest house context", "Nest (or indoor reference)"],
    },
    es: {
      contains: [
        "Nest y ecobee vía Home Assistant",
        "Contexto de la casa desde un termostato (referencia interior vía Home Assistant)",
      ],
      absent: [
        "Conexión con termostatos Nest",
        "contexto de la casa con Nest",
        "con Nest (o referencia",
      ],
    },
    fr: {
      contains: [
        "Nest et ecobee via Home Assistant",
        "Contexte maison depuis un thermostat (référence intérieure via Home Assistant)",
      ],
      absent: [
        "Connexion aux thermostats Nest",
        "contexte de la maison via Nest",
        "via Nest (ou une",
      ],
    },
    de: {
      contains: [
        "Nest & ecobee über Home Assistant",
        "Hauskontext von einem Thermostat (Innenreferenz über Home Assistant)",
      ],
      absent: [
        "Anbindung von Nest-Thermostaten",
        "Hauskontext über Nest",
        "per Nest (oder Innenreferenz)",
      ],
    },
    "pt-br": {
      contains: [
        "Nest e ecobee via Home Assistant",
        "Contexto da casa a partir de um termostato (referência interna via Home Assistant)",
      ],
      absent: ["Conexão com termostatos Nest", "contexto da casa via Nest"],
    },
  },
  "/integrations/home-assistant": {
    en: {
      contains: [
        "- action: thermaltrace.push",
        "Push device ingest key",
        "Nest through Home Assistant",
        "How do I show my Nest or ecobee thermostat's indoor temperature? Through Home Assistant, on any plan.",
      ],
      absent: ["service: thermaltrace.push", "Nest OAuth (Pro", "Pro households can connect Nest"],
    },
    es: {
      contains: [
        "- action: thermaltrace.push",
        "Push device ingest key",
        "Nest mediante Home Assistant",
        "¿Cómo veo la temperatura interior de mi termostato Nest o ecobee? A través de Home Assistant, en cualquier plan.",
      ],
      absent: [
        "service: thermaltrace.push",
        "Nest OAuth (Pro",
        "los hogares Pro pueden conectar Nest",
      ],
    },
    fr: {
      contains: [
        "- action: thermaltrace.push",
        "Push device ingest key",
        "Nest via Home Assistant",
        "Comment afficher la température intérieure de mon thermostat Nest ou ecobee ? Via Home Assistant, quelle que soit l’offre.",
      ],
      absent: [
        "service: thermaltrace.push",
        "Nest OAuth (Pro",
        "les foyers Pro peuvent connecter Nest",
      ],
    },
    de: {
      contains: [
        "- action: thermaltrace.push",
        "Push device ingest key",
        "Nest über Home Assistant",
        "Wie zeige ich die Innentemperatur meines Nest- oder ecobee-Thermostats an? Über Home Assistant, in jedem Tarif.",
      ],
      absent: ["service: thermaltrace.push", "Nest-OAuth (Pro", "können Pro-Haushalte Nest"],
    },
    "pt-br": {
      contains: [
        "- action: thermaltrace.push",
        "Push device ingest key",
        "Nest pelo Home Assistant",
        "Como vejo a temperatura interna do meu termostato Nest ou ecobee? Pelo Home Assistant, em qualquer plano.",
      ],
      absent: ["service: thermaltrace.push", "Nest OAuth (Pro", "podem conectar o Nest"],
    },
  },
  "/integrations": {
    en: {
      contains: ["Any plan (through Home Assistant)"],
      absent: ["Pro (enabled on probeharbor.dev)"],
    },
    es: {
      contains: ["Cualquier plan (vía Home Assistant)"],
      absent: ["Pro (activo en probeharbor.dev)"],
    },
    fr: {
      contains: ["Toutes les offres (via Home Assistant)"],
      absent: ["Pro (activé sur probeharbor.dev)"],
    },
    de: {
      contains: ["Jeder Tarif (über Home Assistant)"],
      absent: ["Pro (auf probeharbor.dev aktiviert)"],
    },
    "pt-br": {
      contains: ["Qualquer plano (via Home Assistant)"],
      absent: ["Pro (habilitado no probeharbor.dev)"],
    },
  },
  "/about/thermostat-oauth": {
    en: {
      contains: [
        "probeharbor.dev does not offer this connection.",
        "Which thermostats connect to ProbeHarbor? On probeharbor.dev, none directly",
      ],
      absent: [
        "Pro households can connect a Nest",
        "https://probeharbor.dev/api/integrations/nest/callback",
      ],
    },
    es: {
      contains: [
        "probeharbor.dev no ofrece esta conexión.",
        "¿Qué termostatos se conectan con ProbeHarbor? En probeharbor.dev, ninguno de forma directa",
      ],
      absent: [
        "Los hogares Pro pueden conectar un termostato",
        "https://probeharbor.dev/api/integrations/nest/callback",
      ],
    },
    fr: {
      contains: [
        "probeharbor.dev ne propose pas cette connexion.",
        "Quels thermostats se connectent à ProbeHarbor ? Sur probeharbor.dev, aucun directement",
      ],
      absent: [
        "Les foyers Pro peuvent connecter un thermostat",
        "https://probeharbor.dev/api/integrations/nest/callback",
      ],
    },
    de: {
      contains: [
        "probeharbor.dev bietet diese Verbindung nicht an.",
        "Welche Thermostate lassen sich mit ProbeHarbor verbinden? Auf probeharbor.dev keines direkt",
      ],
      absent: [
        "Pro-Haushalte können ein",
        "https://probeharbor.dev/api/integrations/nest/callback",
      ],
    },
    "pt-br": {
      contains: [
        "O probeharbor.dev não oferece esta conexão.",
        "Quais termostatos se conectam ao ProbeHarbor? No probeharbor.dev, nenhum diretamente",
      ],
      absent: [
        "Residências Pro podem conectar um termostato",
        "https://probeharbor.dev/api/integrations/nest/callback",
      ],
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
for (const [pagePath, spec] of Object.entries(TEXT_EXPECT)) {
  for (const [locale, e] of Object.entries(spec)) {
    const url = `${BASE}${locale === "en" ? "" : `/${locale}`}${pagePath}`;
    const problems = [];
    let body = "";
    try {
      const res = await fetch(url, {
        headers: { "user-agent": "probeharbor-postdeploy-check", "cache-control": "no-cache" },
        signal: AbortSignal.timeout(30_000),
      });
      if (res.status !== 200) problems.push(`HTTP ${res.status}`);
      const page = await res.text();
      const lang = locale === "pt-br" ? "pt-BR" : locale;
      if (!page.includes(`lang="${lang}"`)) problems.push(`html lang is not ${lang}`);
      body = text(page.slice(page.indexOf("<body")));
    } catch (error) {
      problems.push(`fetch failed: ${error.message}`);
    }
    if (body) {
      for (const want of e.contains)
        if (!body.includes(want)) problems.push(`missing ${JSON.stringify(want)}`);
      for (const old of e.absent)
        if (body.includes(old)) problems.push(`still has ${JSON.stringify(old)}`);
    }
    if (problems.length) failed++;
    console.log(
      `${problems.length ? "FAIL" : "ok  "} ${url}${problems.map((p) => `\n     - ${p}`).join("")}`,
    );
  }
}
process.exit(failed ? 1 : 0);
