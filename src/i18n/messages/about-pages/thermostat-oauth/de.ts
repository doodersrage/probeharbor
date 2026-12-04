/**
 * /about/thermostat-oauth body copy. Secret names, URIs and commands stay in English.
 * `*Html` keys are trusted inline HTML.
 */
import type { Messages } from "./en";

const de: Messages = {
  introHtml:
    'Diese Seite richtet sich an Betreiber, die ProbeHarbor selbst hosten und die direkte Verbindung zu <strong>Nest</strong>- oder ecobee-Thermostaten mit eigenen Entwicklerschlüsseln nutzen wollen. Ist sie aktiv, sehen Pro-Haushalte Innentemperatur und Sollwert neben den Fühlern in Dachboden, Kriechkeller und Werkstatt, und Frostalarme können diesen Zusammenhang mitliefern. Thermostat oder eigener Frostfühler? Siehe <a class="text-link" href="/compare/nest">ProbeHarbor vs. Nest Thermostat</a> und <a class="text-link" href="/compare/ecobee">ProbeHarbor vs. Ecobee Thermostat</a>.',
  hostedNoteHtml:
    '<strong>probeharbor.dev bietet diese Verbindung nicht an.</strong> Wer dort ein Nest oder ecobee hat, nutzt <a class="text-link" href="/integrations/home-assistant#indoor-temperature">Home Assistant</a> und die Innenreferenz.',
  connectTitle: "Wann der Verbinden-Button erscheint",
  connectHtml:
    "Die Thermostat-Karte bleibt ausgeblendet, bis die Installation die Client-Zugangsdaten des Anbieters in den Worker-Secrets hat. Sobald die Secrets hochgeladen sind, sehen Pro-Verwalter für jeden konfigurierten Anbieter <strong>Connect</strong>.",
  nestTitle: "Nest (Google Device Access)",
  nestRedirectHtml:
    "Weiterleitungs-URI (ersetze <code>YOUR_SITE</code> durch die Adresse deiner Instanz); genau so in die Google Cloud Console kopieren:",
  nestSteps: [
    'Lege in der <a class="text-link" href="https://console.nest.google.com/device-access" target="_blank" rel="noreferrer">Device Access Console</a> ein Projekt an (einmalige Gebühr).',
    "Erstelle einen Google-Cloud-OAuth-Client (Webanwendung) im <strong>selben</strong> GCP-Projekt, das mit Device Access verknüpft ist.",
    'Aktiviere in diesem GCP-Projekt die <a class="text-link" href="https://console.cloud.google.com/apis/library/smartdevicemanagement.googleapis.com" target="_blank" rel="noreferrer">Smart Device Management API</a> (OAuth kann auch ohne sie klappen, Live-Werte liefern aber 403, bis sie aktiv ist).',
    "Trage die Weiterleitungs-URI von oben ein.",
    "Setze die Worker-Secrets: <code>NEST_CLIENT_ID</code>, <code>NEST_CLIENT_SECRET</code>, <code>NEST_PROJECT_ID</code> (die UUID oben in deinem Device-Access-Projekt, nicht die Google-Cloud-Projektnummer).",
    "Trage die Schlüssel in <code>.env</code> ein und lade sie hoch: <code>pnpm secrets:push</code>",
  ],
  ecobeeTitle: "Ecobee",
  ecobeeClosedHtml:
    'Ecobee nimmt keine neuen Entwickler-Registrierungen an, daher funktionieren diese Schritte nur mit einem ecobee-Entwicklerschlüssel, den du schon hast. Ohne ihn nutzen ecobee-Besitzer <a class="text-link" href="/integrations/home-assistant#indoor-temperature">Home Assistant</a> und die Innenreferenz.',
  ecobeeRedirectHtml:
    "Weiterleitungs-URI (ersetze <code>YOUR_SITE</code> durch die Adresse deiner Instanz):",
  ecobeeSteps: [
    'Registriere dich im <a class="text-link" href="https://www.ecobee.com/en-us/developer/" target="_blank" rel="noreferrer">Ecobee-Entwicklerportal</a>.',
    "Erstelle eine App mit der Weiterleitungs-URI von oben.",
    "Setze das Worker-Secret: <code>ECOBEE_CLIENT_ID</code> (Ecobee verwendet kein Client-Secret).",
    "In <code>.env</code> eintragen und <code>pnpm secrets:push</code> ausführen.",
  ],
  uxTitle: "Aus Nutzersicht",
  uxHtml:
    "Jeder Haushalt speichert nach OAuth sein eigenes Refresh-Token; ein gemeinsames globales Thermostat-Token gibt es nicht. Verwalter können die Verbindung im Dashboard trennen; dabei werden die Tokens in der Datenbank widerrufen.",
  seeAlsoHtml:
    'Siehe auch: <a class="text-link" href="/integrations">Integrationsübersicht</a>, <a class="text-link" href="/compare/nest">ProbeHarbor oder Nest</a>, <a class="text-link" href="/compare/ecobee">oder Ecobee</a>.',
};

export default de;
