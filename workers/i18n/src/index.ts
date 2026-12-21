/**
 * probeharbor-i18n: serves es/fr/de/pt-br translation tables to the main
 * Worker over a service binding (`I18N`), keeping them out of its 3 MB bundle.
 * See src/i18n/catalog.ts for the client side.
 */
import { WorkerEntrypoint } from "cloudflare:workers";
import { buildCatalog, type CatalogTables } from "../../../src/i18n/catalogPaths";
import { VERSIONS_KEY } from "../../../src/i18n/catalogVersions";
import { MODULES } from "./modules.generated";
import { CATALOG_VERSIONS } from "./versions.generated";

let catalog: CatalogTables | null = null;

export class I18n extends WorkerEntrypoint {
  /**
   * All translations for one locale and group: `{ namespace: data }`, plus this
   * build's fingerprints under VERSIONS_KEY. They travel as an extra key, not a
   * new method, so an older main Worker simply ignores them.
   */
  async load(locale: string, group: string): Promise<Record<string, unknown>> {
    catalog ??= buildCatalog(MODULES);
    const byGroup = catalog[locale as keyof CatalogTables] as Record<string, Record<string, unknown>> | undefined;
    return { ...byGroup?.[group], [VERSIONS_KEY]: CATALOG_VERSIONS };
  }
}

export default {
  async fetch(): Promise<Response> {
    return new Response("Not found", { status: 404 });
  },
};
