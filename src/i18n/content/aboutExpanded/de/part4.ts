import type { AboutExpandedOverlay } from "../index";

export default {
  "lcd-i2c-alternative": [
    {
      html: 'Der Parallelmodus belegt sechs GPIO-Leitungen plus die Ansteuerung der Hintergrundbeleuchtung: knapp bei einem Uno mit aufgestecktem W5100. I²C-Adapterplatinen (meist PCF8574) brauchen nur SDA/SCL und machen Pins für zusätzliche Fühler oder <a class="text-link" href="/about/backlight-pwm-options">PWM für die Hintergrundbeleuchtung</a> frei. Der Preis dafür sind eine weitere Bibliothek, Adress-Jumper und ein gemeinsames Bus-Timing mit künftigen I²C-Sensoren.',
    },
    {
      alt: "Vergleich der Pinanzahl am Arduino Uno: paralleles LCD und I²C-Adapterplatine",
      caption:
        "I²C-Adapter verringern den GPIO-Bedarf auf zwei Datenleitungen plus Versorgung: hilfreich, wenn die SPI-Pins reserviert sind.",
    },
    { text: "Pinbudget durchrechnen" },
    {
      html: 'Sieh dir die <a class="text-link" href="/about/spi-pins-ethernet-reserved">reservierten SPI-Pins</a> und die <a class="text-link" href="/about/liquid-crystal-gpio-map">parallele Belegung</a> an: Zwei DHT22-Leitungen plus sechs LCD-Leitungen lassen wenig Spielraum. I²C gewinnt je nach Verdrahtung vier bis sechs Pins zurück.',
    },
    { text: "Hinweise zur Umstellung" },
    {
      items: [
        "Installiere die Bibliothek **LiquidCrystal I²C** und stelle die Adresse des Adapters ein (oft 0x27).",
        "Verdrahte **SDA/SCL** neu: A4/A5 am klassischen Uno.",
        'Passe die Anzeigetexte im <a class="text-link" href="/about/lcd-local-display-format">LCD-Format</a> an: Die Zeichenbreite bleibt gleich.',
      ],
    },
    { text: "Wann du beim Parallelmodus bleibst" },
    {
      html: 'Wenn dein Shield-Aufbau bereits funktioniert und die Pins reichen, bleibt der Parallelmodus einfacher: <a class="text-link" href="/about/arduino-dht22-lcd">DHT22 und LCD im Überblick</a>. Zieh I²C in Betracht, wenn du einen dritten Fühler oder eine <a class="text-link" href="/about/backlight-pwm-options">PWM-Hintergrundbeleuchtung</a> bei voller Pinbelegung ergänzen willst.',
    },
  ],

  "weather-api-parallel-path": [
    {
      html: 'Garagenfühler sagen dir, was drinnen passiert ist. Ein paralleler Abruf über eine Wetter-API sagt dir, was die Atmosphäre geliefert hat: nützlich, um <a class="text-link" href="/about/infiltration-wind-drafts">windbedingt eindringende Luft</a> und erwartete Tiefstwerte einzuordnen und Tabellen in <a class="text-link" href="/about/charting-with-spreadsheets">Diagramme in Tabellenkalkulationen</a> zu verknüpfen. Dieser Weg darf das SSR der Fühlerwerte nicht blockieren, wenn der Wetteranbieter langsam ist.',
    },
    {
      alt: "Parallele Abrufpfeile vom Server zum Fühler-JSON und zur Wetter-API, die im SSR zusammenlaufen",
      caption:
        "Der Server ruft Fühler-Feeds und Wetter-API gleichzeitig ab, damit langsame Vorhersagen die Live-Temperaturen nicht aufhalten.",
    },
    { text: "Abrufstrategie" },
    {
      html: 'Nutze <code>Promise.allSettled</code> oder etwas Gleichwertiges: Schlägt der Fühlerabruf fehl, sollte die Seite trotzdem mit 200 und einer Fehlerkarte ausgeliefert werden; scheitert das Wetter, entfällt die Vorhersage in der Seitenleiste. Die Timeouts folgen den Mustern des <a class="text-link" href="/about/home-page-probe-fetch">Fühlerabrufs auf der Startseite</a>.',
    },
    { text: "Verwendung der Daten" },
    {
      items: [
        "**Nur zur Anzeige**: Außentemperatur und -feuchte als Kontext im Dashboard.",
        "**Anreicherung der CSV**: Verknüpfung über Stundenfenster bei der Auswertung des Exports.",
        "**Nicht zur Steuerung**: Löse Frostalarme nicht allein anhand der Vorhersage aus.",
      ],
    },
    { text: "Secrets und Caching" },
    {
      html: 'API-Schlüssel für das Wetter liegen in den <a class="text-link" href="/about/env-secrets-cloudflare">Cloudflare-Secrets</a>. Speichere die Antworten länger zwischen als die TTL der Fühler: Die Seite zum <a class="text-link" href="/about/caching-feed-responses">Caching der Feeds</a> stellt die unterschiedlichen Anforderungen an die Aktualität gegenüber.',
    },
  ],

  "group-membership-model": [
    {
      html: 'Nutzer gehören zu einer oder mehreren Gruppen, die in der Datenbank (Postgres) gespeichert sind: typischerweise registrierte Standardnutzer, zahlende Mitglieder mit CSV-Zugang und Admins, die Kontaktanfragen prüfen. Serverrouten prüfen die Gruppenzugehörigkeit, bevor sie den <a class="text-link" href="/about/stripe-csv-subscription">CSV-Export</a> oder Werkzeuge des <a class="text-link" href="/about/admin-dashboard-features">Admin-Dashboards</a> freischalten, statt E-Mail-Freigabelisten im Code zu verstreuen.',
    },
    {
      alt: "Nutzerkonto, verbunden mit Mitglieder- und Admin-Gruppenknoten samt Feature-Flags",
      caption:
        "Gruppenzeilen in der Datenbank bestimmen CSV-Export, Abrechnungsfunktionen und den Zugang zu Admin-Routen.",
    },
    { text: "Übliche Gruppen" },
    {
      items: [
        "**default**: Feeds und Verlauf für angemeldete Nutzer.",
        "**member**: aktives Stripe-Abo für den CSV-Export.",
        '**admin**: Nutzersuche und <a class="text-link" href="/about/contact-form-admin-review">Prüfung von Kontaktanfragen</a>.',
      ],
    },
    { text: "Wo geprüft wird" },
    {
      html: 'Prüfe die Gruppen in der Astro-Middleware und in den API-Handlern: <a class="text-link" href="/about/middleware-auth-patterns">Middleware-Muster</a>. Webhooks fügen nach erfolgreichem Checkout die Mitgliedergruppe hinzu; Kündigungen entfernen sie. Vertraue niemals Gruppenangaben vom Client.',
    },
    { text: "Grundlage Authentifizierung" },
    {
      html: 'Der Registrierungsablauf im <a class="text-link" href="/about/sign-in-flow">Anmeldeablauf</a> weist die Standardgruppe zu. Die Sitzung steckt in einem signierten HttpOnly-Cookie, das der Server bei jeder Anfrage prüft; Details im <a class="text-link" href="/about/cookie-session-lifecycle">Lebenszyklus der Sitzung</a>.',
    },
  ],

  "display-preferences-deep-dive": [
    {
      html: "Mit den Anzeigeeinstellungen für angemeldete Nutzer legst du fest, welche Bereiche auf der Startseite erscheinen, ob Messwerte in Celsius angezeigt werden und welche Stadt den Wetterkontext liefert. Sie werden im Konto gespeichert, sodass jeder Browser, den du nutzt, dieselben Standards sieht.",
    },
    { text: "Was du ändern kannst" },
    {
      items: [
        "**Fühlerbereiche anzeigen** auf der öffentlichen Startseite, wenn du angemeldet bist.",
        "**Wetter anzeigen** neben den Innenwerten als Kontext von draußen.",
        "**Celsius bevorzugen** für Diagramme und Karten.",
        "**Design** hell, dunkel oder wie im System.",
      ],
    },
    { text: "Wo du sie bearbeitest" },
    {
      html: 'Öffne <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a>. Änderungen gelten beim nächsten Laden der Startseite. Bezeichnungen der Fühlerschlüssel und Feed-URLs findest du dagegen unter Devices: siehe <a class="text-link" href="/about/configuring-temperature-feeds">Temperatur-Feeds einrichten</a>.',
    },
  ],

  "cold-snap-playbook": [
    {
      html: "Ein Frostalarm hilft nur, wenn jemand weiß, was als Nächstes zu tun ist. Dieses Playbook behandelt den Abend vor einem Kälteeinbruch, den Moment, in dem ein Alarm auslöst, und den Morgen danach. So wird ProbeHarbor zu einem Ablauf für die Reaktion, nicht nur zu einem Diagramm.",
    },
    { text: "Vor dem Kälteeinbruch" },
    {
      items: [
        'Prüfe, ob der <a class="text-link" href="/about/freeze-protection-thresholds">Frost-Schwellenwert</a> zu deiner kältesten Zone passt (oft ein paar Grad über dem echten Gefrierpunkt).',
        'Aktiviere E-Mail unter <a class="text-link" href="/dashboard/alerts?tab=settings#alert-section-essentials">Alerts → When to alert</a> (dazu Push und bei Pro SMS), siehe das <a class="text-link" href="/about/alert-channel-cookbook">Kochbuch für Alarmkanäle</a>.',
        "Schalte Eingaben aus Vorhersage und NWS-Frostwarnungen (USA) ein, damit du gewarnt wirst, bevor die Innenluft abkühlt.",
        "Sende einen <strong>Testalarm</strong> über Alerts oder Devices, solange du wach bist.",
      ],
    },
    { text: "Wenn ein Alarm auslöst" },
    {
      items: [
        "**Bestätige** ihn („I’m on it“): Wiederholte Alarme hören auf, bis der Raum wieder über deinen Schwellenwert steigt, und Eskalationen pausieren, wenn du Playbooks nutzt.",
        "Prüfe den kältesten Fühler und ob ein Tor offen stand.",
        "Kannst du nicht reagieren, eskaliere per SMS oder an Haushaltsmitglieder.",
        "Lass die Ausnahme von den Ruhezeiten für Frost- und Vorhersagealarme eingeschaltet, damit nächtliche Alarme trotzdem ankommen.",
      ],
    },
    { text: "Nach dem Kälteeinbruch" },
    {
      html: 'Sieh dir im Verlauf die nächtlichen Tiefstwerte an, passe den Schwellenwert an, wenn du zu spät oder zu oft gewarnt wurdest, und lies die <a class="text-link" href="/about/temperature-probe-case-study">Fallstudie zu den Fühlern</a> für Erkenntnisse zur Platzierung. Lade deine Familie mit der <a class="text-link" href="/about/household-sharing-walkthrough">Anleitung zum Teilen im Haushalt</a> ein, damit nicht eine einzige Person für die Reaktion zuständig ist. Behalte Schmelzwasser und Tropfrisiko mit dem <a class="text-link" href="/about/freeze-thaw-flood-playbook">Playbook Frost → Tauwetter und Wasserschäden</a> im Blick.',
    },
    { text: "Checkliste im Produkt" },
    {
      items: [
        "Dashboard → Alerts → When to alert (Frostgrenze in °F + E-Mail)",
        "Dashboard → Alerts → Send a test now",
        "Optional: Playbook-Schritte, wenn nach N Minuten keine Bestätigung kommt",
        "Optional: Einladungen in den Haushalt + kostenloser Live-Freigabelink für die Familie",
        'Optional: Aktiviere vor dem Schlafen oder Verreisen die Restzeit-Anzeige <a class="text-link" href="/about/time-to-freeze">Zeit bis zum Frost</a>',
      ],
    },
  ],

  "alert-channel-cookbook": [
    {
      html: "ProbeHarbor erreicht dich per E-Mail, Chat-Apps, SMS, Browser-Push und Webhooks. Die richtige Mischung hängt davon ab, wie laut ein Frostalarm um 2 Uhr nachts sein muss, nicht davon, jedes Häkchen zu setzen.",
    },
    { text: "Kanäle in Free und Pro" },
    {
      items: [
        "**Free:** E-Mail, Push im Browser und unter Android, Discord, Telegram, Slack, Teams, ntfy, Pushover.",
        "**Pro:** SMS, WhatsApp, ausgehende Webhooks, zeitgesteuerte Playbooks.",
      ],
    },
    { text: "Vorgehen bei der Einrichtung" },
    {
      items: [
        "Beginne mit <strong>Alerts → When to alert</strong>: Frostgrenze in °F + E-Mail, dann öffne die erweiterten Kanäle, wenn du Chat-Apps brauchst.",
        "Trage jedes Ziel ein (E-Mail, Telefonnummer, Webhook-URL, Chat-ID).",
        "Speichere die Alarmeinstellungen.",
        "Klicke auf <strong>Send test now</strong> und prüfe die Zustellung.",
        "Füge einen zweiten Kanal zur Eskalation hinzu, falls der erste ignoriert wird.",
      ],
    },
    { text: "Übersprungene Kanäle" },
    {
      html: 'Ein angehakter Kanal ohne Ziel wird übersprungen, wenn Alarme auslösen. Beim Speichern erscheint eine Warnung, wenn Ziele unvollständig sind: Korrigiere sie, bevor du dich nachts darauf verlässt. Für Automatisierungen mit Zapier oder Make siehe <a class="text-link" href="/about/zapier-make-recipes">Rezepte für Zapier und Make</a>.',
    },
    { text: "Empfohlene Grundausstattung" },
    {
      items: [
        "**E-Mail** für eine nachvollziehbare Spur.",
        "**Discord oder Slack**, damit der ganze Haushalt es sieht.",
        "**SMS (Pro)**, wenn es dich wirklich wecken soll.",
        '**Push** nach der Installation der <a class="text-link" href="/about/install-pwa">PWA</a>.',
      ],
    },
  ],

  "household-sharing-walkthrough": [
    {
      html: "Frostgefahr betrifft den ganzen Haushalt. Mit ProbeHarbor lädst du Personen per E-Mail ein, sodass alle dieselben Fühler und Alarme sehen, ohne ein gemeinsames Passwort zu teilen. Free enthält außerdem einen Live-Freigabelink für die Familie, für alle, die kein Konto möchten.",
    },
    { text: "Ablauf der Einladung" },
    {
      items: [
        "Öffne Dashboard → Household.",
        "Gib die E-Mail-Adresse der eingeladenen Person ein und sende die Einladung.",
        "Die Person erstellt mit dieser E-Mail-Adresse ein Konto oder meldet sich an und nimmt die Einladung an.",
        "Prüfe, ob sie unter Members mit der vorgesehenen Rolle erscheint.",
      ],
    },
    { text: "Live-Freigabelink für die Familie" },
    {
      items: [
        'Öffne <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.',
        "Erstelle einen <strong>family live</strong>-Link (in Free enthalten).",
        "Sende die URL an alle, die die Live-Temperaturen ohne Anmeldung verfolgen sollen.",
        "Pro schaltet umfassendere Freigaben (Verlauf/Kennzahlen) und Ablaufdaten für Gäste frei.",
      ],
    },
    { text: "Rollen" },
    {
      items: [
        "**Owner / Editor:** Geräte, Alarme und Freigaben ändern.",
        "**Nur ansehen:** Live-Daten und Verlauf verfolgen, ohne Einstellungen zu ändern.",
      ],
    },
    { text: "Tipps" },
    {
      html: 'Lege die Alarmziele auf Kanäle, die der Haushalt tatsächlich im Blick hat. Kombiniere das Teilen mit dem <a class="text-link" href="/about/cold-snap-playbook">Playbook für Kälteeinbrüche</a>, damit die erste Person, die wach ist, weiß, was zu tun ist. Gruppen und Tarifbeschränkungen werden unter <a class="text-link" href="/about/group-membership-model">Modell der Gruppenmitgliedschaft</a> erklärt.',
    },
    { text: "Mehrere Objekte" },
    {
      html: 'Mit Pro-Portfolios kannst du mehr als ein Objekt überwachen. Beginne mit einem einzelnen Haushalt, überzeuge dich davon, dass die Alarme funktionieren, und erweitere dann: Die Grenzen für Portfolios findest du unter <a class="text-link" href="/pricing">Preise</a>.',
    },
  ],

  "esphome-shelly-recipes": [
    {
      html: "In vielen Garagen laufen bereits <strong>ESPHome</strong>- oder <strong>Shelly</strong>-Module für Licht, Tore und Klima. Du brauchst keinen eigenen Arduino-Sketch, um ProbeHarbor mit Daten zu versorgen. Sende per POST dasselbe typisierte <code>sensors[]</code>-JSON, das die Ingest-API von jedem HTTPS-Client in deinem LAN annimmt.",
    },
    { text: "Bevor du YAML schreibst" },
    {
      items: [
        'Lege unter <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> ein <strong>Push-Gerät</strong> an (ein Klick) und kopiere die Ingest-URL.',
        "Sende einen Test-POST (curl oder Firmware): Die Schlüssel werden automatisch übernommen; umbenennen kannst du sie später.",
        'Behalte Mosquitto lokal, wenn du möchtest: siehe <a class="text-link" href="/about/adding-devices">MQTT-Bridge</a> oder die <a class="text-link" href="/integrations/home-assistant">HACS-Integration</a> für den Parallelbetrieb.',
      ],
    },
    { text: "Muster für ESPHome" },
    {
      html: "Aktiviere die Komponente <code>http_request</code>, frage deinen DHT- oder BME-Fühler in einem Intervall ab und sende per POST einen JSON-Body mit den Arten <code>temperature</code> und <code>humidity</code>. Speichere die Ingest-URL in <code>secrets.yaml</code> und committe niemals den Geräteschlüssel.",
    },
    {},
    {
      html: 'Vollständiges YAML mit Lambda-Body: <a class="text-link" href="https://probeharbor.dev/developers/integrations/esphome-shelly">Entwicklerdokumentation</a> · Referenz der Nutzdaten unter <a class="text-link" href="/about/ingest-and-webhooks">Ingest und Webhooks</a>.',
    },
    { text: "Shelly-Türkontakt" },
    {
      html: 'Lass beim Shelly Plus / Gen2 einen HTTP-POST auslösen, wenn der Eingang für das Garagentor umschaltet. Verwende <code>kind: door</code> mit <code>bool: true</code> für offen und <code>false</code> für geschlossen. Ordne den Schlüssel (zum Beispiel <code>garage_door</code>) unter Devices zu. Du überlegst, einen Shelly H&amp;T als Frostfühler zu nutzen? Siehe <a class="text-link" href="/compare/shelly">ProbeHarbor vs. Shelly H&amp;T</a>.',
    },
    {},
    { text: "Was du mit Tor- und Temperaturdaten anfängst" },
    {
      html: 'Kombiniere einen Torsensor mit Frost-Schwellenwerten unter Dashboard → Alerts → <strong>Rules</strong>. Schritt für Schritt: <a class="text-link" href="/about/garage-door-cold-playbook">Playbook Garagentor + Kälte</a>. Kombiniere es mit dem <a class="text-link" href="/about/cold-snap-playbook">Playbook für Kälteeinbrüche</a> für die Reaktionsschritte im Haushalt.',
    },
  ],

  "garage-door-cold-playbook": [
    {
      html: "Ein offenes Garagentor in einer kalten Nacht kann die Innenwerte der Fühler schnell absacken lassen, manchmal bevor dich dein normaler Frost-Schwellenwert allein anhand der Temperatur gewarnt hätte. Dieses Playbook verbindet einen <strong>Torkontakt</strong> mit einer <strong>kombinierten Alarmregel</strong>, damit der Haushalt ein klares Signal bekommt, das Tor zu schließen.",
    },
    { text: "Hardware-Optionen" },
    {
      items: [
        '**Shelly-Toreingang**: HTTP-POST beim Öffnen/Schließen (siehe <a class="text-link" href="/about/esphome-shelly-recipes">Rezepte für ESPHome & Shelly</a>).',
        "**Binärsensor in ESPHome**: Nimm <code>door</code> in denselben Ingest-POST auf wie deinen Temperaturfühler.",
        '**Home Assistant**: Spiegle einen vorhandenen <code>binary_sensor</code> über die <a class="text-link" href="/integrations/home-assistant">HACS-Integration</a> oder die MQTT-Bridge.',
      ],
    },
    { text: "Sensoren unter Devices zuordnen" },
    {
      items: [
        "Prüfe, ob mindestens ein **Temperaturfühler** auf Home Werte meldet.",
        "Prüfe, ob der **Tor**-Schlüssel Open/Closed anzeigt (Art bool).",
        "Benenne die Fühler eindeutig (zum Beispiel „Garagentor“, „Kriechkeller“): Regeln können nach Teilen der Bezeichnung filtern.",
      ],
    },
    { text: "Eine kombinierte Regel anlegen" },
    {
      html: 'Öffne <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts</a>, klappe <strong>Rules</strong> auf und füge eine Regel hinzu, bei der <strong>alle</strong> diese Bedingungen erfüllt sein müssen:',
    },
    {
      items: [
        "**Tor offen**: löst aus, solange der Kontakt offen meldet.",
        "**Temperatur unter Schwellenwert**: nutzt deinen Frost-Schwellenwert (oder einen eigenen °F-Wert pro Bedingung).",
        "Optional: **Tor länger offen als (Minuten)** statt sofort bei offenem Tor: verringert Fehlalarme durch kurze Gänge zum Auto.",
      ],
    },
    {
      html: "Beispielname: <em>Garagentor bei Kälte offen</em>. Speichere die Alarmeinstellungen und sende dann auf derselben Seite einen <strong>Testalarm</strong>.",
    },
    { text: "Wenn der Alarm auslöst" },
    {
      items: [
        "Bestätige den Alarm, damit Eskalationen pausieren, wenn du Playbooks nutzt.",
        "Schließe das Tor: Die Werte erholen sich oft innerhalb von Minuten.",
        'Fällt die Temperatur weiter, folge dem <a class="text-link" href="/about/cold-snap-playbook">Playbook für Kälteeinbrüche</a> (Heizlüfter, Wasserhahn tropfen lassen, SMS an den Haushalt).',
      ],
    },
    { text: "Tipps zur Feinabstimmung" },
    {
      items: [
        "Nutze die **Dauer der Toröffnung** (15–30 Min.), wenn kurze Öffnungen keine Benachrichtigung auslösen sollen.",
        "Ergänze Auslöser für **schnellen Temperaturabfall** oder Vorhersagen, um regionale Kälteeinbrüche zu erfassen, ohne dich allein auf das Tor zu verlassen.",
        'Aktiviere Push oder bei Pro SMS, wenn E-Mail nachts nicht laut genug ist: siehe <a class="text-link" href="/about/alert-channel-cookbook">Kochbuch für Alarmkanäle</a>.',
      ],
    },
  ],

  "freeze-thaw-flood-playbook": [
    {
      html: 'Kälteeinbrüche sprengen Armaturen, und Tauwetter bringt Schmelzwasser. Frostalarme schützen die Rohre; <strong>Nässekontakte</strong> erfassen das Wasser, das danach kommt. Dieses Playbook ergänzt das <a class="text-link" href="/about/cold-snap-playbook">Playbook für Kälteeinbrüche</a>: wo du die Sensorpads platzierst, wie sich der automatische Wasseralarm von Rules unterscheidet und warum dich der Urlaubsmodus bei Wasser trotzdem weckt.',
    },
    { text: "Wo Wasserschäden nach dem Tauwetter auftreten" },
    {
      items: [
        "**Auffangwanne des Warmwasserspeichers / Garagenheizung**: langsames Tropfen nach starkem Frost oder dem Ansprechen eines Überdruckventils.",
        "**Waschküche und Ausgussbecken**: Zuleitungen und Rückstau im Abfluss, wenn das Eis schmilzt.",
        "**Pumpenschächte und tiefe Stellen im Kriechkeller**: Schmelz- und Grundwasser nach dem Tauwetter draußen.",
        "**Hohlräume in Außenwänden**: Eisstau und auftauende Rohre, die die Dämmung durchnässen, bevor du oben etwas siehst.",
      ],
    },
    { text: "Nässekontakte platzieren" },
    {
      items: [
        'Verwende ein Wasserpad oder einen Fühler, der einen bool-Wert <code>flood</code> (oder mit „leak“ im Namen) per POST senden kann: siehe die Zubehörseite zum <a class="text-link" href="/leak-puck">Leckkontakt-Puck</a> für das Stücklistenmuster.',
        "Setze das Pad dorthin, wo sich Wasser zuerst sammelt (Wanne, tiefster Punkt des Bodens), nicht auf ein trockenes Regal.",
        "Sende die Daten per Push-Ingest vom selben ESP-Gerät wie deinen Frostfühler, wenn das WLAN reicht, oder von einem zweiten Push-Gerät.",
        "Prüfe, ob der Schlüssel auf Home <strong>Dry</strong> anzeigt, bevor du dich nachts darauf verlässt.",
      ],
    },
    { text: "Automatischer Wasseralarm und Rules" },
    {
      items: [
        "**Automatischer Wasseralarm**: Sobald Alarme aktiviert sind, melden sich nasse Flood- oder Leak-Kontakte von selbst. Für „Sensor nass“ brauchst du keine eigene Regel.",
        "**Rules → flood**: nur nötig, wenn du Kombinationen willst (nass UND Tor offen, nass UND kalt, Filter nach Dauer).",
        "**Tür / Bewegung / Strom**: Diese Arten brauchen weiterhin Rules; sie lösen nie automatisch aus wie Wasser.",
      ],
    },
    { text: "Urlaubsmodus und Schlummern melden Wasser trotzdem" },
    {
      html: "Kurzes Schlummern pausiert Frostalarme nach Schwellenwert, während du in einer kalten Garage arbeitest. Der Urlaubsmodus schaltet nur Routinealarme stumm (Änderungsrate, Regeln, Batterie, Zusammenfassungen): <strong>Frost-, Vorhersage-/NWS- und Wasseralarme werden weiterhin zugestellt</strong>, damit ein leeres Haus weder Frost noch ein nasses Pad verpasst.",
    },
    { text: "Wenn ein Pad nass wird" },
    {
      items: [
        "Bestätige den Alarm, damit Playbook-Eskalationen pausieren, falls du sie nutzt.",
        "Schließe das nächstgelegene Absperrventil; prüfe das T&amp;P-Ventil des Warmwasserspeichers und jeden Tropfweg durch Eisstau.",
        'Fotografiere die nasse Stelle und exportiere bei Bedarf ein Nachweispaket aus dem Verlauf als Nachweis für die Versicherung: <a class="text-link" href="/claims-pack">Nachweispaket</a>.',
        "Setze das Pad erst neu ein oder trockne es, wenn das Leck gestoppt ist, damit du den Sensor nicht zurücksetzt, während noch Wasser fließt.",
      ],
    },
    { text: "Checkliste im Produkt" },
    {
      items: [
        "Dashboard → Alerts aktiviert (Frost + automatischer Wasseralarm)",
        "Mindestens ein Flood- oder Leak-Schlüssel meldet auf Home Dry",
        "Testalarm über Alerts, solange die Pads trocken sind",
        "Optional: SMS/Push an den Haushalt für nächtliche Nässeereignisse",
        'Optional: <a class="text-link" href="/about/time-to-freeze">Zeit bis zum Frost</a>, damit Frost-Restzeit und Wasseralarm dieselben Kanäle nutzen',
      ],
    },
  ],

  "time-to-freeze": [
    {
      html: "Ein Schwellenwertalarm löst aus, wenn ein Fühler deine Frostgrenze in °F bereits unterschritten hat. Die <strong>Uhr „Zeit bis zum Frost“</strong> schätzt die verbleibenden Stunden, bis dieser Raum den Schwellenwert erreicht, und berücksichtigt dabei, wie stark diese unbeheizte Zone der Außenluft hinterherhinkt. Nutze sie, wenn dein Set bereits läuft, nicht als Verdrahtungsanleitung.",
    },
    { text: "Vier Ebenen des Kälterisikos" },
    {
      items: [
        "**Schwellenwert**: Fühlerwert in °F auf oder unter deiner Frosteinstellung (in jedem Tarif).",
        "**Uhr „Zeit bis zum Frost“**: verbleibende Stunden bis zum Schwellenwert, basierend auf der Verzögerung dieses Raums gegenüber draußen (in jedem Tarif).",
        "**Außenvorhersage für Member**: vorausschauende Frostwarnungen aus den Daten der Außenvorhersage.",
        "**NWS mit Pro**: offizielle Frost- und Kältewarnungen des National Weather Service für deine Region (nur USA).",
      ],
    },
    { text: "Worauf das Verzögerungsmodell beruht" },
    {
      html: 'Die Uhr vergleicht den Verlauf des Innenfühlers mit dem Außenkontext und schätzt, wie schnell diese Garage, dieser Kriechkeller oder diese Werkstatt bis zu deinem Schwellenwert abkühlt. Kurze Toröffnungen und Sensorausreißer können die Schätzung verschieben; betrachte sie als Puffer, nicht als Stoppuhr. Ergänze die Erkenntnisse zur Platzierung mit den <a class="text-link" href="/about/freeze-protection-thresholds">Frost-Schwellenwerten</a> und dem <a class="text-link" href="/about/cold-snap-playbook">Playbook für Kälteeinbrüche</a>.',
    },
    { text: "So aktivierst du sie unter Alerts" },
    {
      items: [
        'Öffne <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts → When to alert</a>.',
        "Bestätige einen Frost-Schwellenwert (°F) und mindestens einen Zustellkanal (E-Mail in Free).",
        "Lass die Alarme aktiviert, damit Warnungen zur Zeit bis zum Frost auslösen können, bevor der Fühler die Frostgrenze erreicht.",
        "Sende einen <strong>Testalarm</strong>, solange du wach bist, damit der Haushalt den Kanälen vertraut.",
      ],
    },
    { text: "Wann du anhand der Restzeit handeln solltest" },
    {
      items: [
        "**Unter ~4 Stunden**: Behandle es wie unmittelbar drohenden Frost: Wasserhähne tropfen lassen, Tore schließen, per SMS oder an den Haushalt eskalieren.",
        "**Unter ~12 Stunden**: Vorbereitung vor dem Schlafen oder Verreisen: Kanäle prüfen, die kälteste Zone kontrollieren.",
        "**Längere Restzeit**: nützliches Planungssignal; prüfe trotzdem, ob die Schwellenwerte zum kältesten rohrnahen Fühler passen.",
      ],
    },
    { text: "Verwandte Themen" },
    {
      html: 'Behalte nach dem Tauwetter die Nässekontakte mit dem <a class="text-link" href="/about/freeze-thaw-flood-playbook">Playbook Frost → Tauwetter und Wasserschäden</a> im Blick. Den Tarifvergleich der Ebenen Vorhersage und NWS findest du unter <a class="text-link" href="/pricing">Preise</a>.',
    },
  ],

  "home-assistant-notify-recipes": [
    {
      html: "ProbeHarbor kann über Home Assistant das ganze Haus wecken: mit Push aufs Handy, Sprachausgabe über einen Lautsprecher oder einem blinkenden Licht, während E-Mail und SMS als unabhängige Reserve bleiben. Nutze diese Rezepte, wenn HA bei dir bereits im LAN läuft.",
    },
    { text: "Option A: HACS-Integration (Freigabelink)" },
    {
      items: [
        'Erstelle unter <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a> einen <strong>family live</strong>- oder Pro-Freigabelink.',
        'Installiere die <a class="text-link" href="/integrations/home-assistant">HACS-Integration von ProbeHarbor</a> und richte sie auf diese URL aus.',
        "Baue eine Automation für <code>sensor.*_temperature</code> unter deinem Frost-Schwellenwert, die <code>notify.mobile_app_…</code> oder <code>tts.speak</code> aufruft.",
      ],
    },
    { text: "Option B: ausgehender Alarm-Webhook (Pro)" },
    {
      items: [
        "Aktiviere den ausgehenden Webhook unter Dashboard → Alerts (Pro).",
        "Lege in HA eine Automation mit dem Auslöser <code>webhook</code> an (oder nutze den REST-Notify-Weg der HA-Companion-App).",
        "Ordne die JSON-Felder von ProbeHarbor (<code>title</code>, <code>body</code>, <code>kind</code>) <code>notify</code> oder <code>tts.cloud_say</code> zu.",
      ],
    },
    {},
    { text: "Option C: eingehendes Schlummern aus HA" },
    {
      html: 'Wenn du in einer kalten Garage arbeitest, rufe aus einem HA-Skript den eingehenden Webhook von ProbeHarbor auf (<code>action=snooze</code> oder <code>vacation</code>), damit Schwellenwertalarme während der Arbeit pausieren (Schlummern) oder Routinealarme während einer Reise ruhen (Urlaub), ohne das Dashboard zu öffnen. Anleitung: <a class="text-link" href="/about/ingest-and-webhooks">Ingest und Webhooks</a>.',
    },
    { text: "Einen unabhängigen Kanal behalten" },
    {
      html: "Lokale Benachrichtigungen fallen aus, wenn das LAN oder der HA-Host ausfällt. Lass E-Mail und Push von ProbeHarbor (und bei Pro SMS) aktiviert, damit dich eine Frostgefahr auch auf einem Handy erreicht, das nicht im selben WLAN ist.",
    },
  ],

  "personal-weather-stations": [
    {
      html: 'Stadt-IDs von OpenWeather reichen für eine grobe regionale Vorhersage. Wenn du bereits eine <strong>Ambient Weather</strong>- oder <strong>WeatherFlow Tempest</strong>-Station im Garten betreibst, kann ProbeHarbor Außentemperatur und -feuchte von <em>deinem</em> Grundstück lesen und diese Koordinaten für NWS- und Vorhersage-Frostalarme nutzen. Reicht eine Tempest allein, um vor eingefrorenen Leitungen zu warnen? Siehe <a class="text-link" href="/compare/tempest">ProbeHarbor vs. Tempest</a>.',
    },
    { text: "Dashboard → Settings" },
    {
      items: [
        'Öffne <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a> → Live display.',
        "Wähle unter <strong>Outdoor weather source</strong> Ambient oder WeatherFlow.",
        "Gib die Zugangsdaten deiner Station ein (siehe unten) und speichere.",
        "Prüfe, ob die Live-Wetterkarte den Namen deiner Station anzeigt.",
      ],
    },
    { text: "Ambient Weather" },
    {
      items: [
        "**MAC-Adresse**: wird im Ambient-Dashboard für deine Station angezeigt.",
        "**API-Schlüssel**: unter ambientweather.net → Account → API keys (dein persönlicher Schlüssel).",
        "Für Betreiber der Website: <code>AMBIENT_APPLICATION_KEY</code> in den Worker-Secrets setzen (Application Key für Entwickler).",
      ],
    },
    { text: "WeatherFlow Tempest" },
    {
      items: [
        "**Stations-ID**: tempestwx.com → Stationseinstellungen.",
        "**Persönliches Zugriffstoken**: Settings → Data Authorizations → Create token.",
        "Die Messwerte nutzen Außenlufttemperatur und Luftfeuchte deiner Tempest.",
      ],
    },
    { text: "Was sich automatisch aktualisiert" },
    {
      html: "Die Außenkarte auf Home, die Differenz zwischen innen und außen im Verlauf, Vorhersage-Frostalarme, NWS-Frostwarnungen (USA) und der Kontext der Checkliste für Kälteeinbrüche nutzen alle die eingestellte Quelle. OpenWeather bleibt die Rückfalloption, wenn der Abruf der eigenen Station fehlschlägt.",
    },
    { text: "Stationsdaten zusätzlich per Ingest spiegeln" },
    {
      html: 'Du möchtest lieber jeden Sensor in den Verlauf von ProbeHarbor schicken? Nutze die <a class="text-link" href="/about/esphome-shelly-recipes">Rezepte für ESPHome/Shelly</a>, den <a class="text-link" href="/nodered/mqtt-to-probeharbor.json">Node-RED-MQTT-Flow</a> oder Home Assistant HACS: getrennt von der Außenwetterkarte.',
    },
  ],
} satisfies AboutExpandedOverlay;
