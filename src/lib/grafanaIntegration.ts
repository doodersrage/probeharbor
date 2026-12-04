/**
 * Grafana via Prometheus: the /integrations/grafana guide (English first, see
 * UNTRANSLATED_PATHS). Facts here follow src/pages/api/v1/metrics.ts,
 * src/lib/apiPlan.ts and src/lib/prometheusMetrics.ts.
 */
import type { AboutFaqItem } from "./aboutFaqs";

export const GRAFANA_INTEGRATION_PAGE = "/integrations/grafana";

export const GRAFANA_DASHBOARD_JSON_URL = "/grafana/probeharbor-dashboard.json";

export const GRAFANA_PAGE_TITLE = "Grafana temperature dashboard";

export const GRAFANA_PAGE_DESCRIPTION =
  "Graph ProbeHarbor temperature, humidity and leak sensors in Grafana: scrape the Prometheus metrics endpoint (Pro) and import the ready-made dashboard.";

export const GRAFANA_FAQS: AboutFaqItem[] = [
  {
    question: "Can Grafana read the metrics URL directly?",
    answer:
      "Not with the Prometheus data source: its URL must be a Prometheus server (or a compatible database such as VictoriaMetrics), which in turn scrapes ProbeHarbor's metrics URL.",
  },
  {
    question: "Do I need Pro?",
    answer:
      'Yes. The metrics endpoint is part of the Pro API, and every call checks the household owner\'s current plan. Without Pro it returns 403 "API access needs a Pro plan", including for a key created while on Pro. Device ingest keys are separate and keep working on every plan.',
  },
  {
    question: "Will my older readings appear in Grafana?",
    answer:
      "No. The endpoint returns each sensor's latest reading, so Prometheus only holds what it scraped. Use ProbeHarbor's own history and export for the time before you started.",
  },
  {
    question: "Why are temperatures in °F when I use Celsius?",
    answer:
      'ProbeHarbor stores temperatures in °F, and the endpoint returns the stored value whatever your display setting. Convert in the query: (probeharbor_sensor_value{kind="temperature"} - 32) * 5 / 9.',
  },
];
