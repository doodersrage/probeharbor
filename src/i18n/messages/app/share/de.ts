import type { ShareMessages } from "./en";

const de: ShareMessages = {
  title: "Teilen",
  scopes: {
    live: "Live",
    history: "Verlauf",
    metrics: "Metriken",
  },
  notices: {
    created: "Freigabelink erstellt. Kopiere ihn unten und schick ihn deiner Familie.",
    revoked: "Freigabelink widerrufen.",
    regenerated:
      "Neuer Link erstellt, kopiere ihn unten. Der alte Link und alle Einbettungen oder Abrufe damit funktionieren nicht mehr.",
    apiKeyCreated:
      "API-Schlüssel erstellt. Kopiere ihn jetzt, er wird nicht noch einmal angezeigt.",
    apiKeyRevoked: "API-Schlüssel widerrufen.",
    statusCreated: "Statusseite erstellt. Kopiere den Link unten.",
    statusRevoked: "Statusseite widerrufen.",
    statusRegenerated:
      "Neuer Status-Link erstellt, kopiere ihn unten. Der alte Link und das Badge funktionieren nicht mehr.",
    familyLimit:
      "Du hast bereits einen Live-Familienlink. Widerrufe ihn zuerst oder wechsle zu Pro für weitere.",
    proRequired:
      "Diese Option erfordert Pro. Mit Free kannst du trotzdem einen Live-Familienlink erstellen.",
    error: "Freigabelinks konnten nicht aktualisiert werden.",
  },
  links: {
    subtitle: "Live-Ansicht mit einem Klick. Jeder mit dem Link sieht die Sensoren live.",
    viewOnly: "Nur Lesezugriff: Du kannst keine Freigabelinks erstellen oder widerrufen.",
    newTitle: "Neuer Freigabelink",
    newSubtitle:
      "Kopiere diesen Link und verschicke ihn. Jeder, der ihn hat, sieht die Sensoren live.",
    copyLink: "Link kopieren",
    haTitle: "Diesen Link in Home Assistant oder Apple Home nutzen",
    haBodyHtml:
      'Installiere die offizielle <a class="text-link" href="/integrations/home-assistant">HACS-Integration</a> oder die <a class="text-link" href="/integrations/matter">Matter-/Apple-Home-Bridge</a> und füge dann das Token aus deiner Freigabe-URL ein (<code>/share/YOUR_TOKEN</code>).',
    haGuide: "HACS-Installationsanleitung",
    matterGuide: "Anleitung zur Matter-Bridge",
    hacsRepo: "HACS-Repository",
    familyDefaultLabel: "Live-Ansicht für die Familie",
    familyTitle: "Familienlink erstellen",
    familyBody: "Live-Sensoren, läuft nach 7 Tagen ab. Jederzeit widerrufbar.",
    familyFreeNote:
      "Free enthält einen Live-Familienlink. Pro bietet zusätzlich Verlauf, Metriken und Links ohne Ablauf.",
    familySubmit: "Live-Familienlink erstellen",
    moreOptions: "Weitere Freigabeoptionen (Pro)",
    label: "Bezeichnung",
    scope: "Umfang",
    scopeLive: "Live-Sensoren",
    scopeHistory: "Verlauf (7-Tage-Diagramm)",
    scopeMetrics: "Metriken (Prometheus / Grafana)",
    expires: "Läuft ab",
    expiresNever: "Nie (Haushalt)",
    expires2: "2 Tage",
    expires7: "7 Tage (Gast / Mieter)",
    expires14: "14 Tage",
    expires30: "30 Tage",
    create: "Erstellen",
    yourLinks: "Deine Links",
    noLinks: "Noch keine Freigabelinks.",
    badgeNew: "Neu",
    badgeExpired: "Abgelaufen",
    scopeLine: "Umfang: {scope}",
    expiredOn: " · Abgelaufen am {date}",
    expiresOn: " · Läuft ab am {date}",
    noExpiry: " · Kein Ablaufdatum",
    embed: "Einbetten: {url}",
    scrape: "Scrape: {url}",
    confirmRevoke: "Diesen Freigabelink widerrufen?",
    linkHidden:
      "Aus Sicherheitsgründen wird der vollständige Link nur beim Erstellen angezeigt. Erstelle ihn neu, wenn du ihn wieder brauchst.",
    regenerate: "Link neu erstellen",
    confirmRegenerate:
      "Neuen Link erstellen? Der aktuelle Link und alle Einbettungen oder Abrufe damit funktionieren dann nicht mehr.",
    revoke: "Widerrufen",
    remove: "Entfernen",
    statusTitle: "Öffentliche Statusseiten",
    statusBodyHtml:
      "Schlichte Statusübersicht nur zum Lesen unter <code>/status/&lt;token&gt;</code>, ohne Anmeldung. Bette ein Live-SVG-Badge von <code>/badge/status/&lt;token&gt;.svg</code> auf Objektseiten oder Mieterportalen ein.",
    copyStatusUrl: "Status-URL kopieren",
    statusDefaultLabel: "Haushaltsstatus",
    createStatus: "Statusseite erstellen",
    noStatusPages: "Noch keine Statusseiten.",
    statusUrlHidden:
      "Aus Sicherheitsgründen wird der Link nur beim Erstellen angezeigt. Erstelle ihn neu, wenn du ihn wieder brauchst.",
    regenerateStatus: "Link neu erstellen",
    confirmRegenerateStatus:
      "Neuen Link erstellen? Der aktuelle Link und das Badge funktionieren dann nicht mehr.",
    badgeLabel: "Badge:",
    preview: "Vorschau",
  },
  api: {
    subtitle: "API-Schlüssel, eingehende Webhooks und Ingest-Statistik.",
    firstTitle: "Der schnellste Einstieg",
    firstBody:
      "Die meisten Integratoren starten mit dem Geräte-Ingest (nicht mit Prometheus). Lege ein Push-Gerät an und sende dann JSON per POST mit dem Schlüssel des Geräts: Das curl-Beispiel steht in der Doku zur HTTP-API.",
    createPushDevice: "Push-Gerät anlegen",
    apiDocsIngest: "API-Doku: Ingest mit curl",
    copySample: "Beispiel-JSON aus dem Simulator kopieren",
    keysTitle: "API-Schlüssel für das Dashboard",
    keysBodyHtml:
      "Rufe Prometheus-Metriken mit <code>Authorization: Bearer &lt;key&gt;</code> unter <code>/api/v1/metrics</code> ab.",
    copyKey: "Schlüssel kopieren",
    name: "Name",
    keyDefaultName: "Metrik-Schlüssel",
    scopeLabel: "Zugriff",
    scopeRead: "Nur lesen: Metriken und Geräteliste (empfohlen für Prometheus/Grafana)",
    scopeWrite:
      "Lesen und schreiben: auch Geräte anlegen, Sensoren umbenennen oder ausblenden, Pull-Einrichtung ersetzen",
    scopeReadBadge: "Nur lesen",
    scopeWriteBadge: "Lesen & schreiben",
    createKey: "API-Schlüssel erstellen",
    noKeys: "Keine aktiven API-Schlüssel.",
    revoke: "Widerrufen",
    downloadGrafana: "Grafana-Dashboard-JSON herunterladen",
    inboundTitle: "Eingehende Webhooks",
    inboundBodyHtml:
      'Lass Home Assistant oder Zapier per POST an ProbeHarbor senden. Aktionen: <code>snooze</code>, <code>vacation</code>, <code>clear_snooze</code>, <code>clear_vacation</code>, <code>status</code>. Beispiel: <code>{"action":"snooze","hours":24}</code> an <code>POST /api/inbound/&lt;token&gt;</code>. Snooze und Urlaub halten die Routinealarme dieses Haushalts für alle Mitglieder zurück (Frost-, Leck-, Strom- und Offline-Alarme werden weiterhin gesendet), nicht die Alarme der Mitglieder für ihre anderen Haushalte.',
    inboundViewOnly:
      "Nur Lesezugriff: Eingehende Webhooks können nicht erstellt oder widerrufen werden.",
    newWebhookUrl: "Neue Webhook-URL (jetzt kopieren):",
    signingSecret: "Signatur-Secret (für X-ProbeHarbor-Signature-V2, jetzt kopieren):",
    copyUrl: "URL kopieren",
    inboundDefaultName: "HA-Automatisierung",
    createInbound: "Eingehenden Webhook erstellen",
    noInbound: "Noch keine eingehenden Webhooks.",
    statsTitle: "Ingest-Statistik (7 Tage)",
    statsBody: "Erfolgreiche und fehlgeschlagene POSTs pro Tag und Push-Gerät.",
    statsEmpty:
      "Noch keine Ingest-Aktivität erfasst. Sende einen POST von einem Push-Gerät, um sie hier zu sehen.",
    colDevice: "Gerät",
    colDay: "Tag",
    colOk: "OK",
    colErrors: "Fehler",
  },
  integrations: {
    subtitle: "Grafana, Home Assistant, Zapier und Webhook-Zustellung.",
    activityTitle: "Letzte Aktivität",
    activityEmpty:
      "Aktionen im Haushalt (Freigabelinks, gespeicherte Alarmeinstellungen, Geräteübertragungen, angezeigte Ingest-Schlüssel) erscheinen hier.",
    exportTitle: "Deine Daten exportieren",
    exportBody:
      "Lade Einstellungen, Alarmeinstellungen, einen Auszug aus dem Verlauf und deine Geräte als JSON herunter.",
    exportButton: "export.json herunterladen",
  },
  grafana: {
    title: "Grafana-Einrichtungsassistent",
    introHtml:
      "Prometheus ruft <code>probeharbor_sensor_value</code> mit einem Pro-API-Schlüssel von ProbeHarbor ab, Grafana liest die Werte aus Prometheus. Danach importierst du das mitgelieferte Dashboard-JSON.",
    step1: "Erstelle oben einen API-Schlüssel (Präfix {prefix}).",
    prefixPending: "wird nach dem Erstellen angezeigt",
    step2Lead:
      "Füge die Scrape-Konfiguration unten in Prometheus ein (oder in einen kompatiblen Scraper wie VictoriaMetrics). Sie fragt",
    step2TailHtml: "mit deinem Schlüssel als Bearer-Token ab.",
    step3DataSourceHtml:
      "Trage in Grafana unter Connections → Data sources → Add Prometheus als URL deinen Prometheus-Server ein (zum Beispiel <code>http://localhost:9090</code>), nicht die Metrik-URL von ProbeHarbor.",
    step3Lead: "Lade",
    step3Tail: "herunter und importiere es über Dashboards → New → Import.",
    step4: "Optional: Panels pro Fühler-Bezeichnung oder Gerätename im Haushalt duplizieren.",
    guideHtml:
      'Schritt für Schritt: <a class="text-link" href="/integrations/grafana">Grafana-Anleitung</a> (auf Englisch).',
    snippetLabel: "Scrape-Konfiguration (Ausschnitt)",
    jsonUrlLabel: "Dashboard-JSON-URL für Automatisierungen:",
  },
  webhookLog: {
    title: "Webhook-Zustellprotokoll",
    subtitle:
      "Letzte POST-Versuche für ausgehende Alarm- und Messwert-Webhooks (nur der Host; URLs werden nicht gespeichert).",
    empty: "Noch keine Webhook-Zustellungen erfasst.",
    colWhen: "Wann",
    colType: "Typ",
    colHost: "Host",
    colStatus: "Status",
    colDuration: "Dauer",
    typeReading: "Messwert",
    typeAlert: "Alarm",
    ok: "OK",
    failed: "Fehlgeschlagen",
  },
  ha: {
    title: "Home-Assistant-Einrichtung",
    introHtml:
      'Installiere die offizielle <a class="text-link" href="{integrationHref}">HACS-Integration</a> für automatische Sensoren oder importiere die YAML-Blueprints und Webhook-Rezepte unten.',
    recommended: "Empfohlen:",
    hacsCustom: "Benutzerdefinierte HACS-Integration",
    hacsCustomTail:
      "Freigabelink-Token einfügen; optional eingehender Webhook + Ingest-Schlüssel für Dienste",
    guide: "Anleitung zur Home-Assistant-Integration",
    devDocs: "Entwicklerdoku",
    downloadEntities: "YAML für Entitätsnamen herunterladen",
    downloadBlueprint: "YAML für Webhook-Automatisierung herunterladen",
    blueprintLead: "Import im Blueprint-Stil:",
    blueprintTail:
      "kopieren und in HA unter Einstellungen → Automatisierungen → Erstellen → Aus YAML importieren einfügen.",
    inboundHtml:
      'Erstelle unter Teilen einen eingehenden Webhook und sende dann <code>{"action":"status"}</code> per POST aus einem rest_command.',
    scrapeHtml:
      "Rufe Prometheus-Metriken mit einem Pro-API-Schlüssel unter <code>/api/v1/metrics</code> ab.",
    prefillRest: "Vorlage: rest_command",
    prefillPrometheus: "Vorlage: Prometheus-Scrape",
    seeAlsoHtml:
      'Siehe auch die <a class="text-link" href="/docs/api">API-Doku</a> und den Grafana-Assistenten auf dieser Seite.',
  },
  haDiag: {
    title: "Home-Assistant-Diagnose",
    emptyHtml:
      'Noch kein Gerät hat Messwerte von Home Assistant erhalten. Installiere die <a class="text-link" href="{hacsHref}" target="_blank" rel="noreferrer">HACS-Integration</a>, trage in ihren Optionen den Ingest-Schlüssel eines Geräts ein und rufe den Dienst <code>thermaltrace.push</code> aus einer Automatisierung auf; das Gerät erscheint hier nach dem ersten Push. (Das Lesen von Daten in Home Assistant über einen Freigabelink wird hier nicht erfasst.)',
    subtitle:
      "Von Home Assistant gespeiste Geräte, neueste zuerst. „Veraltet“ heißt: seit über 2 Stunden kein Push.",
    caption: "Geräte, die Messwerte von Home Assistant erhalten",
    colDevice: "Gerät",
    colSensors: "Sensoren",
    colLastPush: "Letzter Push",
    colHa: "Home Assistant",
    stale: "Veraltet",
    versionUnknown: "Version unbekannt",
    staleHintHtml:
      "Ein veraltetes Gerät bedeutet meist, dass die Automatisierung mit <code>thermaltrace.push</code> nicht mehr auslöst oder Home Assistant selbst offline ist. Für den zweiten Fall gibt es den Ausfallalarm.",
    age: {
      never: "nie",
      justNow: "gerade eben",
      minutes: "vor {count} Min.",
      hours: "vor {count} Std.",
      days: "vor {count} T.",
    },
  },
  lan: {
    title: "ESPHome & Shelly",
    subtitle:
      "Sende Messwerte von handelsüblichen LAN-Sensoren, ohne eigene Firmware zu schreiben.",
    pushDeviceHtml:
      'Lege unter <a class="text-link" href="/dashboard/devices">Geräte</a> ein <strong>Push-Gerät</strong> an und kopiere die Ingest-URL.',
    recipesHtml:
      '<a class="text-link" href="/about/esphome-shelly-recipes">Rezepte für ESPHome &amp; Shelly</a>: HTTP-POST-Beispiele für Temperatur, Luftfeuchte und Türkontakte.',
    doorHtml:
      'Kombiniere einen Türsensor mit einer Frostregel: <a class="text-link" href="/about/garage-door-cold-playbook">Leitfaden Tür + Kälte</a>.',
    snippetHtml:
      '<a class="text-link" href="/esphome/probeharbor.yaml" download>ESPHome-Snippet herunterladen</a> und in die YAML deines Geräts kopieren, nachdem du <code>probeharbor_ingest_url</code> in den Secrets gesetzt hast.',
    haHtml:
      'Du nutzt schon Home Assistant? Dann nimm die <a class="text-link" href="/integrations/home-assistant">HACS-Integration</a> oder die <a class="text-link" href="/about/adding-devices">MQTT-Bridge</a>.',
  },
  nodeRed: {
    title: "Node-RED-MQTT-Bridge",
    subtitle:
      "Importiere einen Flow, der Mosquitto-Messwerte (und optional den Türstatus) per HTTPS an ProbeHarbor weiterleitet.",
    step1Html:
      'Lege unter <a class="text-link" href="/dashboard/devices">Geräte</a> ein Push-Gerät an und kopiere den Ingest-Schlüssel.',
    step2: "In Node-RED: Menü → Import → URL einfügen oder JSON hochladen.",
    step3Html:
      'Setze die Umgebungsvariable <code class="text-xs">PROBEHARBOR_INGEST_KEY</code> (oder bearbeite den Function-Node).',
    step4:
      "Richte die MQTT-Nodes auf deinen Broker, klicke auf Deploy und achte im Debug-Node auf HTTP 200.",
    downloadFlow: "Flow-JSON herunterladen",
    devDocs: "Entwicklerdoku",
    fullGuide: "Vollständige Node-RED-Anleitung",
    footerHtml:
      'Mit Ratenbegrenzung (1 POST/Min.) und optionalem Tab für Türsensoren. Passt zu den <a class="text-link" href="/about/garage-door-cold-playbook">Tür- + Kältealarmen</a>.',
  },
  zapier: {
    title: "Zapier / Make",
    subtitle:
      "Leite Frost- und Leckalarme automatisch weiter oder rufe ProbeHarbor über eingehende Webhooks aus Zapier/Make auf.",
    outboundHtml:
      'Ausgehend: Richte unter <a class="text-link" href="/dashboard/alerts">Alarme</a> einen Webhook-Kanal ein, damit Frost-, Leck- und Schwellenwert-Ereignisse per POST an deinen Zap oder dein Make-Szenario gehen.',
    recipesHtml:
      'Rezepte und Tipps zum Payload: <a class="text-link" href="/about/zapier-make-recipes">Rezepte für Zapier / Make</a>.',
    inboundHtml:
      'Eingehend: Erstelle auf dieser Teilen-Seite einen Webhook und sende dann <code>{"action":"snooze","hours":24}</code> per POST (oder <code>status</code>, <code>vacation</code>).',
    urlLabel: "URL des eingehenden Webhooks",
    copyUrl: "URL kopieren",
    tokenHint:
      "Die Token-Präfixe stehen unter „Eingehende Webhooks“; erstelle einen neuen, um die vollständige URL einmalig zu sehen.",
    createHtml:
      '<a class="text-link" href="#inbound-webhooks">Erstelle einen eingehenden Webhook</a> auf dieser Seite, um eine kopierfertige URL für Zapier/Make zu erhalten.',
  },
};

export default de;
