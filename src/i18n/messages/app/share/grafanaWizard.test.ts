import { describe, expect, it } from "vitest";
import de from "./de";
import en from "./en";
import es from "./es";
import fr from "./fr";
import ptBr from "./pt-br";

/**
 * Grafana's Prometheus data source must point at a Prometheus server, which
 * scrapes ProbeHarbor's metrics URL. The wizard once told users to put the
 * metrics URL in the data source; keep every locale on the working setup.
 */
describe("Grafana wizard copy", () => {
  for (const [locale, messages] of Object.entries({ en, es, fr, de, "pt-br": ptBr })) {
    const g = messages.grafana;
    it(`${locale}: Prometheus scrapes; Grafana points at Prometheus`, () => {
      expect(g.step2Lead).toContain("Prometheus");
      expect(g.step2Lead).toContain("VictoriaMetrics");
      expect(g.step2TailHtml).toContain("Bearer");
      expect(g.step3DataSourceHtml).toContain("Add Prometheus");
      expect(g.step3DataSourceHtml).toContain("http://localhost:9090");
      expect(g.guideHtml).toContain('href="/integrations/grafana"');
    });
  }
});
