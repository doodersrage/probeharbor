import type { IntegrationsMessages } from "./en";

const de: IntegrationsMessages = {
  breadcrumbHome: "Start",
  breadcrumbIntegrations: "Integrationen",
  allIntegrations: "Alle Integrationen",
  otherIntegrationsTitle: "Weitere Integrationen",
  createShareLink: "Freigabelink erstellen",
  startFreeShareLink: "Kostenlos starten → Freigabelink",
  pluginOnGithub: "Plugin auf GitHub",

  hub: {
    title: "Integrationen",
    description:
      "Verbinde ProbeHarbor mit Home Assistant, Matter, MQTT, Grafana, Nest, Ecobee, Webhooks und Zapier für Frost- und Wasseralarme.",
    kicker: "Integrationen",
    heading: "ProbeHarbor in dein Setup einbinden",
    lede: "Gehostete Frost- und Wasser-/Leckalarme samt Verlauf für ESP-/Arduino-Sensoren, optional mit Home Assistant, Matter / SmartThings, Node-RED, Influx, Prometheus-Metriken, Thermostatdaten und Webhook-Automationen. Die Anleitungen unten bleiben auf probeharbor.dev; ausführliche Payload- und Grafana-Beschreibungen liegen auf der Entwicklerdoku-Seite und sind gekennzeichnet, wenn sie dorthin führen.",
    dashboardShare: "Dashboard → Share",
    startFree: "Kostenlos starten",
    hacsStatus: "Offizielle HACS-Integration, im Standard-Store von HACS gelistet.",
    devDocsHtml:
      'Suchst du OpenAPI-Schemas oder Details zum Grafana-Dashboard-JSON? Die <a class="text-link" href="{devDocsUrl}" target="_blank" rel="noreferrer">Entwicklerdoku (GitHub Pages)</a> öffnet sich in einem neuen Tab. Außerdem: <a class="text-link" href="/integrations/influx">Influx / Telegraf</a>, <a class="text-link" href="/integrations/node-red">Node-RED</a>, <a class="text-link" href="/integrations/automation">IFTTT / n8n</a>.',
    learnMore: "Mehr erfahren",
    more: "Mehr",
    opensDevDocs: " (öffnet die Entwicklerdoku)",
    diyTitle: "Noch bei DIY-MQTT?",
    diyCopy:
      "Du kannst Mosquitto im LAN behalten und Messwerte an ProbeHarbor spiegeln – für Frost-/Wasseralarme, Freigabelinks und Nachweise für Versicherungsfälle.",
    compareDiy: "Vergleich mit DIY-MQTT",
    guidesHub: "Alle Anleitungen",
    hacsInstallGuide: "HACS-Installationsanleitung",
    ingestWebhooks: "Ingest & Webhooks",
    freezeMapEmbed: "Frostkarte einbetten",
  },

  ha: {
    title: "Externe Frostalarme für Home Assistant",
    kicker: "HACS-Integration",
    heading: "Der Frostalarm, der auch funktioniert, wenn Home Assistant ausfällt",
    lede: "Eine Home-Assistant-Automation kann dich nicht vor dem Strom- oder Internetausfall warnen, der Home Assistant selbst lahmlegt – und genau das ist oft der Moment, in dem das Haus auskühlt. Schick deine vorhandenen Sensoren an ProbeHarbor: Es alarmiert dich extern, wenn ein Raum sich dem Gefrierpunkt nähert, ein Lecksensor nass wird oder keine Messwerte mehr ankommen. Behalte alles lokal in Home Assistant und ergänze ProbeHarbor für die Alarme, die dich unbedingt erreichen müssen.",
    hacsRepo: "HACS-Repo auf GitHub",
    vsDiyMqtt: "vs. DIY-MQTT",
    statusHtml:
      'Im Standard-Store von HACS gelistet: Suche in HACS nach <strong>ProbeHarbor</strong>. <a class="text-link" href="https://github.com/doodersrage/probeharbor/blob/main/docs/community/home-assistant-forum-post.md" target="_blank" rel="noreferrer">Entwurf des Forenbeitrags</a>',
    addsTitle: "Was es deinem Home-Assistant-Setup hinzufügt",
    addsItemsHtml: [
      "<strong>Ein Alarm, wenn es im Haus still wird.</strong> Bleiben Messwerte eine festgelegte Anzahl Stunden aus, sagt ProbeHarbor dir Bescheid. Stille im Winter heißt meist, dass Strom oder Internet weg sind – und die Heizung womöglich auch.",
      "<strong>Alarme, die nicht von deinem Netzwerk abhängen.</strong> E-Mail, Push und Chat-Apps im Free-Plan, SMS mit Pro. Haushaltsmitglieder bekommen sie, ohne Zugriff auf dein Home Assistant zu brauchen.",
      "<strong>Warnung, bevor die Kälte kommt.</strong> Eine Schätzung der Zeit bis zum Gefrieren in jedem Plan, Frostwarnungen aus der Wettervorhersage mit Member und Unwetterwarnungen des National Weather Service (USA) mit Pro.",
      "<strong>Keine neue Hardware.</strong> Sende jede Temperatur- oder Leck-Entität aus Home Assistant. Zwei Geräte sind kostenlos.",
    ],
    addsFootHtml:
      'Zwei Richtungen, einzeln oder kombiniert: Sende Entitäten aus Home Assistant an ProbeHarbor für externe Alarme (das YAML wird mit deinem Schlüssel unter <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> erzeugt, wenn du Home Assistant auswählst), und hol ProbeHarbor-Sensoren mit der HACS-Integration unten als Entitäten in Home Assistant. Hintergrund: <a class="text-link" href="/answers/home-assistant-freeze-alert">Frostalarm in Home Assistant einrichten</a> und <a class="text-link" href="/answers/wifi-freeze-alarm-power-outage">was bei einem Stromausfall passiert</a>.',
    pushTitle: "Home-Assistant-Sensoren an ProbeHarbor senden",
    pushLede:
      "Das ist der Weg für Alarme von außerhalb: Home Assistant schickt Messwerte an ProbeHarbor, und ProbeHarbor verschickt die Frost-, Leck- und Funkstille-Alarme. Er nutzt das eingebaute rest_command von Home Assistant, die HACS-Integration ist dafür also optional.",
    pushStepsHtml: [
      'Lege unter <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> ein Push-Gerät an und wähle Home Assistant. ProbeHarbor erzeugt das YAML unten, mit der Ingest-URL dieses Geräts bereits eingetragen.',
      "Füge den <code>rest_command</code>-Block in <code>configuration.yaml</code> und die Automation in <code>automations.yaml</code> ein und ersetze <code>sensor.garage_temperature</code> und <code>sensor.garage_humidity</code> durch deine eigenen Entitäts-IDs.",
      "Starte Home Assistant neu (oder lade das YAML neu). Das Gerät zeigt seinen ersten Messwert nach dem nächsten Fünf-Minuten-Lauf.",
      'Lege unter <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts</a> eine Frostschwelle fest und schalte den Ausfallalarm ein. Er meldet sich, wenn so viele Stunden lang keine Messwerte ankommen, wie du einstellst.',
    ],
    pushYamlCaption: "Erzeugtes YAML (das Dashboard trägt deine echte Ingest-URL ein):",
    pushFootHtml:
      "Einfache Schlüssel wie <code>temp1</code> werden als °F gelesen, deshalb rechnet die Vorlage °C-Sensoren vor dem Senden um. Die Ingest-URL enthält den Geräteschlüssel: Bewahre sie in <code>secrets.yaml</code> auf, nicht in einer geteilten Konfiguration. Für typisierte Sensoren (Leck, Tür, Strom) nutze stattdessen <code>thermaltrace.push</code> aus der HACS-Integration mit einem <code>payload</code>, wie im Beispiel zur Innentemperatur weiter unten.",
    limitsTitle: "Einschränkungen",
    limitsItemsHtml: [
      '<strong>Senden aus Home Assistant braucht dessen Internetverbindung.</strong> Fallen Strom oder Internet aus, kommen keine Messwerte mehr an. ProbeHarbor bemerkt die Funkstille (Prüfung alle 15 Minuten, gegen ein Ausfallfenster, das du ab 30 Minuten einstellst; Standard sind 2 Stunden), kennt aber die Temperatur während der Lücke nicht. Für Messwerte während eines Ausfalls hänge einen Fühler an eine eigene Verbindung, etwa <a class="text-link" href="/about/cellular-ingest">Mobilfunk</a>, mit Akkupufferung.',
      "<strong>Es ist ein Cloud-Dienst.</strong> Gesendete Messwerte verlassen dein Netz, und die HACS-Integration fragt ProbeHarbor über das Internet ab (Home Assistant führt sie als Cloud-Polling). Sie ist keine rein lokale Integration.",
      "<strong>HACS-Entitäten hängen um das Abfrageintervall hinterher</strong> (standardmäßig 5 Minuten). Die Alarme von ProbeHarbor werden beim Eintreffen der Messwerte ausgewertet, nicht bei der Abfrage durch Home Assistant.",
      "<strong>Ratenlimit:</strong> bis zu 60 Ingest-Anfragen pro Minute und Geräteschlüssel. Die erzeugte Automation sendet alle 5 Minuten eine.",
      "<strong>Tarifgrenzen:</strong> SMS-Alarme, ausgehende Webhooks an Home Assistant und die eingehenden Dienste snooze/vacation/status brauchen Pro.",
      "<strong>Die Dienst-Domain ist <code>thermaltrace</code></strong>, der frühere Produktname, beibehalten, damit bestehende Automationen weiterlaufen: Die Dienste heißen <code>thermaltrace.push</code>, <code>thermaltrace.snooze</code> und so weiter.",
    ],
    installTitle: "Installation über HACS",
    installStep1Html:
      "Öffne in Home Assistant <strong>HACS</strong> und suche nach <strong>ProbeHarbor</strong>",
    installStep2Html:
      'Öffne den Eintrag und wähle <strong>Download</strong> (Repository: <code class="text-xs break-all">{repo}</code>)',
    installStep3Html: "Home Assistant neu starten",
    installStep4Html:
      "<strong>Settings → Devices &amp; services → Add integration → ProbeHarbor</strong>",
    installStep5Html:
      'Erstelle unter <a class="text-link" href="/dashboard/share/links">Dashboard → Share</a> einen <strong>Live</strong>-Freigabelink (Free enthält einen Familien-Livelink; Pro ergänzt Verlauf/Metriken und Links ohne Ablaufdatum) und füge das Token aus <code>/share/YOUR_TOKEN</code> ein',
    installFootHtml:
      'Ausführliche Entwickleranleitung: <a class="text-link" href="{devDocsUrl}" target="_blank" rel="noreferrer">Home-Assistant-Anleitung ↗</a> · Manuelle YAML-Rezepte funktionieren weiterhin, wenn du REST-Sensoren statt HACS bevorzugst.',
    showsTitle: "Was in HA erscheint",
    showsItemsHtml: [
      "<strong>Sensoren</strong>: Temperatur, Luftfeuchte, CO₂, Luftdruck, PM2.5, VOC, Füllstand, Energie und allgemeine numerische Sensoren",
      "<strong>Binärsensoren</strong>: Tür, Wasser/Leck, Bewegung und Stromzustand",
      "<strong>Abfrageintervall</strong>. HACS fragt standardmäßig alle 5 Minuten ab (60–3600 s einstellbar). Für Dashboards reicht das; für zeitkritische Frostgrenzen und Nässekontakte nimm lieber <strong>nativen Push-Ingest</strong> (ESP/Arduino → ProbeHarbor), damit Alarme beim Messwert auslösen und nicht erst nach der nächsten HA-Abfrage. Parallelbetrieb ist normal: Push für Frost- und Leck-SMS, HACS für lokale Entitäten.",
      "<strong>Dienste</strong> (optionaler eingehender Webhook + Secret aus Dashboard → Share): <code>thermaltrace.snooze</code>, <code>vacation</code>, <code>clear_snooze</code>, <code>clear_vacation</code>, <code>status</code>",
      "<strong>Push-Dienst</strong> (optionaler Ingest-Schlüssel): <code>thermaltrace.push</code> mit einem JSON-<code>payload</code>-Dict",
    ],
    formatsTitle: "Native JSON-Formate (Push & Pull)",
    formatsLede:
      "Über den HACS-Freigabelink hinaus erkennt ProbeHarbor automatisch JSON, das dein HA-Setup vielleicht schon ausgibt – ganz ohne eigenen Wrapper.",
    formatsItemsHtml: [
      '<strong>Home-Assistant-REST-Sensor</strong>. Per POST senden oder abrufen: <code>{ "state": "65.3", "attributes": { "unit_of_measurement": "°F" } }</code>; ordne unter Devices den Sensorschlüssel <code>state</code> zu',
      "<strong>SenML (RFC 8428)</strong>. JSON-Array mit den Einheiten <code>Cel</code> / <code>%RH</code>; verbreitet bei IoT-Gateways",
      "<strong>thermaltrace.push</strong>: native <code>sensors[]</code> aus Automationen (siehe Innentemperatur unten)",
      "<strong>MQTT-Bridge</strong>: MQTT-Payloads aus dem LAN über <code>POST /api/ingest/mqtt</code> entpacken",
    ],
    liveSamples: "Live-Beispiele:",
    sampleHaRest: "HA REST",
    sampleSenml: "SenML",
    ingestFormatsGuide: "Anleitung zu Ingest-Formaten",
    indoorTitle: "Innentemperatur über Home Assistant",
    indoorLede:
      "Haus- und Sensorwerte nebeneinander in Overview und History: Sende die Innentemperatur des Thermostats aus Home Assistant und wähle sie als Innenreferenz. Das ist der Weg für Nest, ecobee und jede andere Thermostatmarke; probeharbor.dev bietet keine direkte Thermostat-Verbindung.",
    nestTitle: "Nest über Home Assistant",
    nestCopyHtml:
      "Binde Nest mit der Nest-Integration in Home Assistant ein (bei Google Device Access registrierst du dich selbst: einmalig 5 US$) und sende dann die Temperatur des Thermostats wie unten beschrieben. Sie erscheint danach als Haustemperatur in den Diagrammen von Overview und History; Frostalarme kommen weiterhin von deinen Garagensensoren, nicht vom Thermostat.",
    nestCompareHtml:
      'Vergleich für Endnutzer: <a class="text-link" href="/compare/nest">ProbeHarbor vs. Nest</a>',
    nestOperatorHtml:
      'Selbst gehostete Instanzen mit eigenen Nest- oder ecobee-Entwicklerschlüsseln: <a class="text-link" href="/about/thermostat-oauth">OAuth-Einrichtung für Betreiber</a>',
    planBTitle: "Raumluft aus Home Assistant senden",
    planBCopyHtml:
      "Jedes Thermostat in Home Assistant (Nest, ecobee, generisches <code>climate.*</code>) kann ProbeHarbor beliefern: Sende die Raumtemperatur mit <code>thermaltrace.push</code> und wähle diesen Sensor dann unter Dashboard → Devices als <strong>Indoor reference</strong>. Die ecobee-Integration von Home Assistant meldet sich mit deinem ecobee.com-Konto an; ecobee nimmt keine neuen Entwickler-Registrierungen an, daher gibt es in keinem Tarif eine direkte ecobee-Verbindung.",
    planBStepsHtml: [
      "Mach dein Thermostat in HA verfügbar (z. B. <code>climate.living_room</code>).",
      "Ruf alle 15 Minuten <code>thermaltrace.push</code> mit einem <code>temperature</code>-Sensor auf (Schlüssel <code>house_indoor</code>).",
      'In ProbeHarbor: <a class="text-link" href="/dashboard/devices?view=setup&amp;tab=thermostat#indoor-reference">Devices → Indoor reference</a>: diesen Sensor auswählen.',
    ],
    planBPrereqTitle: "Bevor du die Automatisierung hinzufügst:",
    planBPrereqHtml: [
      'Ingest-Schlüssel eintragen: Erstelle unter <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> ein <strong>Push-Gerät</strong>, kopiere seinen Ingest-Schlüssel und füge ihn in Home Assistant in den Optionen der ProbeHarbor-Integration im Feld „Push device ingest key“ ein. Ohne ihn schlägt der Push mit „Ingest key is not configured“ fehl.',
      "Einheit an Home Assistant anpassen: Das Beispiel sendet <code>unit: F</code>. Zeigt dein Home Assistant Temperaturen in °C an, verwende <code>unit: C</code>; ProbeHarbor rechnet sie um.",
    ],
    planBFootHtml:
      'Das ist der Weg für Nest und ecobee: siehe <a class="text-link" href="/compare/nest">ProbeHarbor vs. Nest</a> und <a class="text-link" href="/compare/ecobee">ProbeHarbor vs. Ecobee</a>. Ausführliche Payload-Hinweise (GitHub Pages): <a class="text-link" href="https://probeharbor.dev/developers/integrations/home-assistant#indoor-temperature-ecobee--any-thermostat" target="_blank" rel="noreferrer">Entwicklerdoku ↗</a>',
    mqttTitle: "Parallelbetrieb mit MQTT (der übliche Weg)",
    mqttLede:
      "ProbeHarbor ist kein MQTT-Broker. Die meisten Homelabber behalten Mosquitto / ESPHome / HA-MQTT im LAN und spiegeln ausgewählte Topics per HTTPS, wenn sie Frost- und Leckalarme aus der Cloud samt Verlauf wollen.",
    mqttItemsHtml: [
      '<a class="text-link" href="/about/mqtt-bridge">Rezept für die MQTT → HTTPS-Bridge</a> <code>POST /api/ingest/mqtt</code> mit deinem Geräteschlüssel',
      '<a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>Node-RED-Flow</a> für Mosquitto-Abonnenten',
      '<a class="text-link" href="/compare/diy-mqtt">ProbeHarbor vs. selbst gehostetes MQTT</a>: wann gehostete Alarme besser sind als ein eigener Stack',
    ],
    alertsTitle: "Alarme in Home Assistant",
    alertsLede:
      "Ausgehende Pro-Webhooks feuern, wenn ProbeHarbor einen Frost-, Leck- oder eigenen Regelalarm sendet. Richte die URL auf deinen HA-Webhook-Endpunkt oder importiere den Blueprint.",
    downloadBlueprint: "Webhook-Blueprint-YAML herunterladen",
    entityYamlHtml:
      '<a class="text-link" href="{href}" download>YAML zur Entitätsbenennung</a> für Push-Geräte',
    productGuideHtml:
      'Produktanleitung: <a class="text-link" href="/about/ingest-and-webhooks">Ingest &amp; Webhooks</a>',
    configureTokensHtml:
      'Ausgehende und eingehende Tokens konfigurierst du unter <a class="text-link" href="/dashboard/share">Dashboard → Share</a>',
    verifyHtml:
      '<strong>Prüfe <code>X-Signature</code></strong>, wenn du in ProbeHarbor ein Webhook-Signatur-Secret festlegst. HA (oder jeder andere Empfänger) sollte POSTs ablehnen, die die HMAC-Prüfung nicht bestehen. Der Blueprint dokumentiert den Header; Details in der <a class="text-link" href="/about/ingest-and-webhooks">Ingest- &amp; Webhook-Anleitung</a> und den FAQ unten.',
    exampleTitle: "Beispiel-Automation",
    exampleLede:
      "ProbeHarbor-Frost- und Leckalarme pausieren, solange eine Tür für Wartungsarbeiten offen steht:",
    faqLede: "Häufige Fragen zu HACS, Freigabelinks und dem Parallelbetrieb mit MQTT.",
  },

  matter: {
    title: "Matter-/Apple-Home-Bridge",
    breadcrumb: "Matter",
    kicker: "Matter-Bridge",
    heading: "ProbeHarbor in Apple Home",
    lede: "Installiere das Matterbridge-Plugin auf einem Pi, NAS oder Dauerläufer-PC, füge das Token eines Familien-Livelinks ein (Free enthält einen) und erhalte Zubehör für Temperatur, Luftfeuchte, Leck, Tür, Strom und Bewegung in Apple Home, Google Home oder Alexa. Nicht CSA-zertifiziert. Die Sensoren bleiben auf ESP/Arduino; diese Bridge fragt nur deinen Freigabelink ab.",
    vsHomeAssistant: "vs. Home Assistant",
    whyTitle: "Warum Matter statt einer iOS-App?",
    whyCopyHtml:
      'Haushaltsmitglieder, die ohnehin in der Home-App unterwegs sind, sehen Frost und Wasser in der Garage auf einen Blick – ohne ProbeHarbor-Login. Derselbe Freigabelink-Vertrag wie bei der <a class="text-link" href="/integrations/home-assistant">HACS-Integration</a>, gedacht für alle, die nie Home Assistant installieren werden. Kritische Frost-SMS kommen weiterhin aus dem ProbeHarbor-Push-Ingest – diese Abfrage dient Home-Automationen und dem schnellen Überblick.',
    installTitle: "Installation",
    installStep1Html:
      'Installiere <a class="text-link" href="https://matterbridge.io/" target="_blank" rel="noreferrer">Matterbridge</a> auf einem Rechner im LAN (Raspberry Pi, NAS oder Dauerläufer-PC). Das Matter-Pairing braucht lokales mDNS – auf Cloudflare Workers läuft es nicht.',
    installStep2Html:
      'Klone <code class="text-xs break-all">{repo}</code>, führe <code>npm install &amp;&amp; npm link matterbridge &amp;&amp; npm run build</code> aus, dann <code>matterbridge --add .</code>',
    installStep3Html:
      'Erstelle unter <a class="text-link" href="/dashboard/share/links">Dashboard → Share</a> einen <strong>Familien-Livelink</strong> und füge das Token aus <code>/share/YOUR_TOKEN</code> in die Plugin-Konfiguration ein.',
    installStep4:
      "Starte Matterbridge neu und kopple den QR-Code in Apple Home / Google Home / Alexa.",
    installLinkNoteHtml:
      "<code>npm link matterbridge</code> nutzt für den Build das bereits auf dem Rechner installierte Matterbridge. Das Plugin führt Matterbridge absichtlich nicht als Abhängigkeit, weil Matterbridge solche Plugins ablehnt. Nötig sind Node.js 20, 22, 24 oder 26 und Matterbridge 3.10 oder neuer. Alternativ baust du mit <code>npm run pack:plugin</code> eine <code>.tgz</code> und lädst sie in der Matterbridge-Oberfläche unter <strong>Plugins → Install</strong> hoch.",
    configTitle: "Plugin-Einstellungen",
    configFieldHeader: "Einstellung",
    configValueHeader: "Was eintragen",
    configRows: [
      [
        "Share link token",
        "Der Teil <code>YOUR_TOKEN</code> aus <code>https://probeharbor.dev/share/YOUR_TOKEN</code>. Verwende einen <strong>family live</strong>-Link.",
      ],
      [
        "ProbeHarbor host",
        "<code>https://probeharbor.dev</code> (Standard) oder deine eigene Adresse, wenn du selbst hostest.",
      ],
      [
        "Poll interval (seconds)",
        "Standard 120, erlaubt 60 bis 3600. Geteilte Messwerte erlauben etwa 60 Anfragen pro Minute, 60–300 ist also sicher.",
      ],
      [
        "Snooze switch (Pro)",
        "Optional. Trage Token und Signatur-Secret des eingehenden Webhooks aus Dashboard → Share ein und setze <strong>Snooze hours</strong> (1–168, Standard 24). Schaltest du den Schalter in der Home-App ein, pausiert das die ProbeHarbor-Alarme; danach springt er wieder auf aus.",
      ],
    ],
    flowTitle: "Wie die Daten in die Home-App kommen",
    flowCaption:
      "Fühler senden an ProbeHarbor; die Bridge in deinem Netz liest den Freigabelink und veröffentlicht jeden Sensor per Matter.",
    limitsTitle: "Einschränkungen",
    limitsItemsHtml: [
      "<strong>Nicht CSA-zertifiziert.</strong> Es ist eine DIY-Bridge für ProbeHarbor-Haushalte, kein zertifiziertes Matter-Produkt.",
      "<strong>Messwerte hängen um das Abfrageintervall hinterher</strong> (standardmäßig 2 Minuten). Nutze Automationen der Home-App für den Komfort, nicht als einzigen Frostalarm: Die E-Mail-, Push- und SMS-Alarme von ProbeHarbor lösen beim Eintreffen der Messwerte aus.",
      "<strong>Braucht einen dauerhaft laufenden Rechner im Netz</strong> (Raspberry Pi, NAS oder PC) mit Matterbridge. Das Koppeln über Matter setzt lokales mDNS voraus, in der Cloud läuft es daher nicht.",
      "<strong>Nur sechs Sensorarten werden abgebildet.</strong> Energie, Füllstand, CO₂, PM2,5, VOC und die Zeit-bis-Frost-Schätzung haben keinen passenden Matter-Gerätetyp und erscheinen nicht.",
      "Stromsensoren erscheinen als Kontaktsensoren (Strom an = geschlossen), weil Matter keinen Sensortyp für den Stromzustand hat, den die Home-Apps anzeigen.",
    ],
    readmeLead: "Vollständige README und Konfigurationsschema:",
    mapTitle: "Sensorzuordnung",
    mapCaption: "ProbeHarbor-Sensorarten und ihre Matter-Gerätetypen",
    mapKindHeader: "ProbeHarbor-Art",
    mapAccessoryHeader: "Matter-Zubehör",
    mapRows: [
      "Temperatursensor (°F → °C)",
      "Luftfeuchtesensor",
      "Wasserlecksensor",
      "Kontaktsensor",
      "Kontaktsensor (Strom an = geschlossen)",
      "Anwesenheitssensor",
    ],
    mapFootHtml:
      "In v1 nicht enthalten: Energie, Füllstand, Luftqualitäts-Cluster und die Zeit bis zum Gefrieren (dafür gibt es keinen passenden nativen Matter-Typ). Der optionale Pro-Schalter <strong>Snooze</strong> sendet denselben eingehenden Webhook wie Home Assistant.",
    dualTitle: "Parallelbetrieb mit Home Assistant",
    dualCopyHtml:
      'Homelabber können <a class="text-link" href="/integrations/home-assistant">HACS</a> für lokale Entitäten behalten und diese Matter-Bridge für Apple Home über denselben Freigabelink ergänzen. Frag alle 60–300 Sekunden ab; Freigabe-Messwerte erlauben etwa 60 Anfragen pro Minute.',
    faqTitle: "Matter-FAQ",
    faqLede:
      "Zertifizierung, Installationsrechner und wie das mit Sensoren und Home Assistant zusammenhängt.",
  },

  automation: {
    title: "IFTTT, n8n & Sheets",
    breadcrumb: "Automation",
    kicker: "No-Code & selbst gehostet",
    heading: "IFTTT, n8n, Sheets & Notion",
    alertsWebhooks: "Alerts → Webhooks",
    startFreeTrial: "Kostenlos starten / Pro testen",
    downloadN8n: "n8n → Sheets herunterladen",
    zapierMake: "Zapier & Make",
    iftttStepsHtml: [
      "Erstelle ein Applet mit dem Trigger <strong>Webhooks → Receive a web request</strong> (Ereignisname z. B. <code>probeharbor_alert</code>).",
      "Kopiere die IFTTT-Maker-URL in ProbeHarbor unter <strong>Pro → Alerts → Outbound webhook</strong>. Optional ein Signatur-Secret festlegen und <code>X-Signature</code> in einem Filterschritt prüfen, falls dein Plan Code erlaubt.",
      "Aktion: Benachrichtigung senden, eine smarte Steckdose schalten oder über den Sheets-Dienst von IFTTT eine Zeile in ein Google Sheet schreiben.",
    ],
    n8nStep1Html:
      'Importiere <a class="text-link" href="{href}" download>probeharbor-alert-to-sheets.json</a> (Webhook → Set → Google Sheets append).',
    n8nStep2:
      "Aktiviere den Workflow und kopiere die Produktions-Webhook-URL in den ausgehenden Webhook von ProbeHarbor.",
    n8nStep3Html:
      "Ersetze <code>YOUR_GOOGLE_SHEET_ID</code>; Spaltenüberschriften: <code>sent_at</code>, <code>kind</code>, <code>title</code>, <code>body</code>.",
    n8nFootHtml:
      "Dieselbe Payload wie bei Zapier: <code>title</code>, <code>body</code>, <code>kind</code>, <code>sent_at</code>. <code>kind</code> kann unter anderem <code>threshold</code>, <code>flood</code>, <code>runway</code> oder <code>forecast</code> sein.",
    sheetsTitle: "Google Sheets & Notion",
    sheetsLede:
      "Lückenlose Dokumentation für Vermieter und Versicherungsfälle – ohne eigenen Konnektor zur Hausverwaltungssoftware:",
    sheetsItemHtml:
      "<strong>Sheets</strong> – nutze den n8n-Flow oben, IFTTT Sheets oder Zapier „Create Spreadsheet Row“.",
    notionItemHtml:
      "<strong>Notion</strong> – n8n-Notion-Node oder Make „Create a database item“ aus demselben Catch Hook; ordne <code>title</code> → Name, <code>kind</code> → Select, <code>body</code> → Text, <code>sent_at</code> → Date zu.",
    inboundTitle: "Eingehendes Pausieren (Pro)",
    inboundLede: "Aus IFTTT/n8n, wenn du die Alarmanlage scharf schaltest oder das Haus verlässt:",
    inboundFootHtml:
      'Das Token erstellst du unter Dashboard → Share. Details: <a class="text-link" href="/about/ingest-and-webhooks">Ingest &amp; Webhooks</a> · <a class="text-link" href="/about/zapier-make-recipes">Rezepte für Zapier &amp; Make</a>.',
    faqTitle: "Automations-FAQ",
    faqLede: "IFTTT vs. n8n vs. Zapier und Alarme in Sheets protokollieren.",
  },

  influx: {
    title: "InfluxDB, Telegraf & VictoriaMetrics",
    breadcrumb: "InfluxDB",
    kicker: "Zeitreihen",
    heading: "ProbeHarbor-Daten nach Influx holen",
    downloadTelegraf: "Telegraf-Konfiguration herunterladen",
    createApiKey: "API-Schlüssel erstellen",
    startFreePro: "Kostenlos starten / Pro",
    httpApi: "HTTP-API",
    howTitle: "So funktioniert’s",
    howCopyHtml:
      'Pro-API-Schlüssel stellen Prometheus-Text unter <code>GET /api/v1/metrics</code> bereit. <code>inputs.prometheus</code> von Telegraf fragt diesen Endpunkt ab und schreibt nach InfluxDB 2.x, VictoriaMetrics oder in jeden anderen Telegraf-Output. Keine neue ProbeHarbor-API – derselbe Vertrag wie bei <a class="text-link" href="https://probeharbor.dev/developers/integrations/grafana" target="_blank" rel="noreferrer">Grafana</a>.',
    quickTitle: "Schnellstart",
    quickStep1Html:
      'Erstelle unter <a class="text-link" href="/dashboard/share">Dashboard → Share</a> einen Pro-API-Schlüssel.',
    quickStep2Html:
      'Lade <a class="text-link" href="{href}" download>telegraf/probeharbor.conf</a> herunter und setze <code>PROBEHARBOR_API_KEY</code>, <code>INFLUX_TOKEN</code>, <code>INFLUX_ORG</code>, <code>INFLUX_BUCKET</code>.',
    quickStep3Html:
      "<code>telegraf --config probeharbor.conf</code> – prüfe, dass <code>probeharbor_sensor_value</code>-Punkte im Bucket ankommen.",
    shapeTitle: "Aufbau der Metrik",
    shapeCopyHtml:
      "Ein einzelnes Gauge <code>probeharbor_sensor_value</code> mit den Labels <code>device</code>, <code>key</code>, <code>kind</code> (<code>temperature</code>, <code>humidity</code>, <code>flood</code>, …). Nur numerische Messwerte – boolesche Werte bleiben bei Freigabe-JSON / HACS / Matter.",
    shapeFoot:
      "Selbst gehostet: Ersetze den Host in der Telegraf-URL. Wer VictoriaMetrics nutzt, kann den Output gegen Prometheus Remote Write tauschen (auskommentiertes Beispiel in der Konfiguration).",
    grafanaTitle: "Grafana funktioniert weiterhin",
    grafanaCopyHtml:
      'Lieber Dashboards als eine Langzeit-TSDB? Importiere <a class="text-link" href="/grafana/probeharbor-dashboard.json" download>probeharbor-dashboard.json</a> in Grafana, mit einer Prometheus-Datenquelle, deren URL der Prometheus-Server ist, der die Metrik-URL abfragt, nicht die Metrik-URL selbst. Schritt für Schritt: <a class="text-link" href="/integrations/grafana">Grafana-Anleitung</a> (auf Englisch).',
    faqTitle: "Influx-FAQ",
    faqLede: "Telegraf-Abfrage, Pro-Schlüssel und VictoriaMetrics.",
  },

  nodeRed: {
    title: "Node-RED-MQTT-Bridge",
    kicker: "Node-RED",
    heading: "Mosquitto zu ProbeHarbor spiegeln",
    downloadFlow: "Flow-JSON herunterladen",
    createPushDevice: "Push-Gerät erstellen",
    startFreeDevices: "Kostenlos starten → Devices",
    mqttBridgeRecipe: "Rezept für die MQTT-Bridge",
    installTitle: "Installation",
    step1Html:
      'Erstelle unter <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> ein <strong>Push-Gerät</strong> und kopiere den Ingest-Schlüssel.',
    step2Html:
      'In Node-RED: <strong>Menu → Import</strong> → <a class="text-link" href="{href}" download>mqtt-to-probeharbor.json</a> hochladen (oder die URL einfügen).',
    step3Html:
      "Setze die Umgebungsvariable <code>PROBEHARBOR_INGEST_KEY</code> (oder bearbeite den Function-Node). Richte die MQTT-Nodes auf deinen Broker.",
    step4:
      "Deployen und HTTP 200 im Debug-Node prüfen. Die Messwerte erscheinen unter Devices / Overview.",
    installFoot:
      "Der Flow begrenzt auf etwa 1 POST pro Minute und enthält einen optionalen Tab fürs Garagentor. ProbeHarbor ist kein MQTT-Broker – behalte Mosquitto im LAN.",
    postsTitle: "Was gesendet wird",
    postsLedeHtml:
      "Umschlag für <code>POST /api/ingest/mqtt</code> mit dem Header <code>X-Ingest-Key</code>:",
    flowTitle: "Was der Flow macht",
    flowItemsHtml: [
      "<strong>Temperatur-Tab:</strong> ein MQTT-in-Node auf <code>home/garage/temp</code> → ein Delay-Node, der höchstens eine Nachricht pro 60 Sekunden durchlässt und den Rest <em>verwirft</em> (Messwerte stauen sich also nie und kommen nicht verspätet an) → ein Function-Node, der den Payload in den Bridge-Umschlag packt → ein HTTP-POST an <code>/api/ingest/mqtt</code> → ein Debug-Node mit der Antwort.",
      'Der Function-Node nimmt ein JSON-Objekt (zum Beispiel <code>{"temp1": 42.5}</code>) oder eine einzelne Zahl an, die er als <code>temp1</code> sendet. Alles andere wird mit einer Warnung in der Debug-Seitenleiste verworfen.',
      '<strong>Tür-Tab:</strong> ein MQTT-in-Node auf <code>home/garage/door</code> → eine Funktion, die <code>open</code>/<code>closed</code>, <code>on</code>/<code>off</code>, <code>true</code>/<code>false</code>, <code>1</code>/<code>0</code> oder <code>{"state": …}</code> in einen Boolean umsetzt → derselbe POST. Ohne Ratenlimit, weil Türen selten den Zustand wechseln.',
      "Beide MQTT-in-Nodes kommen ohne Broker: Öffne jeden und wähle vor dem Deploy deinen Mosquitto (oder das MQTT von Home Assistant).",
    ],
    adaptTitle: "Eigene Topics verwenden",
    adaptLedeHtml:
      "Ändere das Topic am MQTT-in-Node auf das, was dein Sensor veröffentlicht. Messwerte ohne Typ wie <code>temp1</code> werden als <strong>°F</strong> gelesen. Ein Sensor, der Celsius sendet, muss also vorher umgerechnet werden, sonst würde eine Garage mit 3 °C als 3 °F gespeichert und einen Frostalarm auslösen. Füge zwischen MQTT-in-Node und Delay-Node einen Function-Node ein:",
    adaptFootHtml:
      "Das <code>topic</code> im Umschlag dient nur zur Information: Alle Nachrichten mit demselben Ingest-Schlüssel landen auf demselben ProbeHarbor-Gerät, als getrennte Sensoren mit ihren Schlüsselnamen. Nutze ein Push-Gerät (und einen Schlüssel) pro Ort, damit Alarme den richtigen Bereich nennen.",
    troubleTitle: "Den Debug-Node lesen",
    troubleItemsHtml: [
      "<strong>200</strong>: gespeichert. Der Messwert erscheint innerhalb einer Minute unter Devices.",
      "<strong>400</strong>: Der Body war kein gültiges JSON, oder der Umschlag hatte weder <code>message</code> noch <code>payload</code>.",
      "<strong>401</strong>: Der Ingest-Schlüssel ist falsch. Prüfe <code>PROBEHARBOR_INGEST_KEY</code> oder lege unter Dashboard → Devices einen neuen Schlüssel an.",
      "<strong>429</strong>: zu viele Anfragen für diesen Schlüssel (Limit: 60 pro Minute). Lass den Delay-Node drin.",
      "Nichts in der Debug-Seitenleiste: Der MQTT-in-Node hat keinen Broker oder abonniert ein Topic, auf dem niemand sendet. Sein Statuspunkt sollte „connected“ zeigen.",
    ],
    limitsTitle: "Einschränkungen",
    limitsItemsHtml: [
      "<strong>ProbeHarbor ist kein MQTT-Broker</strong> und kann deine Topics nicht abonnieren. Node-RED muss auf einem Rechner in deinem Netz laufen, der eingeschaltet bleibt.",
      "<strong>Fallen Node-RED, der Broker oder dein Internet aus, kommen keine Messwerte mehr an.</strong> Der Ausfallalarm von ProbeHarbor meldet die Funkstille, sobald sie das eingestellte Fenster überschreitet (30 Minuten oder mehr), kennt aber die Temperatur während der Lücke nicht.",
      "<strong>Etwa ein Messwert pro Minute und Flow</strong>, so ist der Delay-Node ausgelegt. Genug für Frostalarme, nicht für schnell wechselnde Signale.",
      "Jedes Push-Gerät zählt zum Gerätelimit deines Tarifs.",
    ],
    relatedTitle: "Verwandte Themen",
    relatedItemsHtml: [
      '<a class="text-link" href="/integrations/home-assistant">Home Assistant (HACS)</a> – Entitäten per Freigabelink, ganz ohne Node-RED',
      '<a class="text-link" href="/integrations/matter">Matter / Apple Home</a> – Sensoren in der Home-App für denselben Haushalt',
      '<a class="text-link" href="/about/garage-door-cold-playbook">Playbook Tür + Kälte</a> – passend zum Tür-Tab',
    ],
    faqTitle: "Node-RED-FAQ",
    faqLede: "Import, Schlüssel und wie das mit Home Assistant zusammenhängt.",
  },

  smartThings: {
    title: "SmartThings über Matter",
    kicker: "SmartThings",
    heading: "Garagensensoren in SmartThings",
    matterGuide: "Anleitung zur Matter-Bridge",
    shareLink: "Freigabelink",
    startFree: "Kostenlos starten",
    vsGovee: "vs. Govee / ST-Sensoren",
    noC2cTitle: "Keine Cloud-to-Cloud-App (mit Absicht)",
    noC2cCopyHtml:
      "Ein Cloud-to-Cloud-Konnektor für Samsung SmartThings bedeutet Store-Prüfung, OAuth und einen zusätzlichen Umweg über eine zweite Cloud. ProbeHarbor hat bereits ein <strong>Matterbridge</strong>-Plugin, das Temperatur, Luftfeuchte, Leck, Tür, Strom und Bewegung aus dem Freigabelink in deinem LAN bereitstellt. SmartThings kann diese Matter-Bridge (wie Apple Home und Google Home) hinzufügen – ein Installationsweg für alle drei.",
    setupTitle: "Einrichtung",
    setupStep1Html:
      'Erstelle unter <a class="text-link" href="/dashboard/share/links">Dashboard → Share</a> einen Familien-Livelink.',
    setupStep2Html:
      'Installiere Matterbridge + <a class="text-link" href="{href}" target="_blank" rel="noreferrer">probeharbor-matter</a> auf einem Pi/NAS.',
    setupStep3:
      "In der SmartThings-App: ein Matter-Gerät hinzufügen bzw. den Matterbridge-QR-Code scannen (wie bei anderen Matter-Bridges).",
    setupStep4:
      "Lass Frost-SMS über den ProbeHarbor-Push-Ingest laufen – die Matter-Abfrage dient dem schnellen Überblick und lokalen Automationen.",
    aloneTitle: "Wann ProbeHarbor allein die bessere Wahl ist",
    aloneCopyHtml:
      'Fürs Schlafzimmer sind ST-/Govee-Sensoren aus dem Handel günstiger. Für freistehende Garagen und Werkstätten schlagen ESP-Ingest und Frost-/Leckalarme für den ganzen Haushalt die Bluetooth-Reichweite der Hersteller. Siehe <a class="text-link" href="/compare/govee">ProbeHarbor vs. Govee / SmartThings</a>.',
    faqTitle: "SmartThings-FAQ",
    faqLede: "Der Matter-Weg vs. eine eigene SmartThings-Cloud-App.",
  },
};

export default de;
