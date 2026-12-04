import type { CompareGuideOverlay } from "../index";

export default {
  "diy-mqtt": {
    title: "ProbeHarbor vs. Eigenbau-MQTT",
    seoTitle: "MQTT-Frostalarme: Node-RED selbst hosten oder gehostet",
    headline: "DIY-MQTT-Frostalarme: selbst gehostetes Node-RED vs eine gehostete Alarmschicht",
    description:
      "Mosquitto und Node-RED für Frostalarme? Was ein verlässliches selbst gehostetes System braucht (Auth, TLS, SMS) und wie du MQTT an einen Dienst weiterleitest.",
    competitor: "Eigenbau-MQTT / Node-RED",
    summary:
      "Ein Mosquitto-Broker und Node-RED können einen Frostalarm für die Garage auslösen, und wenn du beides schon sicher betreibst, reicht das vielleicht. Die Arbeit steckt in den Rändern: Authentifizierung und TLS ab Mosquitto 2.0, ein E-Mail- oder Twilio-Node und ein Rechner, der durchläuft. ProbeHarbor kann die letzte Meile übernehmen: MQTT bleibt in deinem LAN, die Messwerte gehen per HTTPS weiter.",
    lede: "Ein DIY-MQTT-System funktioniert: Ein ESP publiziert an Mosquitto, Node-RED vergleicht den Messwert mit einer Schwelle, und ein E-Mail- oder SMS-Node schickt den Alarm. Schwierig ist, es verlässlich zu machen. Seit Mosquitto 2.0 musst du die Authentifizierung einrichten, bevor sich Clients verbinden können, und Mosquitto warnt, dass Passwörter ohne TLS im Klartext übertragen werden. Der Node-RED-Editor ist standardmäßig ungeschützt. E-Mail braucht das Zusatzmodul node-red-node-email, SMS ein Twilio-Konto (etwa 0,0083 $ pro US-Nachricht plus 1,15 $ im Monat für eine Nummer, ohne Netzbetreibergebühren), und der Rechner, auf dem alles läuft, muss an bleiben. ProbeHarbor kann die externe Alarmschicht sein: MQTT bleibt lokal, Messwerte gehen an /api/ingest/mqtt, und ProbeHarbor schickt E-Mail-, Chat- und SMS-Alarme sowie einen Ausfallalarm, wenn dein Rechner verstummt.",
    whenProbeHarbor: [
      "Du willst Frost- und Leckalarme per SMS, E-Mail oder Push, ohne Twilio selbst anzubinden",
      "Andere im Haushalt brauchen Zugriff ohne VPN zu deinem Raspberry Pi",
      "Du nutzt weiter ESP/Arduino: Versand per HTTPS oder MQTT→HTTP-Bridge",
    ],
    whenOther: [
      "Du betreibst Mosquitto schon mit Authentifizierung und TLS und Node-RED mit adminAuth und pflegst das gern",
      "Jede Automation muss in deinem LAN bleiben, ohne Cloud-Abhängigkeit",
      "Du brauchst nur E-Mail oder ein paar SMS im Monat über dein eigenes Twilio-Konto",
      "Du brauchst industrielle Protokolle, die ProbeHarbor nicht spricht",
    ],
    diySteps: [
      "Behalte Broker und Flows. Leg ein kostenloses ProbeHarbor-Konto und unter Dashboard → Devices ein Push-Gerät an und kopiere den Geräteschlüssel.",
      'Importiere den fertigen <a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>Node-RED-Flow</a> oder folge dem <a class="text-link" href="/about/mqtt-bridge">MQTT-Bridge-Rezept</a>. Er abonniert ein Topic, sendet höchstens einen Messwert pro Minute und postet ihn mit deinem Geräteschlüssel an <code>/api/ingest/mqtt</code>.',
      'Wenn deine Sensoren Celsius oder eigene Feldnamen publizieren, rechne sie vorher in einem Function-Node um; die <a class="text-link" href="/integrations/node-red#your-topics">Node-RED-Anleitung</a> zeigt wie.',
      "Setze unter Dashboard → Alerts die Frostschwelle und schalte den Ausfallalarm ein. Hört der Pi, der Broker oder Node-RED auf weiterzuleiten, bemerkt ProbeHarbor die Funkstille und meldet sich, was ein System nicht selbst kann, wenn es selbst ausgefallen ist.",
      "Behalte lokale Automationen in Node-RED oder Home Assistant; ProbeHarbor braucht nur die Messwerte, die du weiterleitest.",
    ],
    limitations: [
      "Alarme hängen von deiner Internetverbindung und vom ProbeHarbor-Dienst ab; ein komplett lokales System läuft auch ohne Internet weiter.",
      "Messwerte verlassen dein Netz. Wenn sie das nie dürfen, bleib selbst gehostet.",
      "Der MQTT-Endpunkt liest nur den Inhalt und ignoriert das Topic: Der Geräteschlüssel entscheidet, zu welchem Gerät ein Messwert gehört.",
      "SMS- und Webhook-Alarme brauchen Pro (10 $ im Monat), statt Twilio pro Nachricht zu bezahlen.",
    ],
    rows: [
      {
        capability: "Pflege von Broker / Server",
        probeharbor: "Gehostet (kein Mosquitto zu patchen)",
        other: "Du kümmerst dich um Auth, TLS und Updates",
      },
      {
        capability: "Frost- und Leckalarme",
        probeharbor: "Eingebaute Kanäle + Stunden-bis-Frost-Uhr",
        other: "Node-RED-Flow + E-Mail-Node oder Twilio",
      },
      {
        capability: "SMS-Kosten",
        probeharbor: "In Pro enthalten (10 $/Monat)",
        other:
          "Twilio: ~0,0083 $ pro US-SMS + 1,15 $/Monat für die Nummer, plus Netzbetreibergebühren",
      },
      {
        capability: "Alarm, wenn dein eigenes System ausfällt",
        probeharbor: "Ja, Ausfallalarm aus der Cloud",
        other: "Braucht eine separate externe Überwachung",
      },
      {
        capability: "ESP-Ingest",
        probeharbor: "HTTPS-Geräteschlüssel oder MQTT-Bridge",
        other: "MQTT-Topic-Design",
      },
      {
        capability: "Verlauf & CSV",
        probeharbor: "In bezahlten Tarifen",
        other: "Influx/Postgres, die du selbst betreibst",
      },
      {
        capability: "Mit der Familie teilen",
        probeharbor: "Haushaltseinladungen",
        other: "VPN oder Reverse Proxy",
      },
    ],
    faqs: [
      {
        question: "Kann ich MQTT behalten und trotzdem ProbeHarbor nutzen?",
        answer:
          "Ja. Lass Mosquitto oder Home Assistant für lokale Automatisierungen im Heimnetz und leite ausgewählte Topics per HTTPS weiter. ProbeHarbor ist die externe Ebene für Frost-/Leckalarme und Verlauf.",
      },
      {
        question: "Muss ich Twilio selbst betreiben?",
        answer:
          "Nein. Push- und Chat-Kanäle sind in jedem Plan gehostet, SMS in Pro. Bei Eigenbau-MQTT musst du Twilio oder E-Mail meist selbst anbinden und diesen Stack online halten.",
      },
      {
        question: "Wo finde ich die Anleitung zur MQTT-Bridge?",
        answer:
          "Unter probeharbor.dev/about/mqtt-bridge, die HACS-Integration unter probeharbor.dev/integrations/home-assistant.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "Mosquitto: Authentifizierungsmethoden",
        },
        {
          label: "Mosquitto: mosquitto.conf (Passwörter brauchen TLS)",
        },
        {
          label: "Mosquitto: TLS-Zertifikate",
        },
        {
          label: "Node-RED: den Editor absichern",
        },
        {
          label: "node-red-node-email",
        },
        {
          label: "Twilio: SMS-Preise USA",
        },
      ],
    },
  },
  govee: {
    title: "ProbeHarbor vs. Govee",
    seoTitle: "DIY-Alternative zu Govee für Frostalarme in der Garage",
    headline: "Eine DIY-Alternative zu Govee für Frostalarme in der Garage",
    description:
      "Govee-Sensoren sind günstig, mit App-Alarmen und ohne Abo. Ein ESP32-Rohrfühler für 25 $ ergänzt E-Mail, SMS und Ausfallalarm. Kosten, Schritte, Grenzen.",
    summary:
      "Govee-Sensoren sind die günstige, einfache Wahl, wenn eine App-Benachrichtigung reicht: Der Bluetooth-H5075 kostet 27,99 $, ohne Abo. Ein DIY-Fühler mit ESP32 lohnt sich, wenn du Alarme außerhalb der App, eine Meldung bei verstummtem Sensor oder einen Leckkontakt im selben Konto brauchst.",
    lede: "Govee baut preiswerte Thermo-Hygrometer. Der reine Bluetooth-H5075 kostet 27,99 $, und WLAN-Modelle wie der H5179 oder der R1 mit seinem Gateway melden auch, wenn du unterwegs bist, alle ohne Abo und bei manchen Modellen mit bis zu zwei Jahren exportierbarer Daten. Alarme sind App-Benachrichtigungen, wenn ein Messwert deinen Bereich verlässt; auf den geprüften Govee-Seiten stehen weder E-Mail noch SMS. Der DIY-Weg ist ein ESP32 mit wasserdichtem Fühler, etwa 25 $ an Teilen, der an ProbeHarbor meldet; das schickt Alarme per E-Mail, Chat-App und SMS (Pro) und meldet sich, wenn der Fühler verstummt.",
    whenProbeHarbor: [
      "Du brauchst Alarme außerhalb der App: E-Mail, Chat-Apps, SMS oder Webhooks",
      "Du willst eine Meldung, wenn der Sensor verstummt, nicht nur bei Werten außerhalb des Bereichs",
      "Du willst Leckkontakte und Frostalarme in einem Konto, geteilt mit deinem Haushalt",
      "Du willst ESP-, Pico- oder Arduino-Fühler unter deiner Kontrolle oder mehrere Fühler an einem Board",
    ],
    whenOther: [
      "Eine App-Benachrichtigung reicht dir, und du willst den günstigsten fertigen Sensor: Der H5075 kostet 27,99 $",
      "Du nutzt Home Assistant mit Bluetooth-Abdeckung: Die offizielle Govee-Bluetooth-Integration liest viele Govee-Sensoren lokal",
      "Du willst bis zu zwei Jahre exportierbaren Verlauf ohne Abo (R1, H5179)",
      "Du willst nichts bauen oder flashen",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile.',
      'Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta). Er überträgt WLAN und Geräteschlüssel per USB und bestätigt den ersten Messwert.',
      "Befestige den Fühler am kältesten Rohr in der Garage und versorge das Board an einem trockenen Ort über ein USB-Netzteil.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein, damit auch ein ausgefallenes Board oder WLAN gemeldet wird.",
      'Hast du schon Govee-Sensoren in Home Assistant? Schick ihre Messwerte mit <code>thermaltrace.push</code> an ProbeHarbor (siehe <a class="text-link" href="/integrations/home-assistant#push">Home-Assistant-Anleitung</a>), dann bekommst du für sie dieselben Alarme.',
    ],
    limitations: [
      "Das Board braucht USB-Strom; Govee-Sensoren laufen monatelang mit AA- oder AAA-Batterien.",
      "Für einen einzelnen beheizten Raum kostet ein Govee-Sensor etwa so viel wie Board, Fühler und Netzteil, ohne Basteln.",
      "SMS- und Webhook-Alarme brauchen Pro (10 $ im Monat).",
      "Du baust ihn selbst: ein Board, ein Fühler und etwa zehn Minuten mit dem Web-Flasher.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Eigenes ESP / Pico / Arduino",
        other: "Fertige Bluetooth- oder WLAN-Sensoren",
      },
      {
        capability: "Messwerte von unterwegs",
        probeharbor: "WLAN direkt ins Internet",
        other: "WLAN-Modelle (H5179) oder Gateway (R1); H5075 nur Bluetooth",
      },
      {
        capability: "Alarmkanäle",
        probeharbor:
          "E-Mail, Push, Chat-Apps kostenlos; SMS, Webhooks mit Pro; Zeit-bis-Frost-Schätzung",
        other: "App-Benachrichtigungen außerhalb des Bereichs",
      },
      {
        capability: "Meldung bei verstummtem Sensor",
        probeharbor: "Ja, Ausfallalarm",
        other: "Nicht angegeben",
      },
      {
        capability: "Preis",
        probeharbor: "Etwa 25 $ an Teilen pro Fühler; Free-Tarif, Member 4 $/Monat, Pro 10 $/Monat",
        other: "H5075 27,99 $; R1 mit 49,99 $ gelistet; kein Abo",
      },
      {
        capability: "Datenexport",
        probeharbor: "CSV (Member+) und API (Pro)",
        other: "Export aus der App; bei manchen Modellen 2 Jahre gespeicherte Daten",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Offizielle HACS-Integration + Push aus HA",
        other: "Offizielle Govee-Bluetooth-Integration (lokal)",
      },
    ],
    faqs: [
      {
        question: "Lohnt sich ein DIY-Fühler gegenüber einem Govee-Sensor?",
        answer:
          "Für einen beheizten Raum meist nicht: Ein Govee-Sensor ist günstig und muss nicht gebaut werden. Ein DIY-Fühler lohnt sich, wenn du Alarme außerhalb der App, eine Meldung bei verstummtem Sensor, einen Leckkontakt im selben Konto oder mehrere Fühler an einem Board willst.",
      },
      {
        question: "Warnen Govee-Sensoren, wenn man unterwegs ist?",
        answer:
          "Ja mit einem WLAN-Modell wie dem H5179 oder über ein Gateway wie beim R1. Der reine Bluetooth-H5075 braucht dein Handy in Reichweite. Alarme sind App-Benachrichtigungen; auf den geprüften Govee-Seiten stehen weder E-Mail noch SMS.",
      },
      {
        question: "Funktionieren Govee-Sensoren mit Home Assistant?",
        answer:
          "Ja. Die offizielle Govee-Bluetooth-Integration von Home Assistant liest viele Modelle lokal, darunter H5075 und H5179. Von dort kannst du die Messwerte mit dem Dienst thermaltrace.push an ProbeHarbor senden, wenn du dessen Alarme willst.",
      },
      {
        question: "Welches hat die besseren Frostalarm-Kanäle?",
        answer:
          "ProbeHarbor: E-Mail, Push und Chat-Apps in jedem Tarif, SMS und Webhooks mit Pro, ein Ausfallalarm und eine Zeit-bis-Frost-Schätzung. Govee schickt App-Benachrichtigungen.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "GoveeLife Smart Thermometer R1 (Gateway + Sensor)",
        },
        {
          label: "Govee-WLAN-Thermo-Hygrometer (H5179)",
        },
        {
          label: "Govee-Bluetooth-Thermo-Hygrometer (H5075)",
        },
        {
          label: "Home Assistant: Govee-Bluetooth-Integration",
        },
      ],
    },
  },
  tempest: {
    title: "ProbeHarbor vs. Tempest",
    seoTitle: "Tempest-Wetterstation vs DIY-Frostfühler am Rohr",
    headline: "Tempest-Wetterstation vs DIY-Frostfühler im Innenraum",
    description:
      "Eine Tempest misst das Wetter im Garten, nicht die Garage, in der Rohre einfrieren. Dazu ein ESP32-Rohrfühler für 25 $: was jeder sieht, Schritte, Grenzen.",
    summary:
      "Tempest glänzt beim Wetter im Garten: Wind, Regen, Blitze und Außentemperatur, ohne Abo. Das Frostrisiko für Rohre liegt drinnen. Ein ESP32-Fühler für 25 $ in Garage, Kriechkeller oder Werkstatt überwacht die Leitungen; nutze beides.",
    lede: "Eine Tempest am Mast liefert Außenluft, Wind, Regen und Blitze, ohne Abo und mit einem lokalen UDP-Datenstrom, den Home Assistant lesen kann. Rohre frieren dort ein, wo das Wasser ist, meist in einer Garage, einem Kriechkeller oder einer Werkstatt, die die Station nie sieht: Die Tempest-Daten enthalten genau eine Lufttemperatur, und die ist draußen. Die DIY-Lösung ist ein ESP32 mit wasserdichtem Fühler an den Leitungen, etwa 25 $ an Teilen, der an ProbeHarbor meldet. Behalte die Tempest fürs Wetter.",
    whenProbeHarbor: [
      "Du brauchst Fühlertemperaturen aus Innen- oder unbeheizten Räumen, um das Risiko für Leitungen einzuschätzen",
      "Alarme sollen auf die Raumtemperatur reagieren, nicht nur auf die Außenluft",
      "Du hast schon Eigenbau-Sensoren im WLAN oder willst welche",
    ],
    whenOther: [
      "Du willst eine solarbetriebene Außen-Wetterstation: Wind, Regen, Blitze und Vorhersagen, ohne Abo",
      "Du willst lokale Wetterdaten in Home Assistant (der Tempest-Hub sendet UDP in dein Netz)",
      "Du hast keine Rohre in einem unbeheizten Raum",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile.',
      'Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta). Er überträgt WLAN und Geräteschlüssel per USB und bestätigt den ersten Messwert.',
      "Setz den Fühler ans kälteste Rohr in Garage oder Kriechkeller, nicht nach draußen: Den Garten deckt die Tempest schon ab.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein. Ab Member nutzt die Frostwarnung per Vorhersage die Prognose für deine Gegend und warnt dich, bevor die Kälte kommt.",
      'Du nutzt Home Assistant? Die WeatherFlow-Integration liest die Tempest lokal; schick die Außentemperatur mit <code>thermaltrace.push</code> an ProbeHarbor (siehe <a class="text-link" href="/integrations/home-assistant#push">Home-Assistant-Anleitung</a>), um sie neben dem Fühler zu sehen.',
    ],
    limitations: [
      "Ein DIY-Fühler ist keine Wetterstation: kein Wind, kein Regen, keine Blitze.",
      "Das Board braucht USB-Strom; die Tempest läuft mit Solarstrom.",
      "SMS- und Webhook-Alarme brauchen Pro (10 $ im Monat).",
      "Du baust ihn selbst: ein Board, ein Fühler und etwa zehn Minuten mit dem Web-Flasher.",
    ],
    rows: [
      {
        capability: "Hauptaufgabe",
        probeharbor: "Frost- und Raumüberwachung innen",
        other: "Außenwetter",
      },
      {
        capability: "Fühlerstandort",
        probeharbor: "Garage, Kriechkeller, Abstellraum",
        other: "Dach / Garten",
      },
      {
        capability: "Frostalarme für Leitungen",
        probeharbor: "Direkt + Countdown der Stunden bis zum Frost",
        other: "Nur aus Außenwerten abgeleitet",
      },
      { capability: "Datenversand von Eigenbau-ESP", probeharbor: "Ja", other: "Entfällt" },
      {
        capability: "Ergänzen sich die beiden?",
        probeharbor: "Ja, nutze beide",
        other: "Ja: Kontext von draußen",
      },
    ],
    faqs: [
      {
        question: "Ersetzt Tempest einen Frostfühler im Haus?",
        answer:
          "Nein. Tempest misst das Wetter draußen im Garten. Die Frostgefahr für Leitungen liegt drinnen (Garage, Kriechkeller, Werkstatt). Nimm Tempest für den Außenkontext und ProbeHarbor für den Fühler an den Rohren.",
      },
      {
        question: "Kann ich Tempest und ProbeHarbor zusammen nutzen?",
        answer:
          "Ja. Viele Haushalte behalten Tempest fürs Wetter und nutzen ProbeHarbor für Temperaturalarme dort, wo tatsächlich Wasser steht.",
      },
      {
        question: "Erkennt die Außenluft allein Frost in der Garage?",
        answer:
          "Nicht zuverlässig. Garagen folgen der Außenluft verzögert und können frieren, während es im Garten milder wirkt, oder wärmer bleiben, während die Außentemperatur absackt. Miss im Raum selbst.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "Tempest-UDP-API (Datenfelder)",
        },
        {
          label: "Tempest-FAQ (Solarstrom, Hub)",
        },
        {
          label: "Home Assistant: WeatherFlow-Integration",
        },
      ],
    },
  },
  nest: {
    title: "ProbeHarbor vs. Nest Thermostat",
    seoTitle: "Nest-Thermostat-Frostalarm vs DIY-Fühler in der Garage",
    headline: "Nest-Sicherheitstemperatur vs DIY-Frostfühler in der Garage",
    description:
      "Die Nest-Sicherheitstemperatur schützt das beheizte Haus. Für eine unbeheizte Garage baust du einen ESP32-Fühler für 25 $. Abdeckung, Schritte, Grenzen.",
    summary:
      "Die Heiz-Sicherheitstemperatur von Nest ist standardmäßig an: Wird es im Haus zu kalt, schaltet Nest die Heizung ein und benachrichtigt dein Handy. Eine Garage unter dem Gefrierpunkt kann sie nicht überwachen. Ein ESP32-Fühler für 25 $ schon, und mit Home Assistant kannst du den Nest-Messwert daneben anzeigen.",
    lede: "Ein Nest-Thermostat schützt den beheizten Teil des Hauses bereits. Seine Heiz-Sicherheitstemperatur ist standardmäßig aktiv: Kühlt das Haus bis dahin ab, schaltet Nest die Heizung ein, auch wenn das Thermostat auf Aus steht, und schickt eine Benachrichtigung an dein Handy. Nicht überwachen kann es eine unbeheizte Garage, einen Kriechkeller oder eine Werkstatt. Nest-Temperatursensoren sind für 0 °C bis 40 °C und nur für Innenräume ausgelegt, und laut Google wird die Benachrichtigung nicht gesendet, solange dein WLAN ausgefallen ist. Die DIY-Lösung ist ein ESP32 mit wasserdichtem Fühler am Garagenrohr, etwa 25 $ an Teilen, der an ProbeHarbor meldet. Lass die Sicherheitstemperatur in jedem Fall an: Sie ist es, die die Heizung einschaltet.",
    whenProbeHarbor: [
      "Du hast eine Garage, einen Kriechkeller oder eine Werkstatt außerhalb des beheizten Bereichs, wo Nest keinen dafür ausgelegten Sensor hat",
      "Du willst einen Alarm direkt vom Rohr, per E-Mail, Chat-App oder SMS, nicht nur eine Handy-Benachrichtigung",
      "Du willst erfahren, wenn der Fühler verstummt, auch wenn das WLAN zu Hause ausgefallen ist",
      "Dein Nest ist schon in Home Assistant, und du willst seinen Messwert neben dem Garagenfühler",
    ],
    whenOther: [
      "Alle Rohre liegen im beheizten Haus: Die Sicherheitstemperatur schaltet die Heizung schon ein und benachrichtigt dein Handy, ohne Mehrkosten",
      "Der Raum, den du überwachen willst, bleibt über null und liegt höchstens etwa 15 Meter vom Thermostat entfernt, sodass ein Nest-Temperatursensor ihn abdecken kann",
      "Eine Handy-Benachrichtigung reicht dir, du brauchst keine Alarme per E-Mail, Chat oder SMS",
      "Du willst etwas, das die Heizung einschaltet, nicht nur einen Alarm",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile. Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta).',
      "Befestige den Fühler am kältesten Rohr in Garage oder Kriechkeller und versorge das Board an einem trockenen Ort über ein USB-Netzteil.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein. Er wird von den ProbeHarbor-Servern gesendet, wenn der Fühler nicht mehr meldet, und erreicht dein Handy deshalb auch bei ausgefallenem Heim-WLAN.",
      'Um das Haus neben der Garage zu sehen, binde Nest mit der Nest-Integration in Home Assistant ein (bei Google Device Access registrierst du dich selbst: einmalig 5 US$). Schick dann die Thermostattemperatur mit <code>thermaltrace.push</code> an ProbeHarbor und wähle sie unter Dashboard → Devices → Thermostat als Innenreferenz; die <a class="text-link" href="/integrations/home-assistant#indoor-temperature">Home-Assistant-Anleitung</a> enthält das YAML. Sie erscheint in Overview und History; Frostalarme enthalten sie nicht.',
      "Lass die Heiz-Sicherheitstemperatur von Nest an. ProbeHarbor alarmiert nur; die Heizung schaltet Nest ein.",
    ],
    limitations: [
      "ProbeHarbor kann die Heizung nicht einschalten. Es sagt dir Bescheid; Nest handelt.",
      "Für den Nest-Messwert brauchst du Home Assistant und eine eigene Registrierung bei Google Device Access (einmalig 5 US$).",
      "SMS-Alarme gibt es mit Pro. E-Mail- und Chat-Alarme für den Fühler sind kostenlos.",
      "Das Board braucht USB-Strom. Bei Stromausfall meldet es nicht mehr; ProbeHarbor schickt den Ausfallalarm, aber Messwerte gibt es erst wieder mit Strom, außer du ergänzt eine USB-Powerbank.",
      "Du baust und platzierst den Fühler selbst; ein Nest wird einmal installiert.",
    ],
    rows: [
      {
        capability: "Hauptaufgabe",
        probeharbor: "Frost- und Leckalarme für jeden Raum",
        other: "Heizungs- und Kühlsteuerung für das Haus",
      },
      {
        capability: "Alarm bei niedriger Temperatur",
        probeharbor: "Deine Schwelle, per E-Mail, Push oder Chat-App; SMS mit Pro",
        other:
          "Sicherheitstemperatur: schaltet die Heizung ein und benachrichtigt das Handy; standardmäßig an",
      },
      {
        capability: "Unbeheizte Garage unter null",
        probeharbor: "Wasserdichter Fühler für −55 °C bis 125 °C",
        other: "Nest-Temperatursensor: 0–40 °C, nur innen",
      },
      {
        capability: "Alarm bei ausgefallenem Heim-WLAN",
        probeharbor: "Ausfallalarm aus der Cloud, wenn der Fühler verstummt",
        other: "Nein; laut Google wird die Benachrichtigung nicht gesendet",
      },
      {
        capability: "Schaltet die Heizung ein",
        probeharbor: "Nein",
        other: "Ja, auch wenn auf Aus",
      },
      {
        capability: "Leckerkennung",
        probeharbor: "Ja, Leckkontakte",
        other: "Nicht angegeben",
      },
      {
        capability: "Hauswert neben dem Fühler",
        probeharbor: "Über Home Assistant, in Overview und History",
        other: "N/A",
      },
      {
        capability: "Entwickler-API",
        probeharbor: "HTTP-Ingest in jedem Tarif; API-Schlüssel mit Pro",
        other: "Device Access: einmalig 5 $; Sensoren nicht verfügbar",
      },
    ],
    faqs: [
      {
        question: "Sendet ein Nest-Thermostat Frostalarme?",
        answer:
          "Ja, für das Haus. Die Heiz-Sicherheitstemperatur ist standardmäßig an: Kühlt das Haus bis dahin ab, schaltet Nest die Heizung ein, auch auf Aus, und schickt eine Benachrichtigung an dein Handy. Gemessen wird dort, wo das Thermostat oder ein Nest-Temperatursensor sitzt, nicht in einer unbeheizten Garage.",
      },
      {
        question: "Kann ich einen Nest-Temperatursensor in die Garage legen?",
        answer:
          "Google gibt ihn für 0 °C bis 40 °C und nur für Innenräume an, mit etwa 15 Metern Bluetooth-Reichweite; eine Garage mit Frost liegt also außerhalb seiner Spezifikation. Außerdem heizt Nest bei einem aktiven Sensor das Haus nach dessen Temperatur, und das willst du bei einer Garage nicht.",
      },
      {
        question: "Warnt mich Nest, wenn das WLAN ausfällt?",
        answer:
          "Laut Google bekommst du keine Benachrichtigung, wenn dein WLAN beim Erreichen der Sicherheitstemperatur ausgefallen ist; das Thermostat heizt aber weiter. Der Ausfallalarm von ProbeHarbor wird von dessen Servern gesendet, wenn ein Fühler nicht mehr meldet, und erreicht dein Handy über mobile Daten.",
      },
      {
        question: "Kann ProbeHarbor meinen Nest-Messwert anzeigen?",
        answer:
          "Über Home Assistant. Binde Nest in Home Assistant ein (bei Google Device Access registrierst du dich selbst, einmalig 5 US$), schick die Thermostattemperatur mit dem Dienst thermaltrace.push und wähle sie als Innenreferenz. Sie erscheint in Overview und History neben dem Garagenfühler; Frostalarme enthalten sie nicht.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "Google Nest: Sicherheitstemperaturen",
        },
        {
          label: "Google Home: Nest-Benachrichtigungseinstellungen",
        },
        {
          label: "Google Home: Nest-Temperatursensor",
        },
        {
          label: "Technische Daten des Nest-Temperatursensors",
        },
        {
          label: "Device Access: unterstützte Geräte",
        },
        {
          label: "Device Access: Registrierungsgebühr",
        },
      ],
    },
  },
  ecobee: {
    title: "ProbeHarbor vs. Ecobee Thermostat",
    seoTitle: "ecobee-Kältealarm vs DIY-Frostfühler in der Garage",
    headline: "ecobee-Alarme bei niedriger Temperatur vs DIY-Frostfühler in der Garage",
    description:
      "ecobee warnt bei Kälte im Haus und in Räumen mit SmartSensor. Für eine unbeheizte Garage baust du einen ESP32-Fühler für 25 $. Abdeckung, Schritte, Grenzen.",
    summary:
      "ecobee-Thermostate haben einen Alarm bei niedriger Temperatur, und SmartSensors bringen Messwerte aus anderen Innenräumen bis 18 Meter Entfernung. Keins davon ist für eine Garage mit Frost gedacht. Ein ESP32-Fühler für 25 $ schon, und mit Home Assistant kannst du den ecobee-Messwert daneben anzeigen.",
    lede: "Ein ecobee deckt das Haus besser ab, als viele denken. In den Einstellungen gibt es einen Alarm bei niedriger Temperatur mit frei wählbarer Schwelle, und laut ecobee meldet die App plötzliche Temperaturstürze, durch die Rohre einfrieren oder platzen könnten. SmartSensors liefern Temperatur und Anwesenheit aus anderen Räumen, bis 18 Meter entfernt über 915-MHz-Funk. Sie sind aber nur für Innenräume gedacht, und ecobee veröffentlicht keinen Betriebsbereich für kalte Räume. Für eine freistehende Garage, einen Kriechkeller oder eine Werkstatt unter null ist die DIY-Lösung ein ESP32 mit wasserdichtem Fühler am Rohr, etwa 25 $ an Teilen, der an ProbeHarbor meldet.",
    whenProbeHarbor: [
      "Du hast eine freistehende Garage, einen Kriechkeller oder eine Werkstatt unter null, wofür SmartSensors nicht ausgelegt sind",
      "Du willst den Messwert am Rohr, nicht die Raumluft",
      "Du willst Alarme per E-Mail, Chat-App oder SMS, dazu einen Alarm, wenn der Fühler verstummt",
      "Du willst Leckkontakte und Frostalarme im selben Konto",
    ],
    whenOther: [
      "Du willst einen Alarm bei niedriger Temperatur für das Haus selbst: Den deckt der Kältealarm des ecobee ab",
      "Die Räume, um die du dir Sorgen machst, sind beheizt und höchstens 18 Meter vom Thermostat entfernt, sodass SmartSensors sie abdecken, mit Anwesenheitserkennung als Bonus",
      "Du nutzt schon ecobee Smart Security mit Türsensoren und willst alles in einer App (Tarife ab 5 $ im Monat)",
      "Du willst etwas, das die Heizung steuert, nicht nur einen Alarm",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile. Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta).',
      "Befestige den Fühler am kältesten Rohr in Garage oder Kriechkeller: die Aufgabe, die SmartSensors nur für Innenräume nicht übernehmen können.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein, den die ProbeHarbor-Server senden, wenn der Fühler nicht mehr meldet.",
      'Um das Haus neben der Garage zu sehen, binde ecobee in Home Assistant ein; die ecobee-Integration meldet sich mit deinem ecobee.com-Konto an, ohne Entwicklerschlüssel. Schick dann die Thermostattemperatur mit <code>thermaltrace.push</code> und wähle sie unter Dashboard → Devices → Thermostat als Innenreferenz; die <a class="text-link" href="/integrations/home-assistant#indoor-temperature">Home-Assistant-Anleitung</a> enthält das YAML. Sie erscheint in Overview und History; Frostalarme enthalten sie nicht.',
      "Lass den Kältealarm des ecobee für das Haus an.",
    ],
    limitations: [
      "ProbeHarbor steuert deine Heizung nicht; das macht der ecobee.",
      "Für den ecobee-Messwert brauchst du Home Assistant, und er erscheint in Overview und History, nicht in Frostalarmen.",
      "ProbeHarbor zeigt einen einzigen Innenreferenzwert, nicht jeden SmartSensor.",
      "Das Board braucht USB-Strom. Bei Stromausfall meldet es nicht mehr; ProbeHarbor schickt den Ausfallalarm, aber Messwerte gibt es erst wieder mit Strom, außer du ergänzt eine USB-Powerbank.",
      "Du baust und platzierst den Fühler selbst; SmartSensors koppeln sich direkt mit dem Thermostat.",
    ],
    rows: [
      {
        capability: "Hauptaufgabe",
        probeharbor: "Frost- und Leckalarme für jeden Raum",
        other: "Heizungs- und Kühlsteuerung für das Haus",
      },
      {
        capability: "Alarm bei niedriger Temperatur",
        probeharbor: "Deine Schwelle, per E-Mail, Push oder Chat-App; SMS mit Pro",
        other: "Einstellbarer Kältealarm; App warnt bei plötzlichen Temperaturstürzen",
      },
      {
        capability: "Externe Sensoren",
        probeharbor: "Wasserdichte Fühler für −55 °C bis 125 °C, überall mit WLAN",
        other: "SmartSensor: 915 MHz, bis 18 m, nur innen",
      },
      {
        capability: "Anwesenheitserkennung",
        probeharbor: "Nein",
        other: "Ja, in SmartSensors",
      },
      {
        capability: "Steuert die Heizung",
        probeharbor: "Nein",
        other: "Ja",
      },
      {
        capability: "Leckerkennung",
        probeharbor: "Ja, Leckkontakte",
        other: "Nicht angegeben",
      },
      {
        capability: "Hauswert neben dem Fühler",
        probeharbor: "Über Home Assistant, in Overview und History",
        other: "N/A",
      },
      {
        capability: "Entwickler-API",
        probeharbor: "HTTP-Ingest in jedem Tarif; API-Schlüssel mit Pro",
        other: "Keine neuen Entwickler-Registrierungen",
      },
    ],
    faqs: [
      {
        question: "Sendet ein ecobee Frostalarme?",
        answer:
          "Für das Haus, ja. In den ecobee-Einstellungen gibt es einen Alarm bei niedriger Temperatur mit einstellbarer Schwelle, und laut ecobee meldet die App plötzliche Temperaturstürze, durch die Rohre einfrieren könnten. Eine unbeheizte Garage sieht er nur mit einem Sensor dort, und SmartSensors sind nur für Innenräume gedacht.",
      },
      {
        question: "Kann ich einen ecobee SmartSensor in die Garage legen?",
        answer:
          "Laut ecobee sind SmartSensors nur für Innenräume gedacht und sollen höchstens 18 Meter vom Thermostat entfernt sein. ecobee nennt einen Lagerbereich (−35 °C bis 45 °C), aber keinen Betriebsbereich; eine Garage mit Frost liegt also außerhalb dessen, was ecobee dokumentiert.",
      },
      {
        question: "Kann ProbeHarbor meinen ecobee-Messwert anzeigen?",
        answer:
          "Über Home Assistant. Die ecobee-Integration meldet sich mit deinem ecobee.com-Konto an (seit Home Assistant 2026.3 ohne Entwicklerschlüssel); schick den Messwert mit dem Dienst thermaltrace.push und wähle ihn als Innenreferenz. Er erscheint in Overview und History neben dem Garagenfühler; Frostalarme enthalten ihn nicht.",
      },
      {
        question: "Soll ich meinen ecobee durch ProbeHarbor ersetzen?",
        answer:
          "Nein. Der ecobee steuert deine Heizung und überwacht das Haus; ProbeHarbor überwacht den unbeheizten Raum. Nutze beide.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "ecobee SmartSensor (Reichweite, Funk, Alarme)",
        },
        {
          label: "ecobee-API: Thermostat-Einstellungen (Kältealarm)",
        },
        {
          label: "ecobee für Entwickler (Registrierungsstatus)",
        },
        {
          label: "ecobee-Smart-Security-Tarife",
        },
        {
          label: "Home Assistant: ecobee-Integration",
        },
      ],
    },
  },
  tempstick: {
    title: "ProbeHarbor vs. TempStick",
    seoTitle: "DIY-Alternative zum Temp Stick: Frostalarm mit ESP32",
    headline: "Eine DIY-Alternative zum Temp Stick: einen Frostalarm mit ESP32 bauen",
    description:
      "Frostalarm wie der Temp Stick aus ESP32 und 25-$-Rohrfühler, oder der Temp Stick für 149 $. Schritte, Kosten, Grenzen und wer kaufen sollte.",
    summary:
      "Wenn du ein Board anschließen und einen Browser-Flasher starten kannst, erledigt ein ESP32 mit wasserdichtem Fühler die Aufgabe des Temp Stick für etwa 25 $ an Teilen pro Messstelle. Wenn nicht, oder wenn du kostenlose SMS ohne Einrichtung willst, kauf den Temp Stick.",
    lede: "Temp Stick verkauft fertige WLAN-Sensoren: 149 $ für das Standardmodell oder etwa 199 $ für den PRO mit Rohrschellen-Fühler, mit kostenlosen SMS-, E-Mail- und App-Alarmen und ohne Abo. Der DIY-Weg ist ein ESP32 mit wasserdichtem DS18B20 (etwa 25 $ an Teilen), den du aus dem Browser installierst und der an ProbeHarbor meldet, das die Alarme verschickt: E-Mail und Chat-Apps im kostenlosen Tarif, SMS mit Pro. Das lohnt sich, wenn du mehrere Fühler, einen Leckkontakt oder Messwerte in Home Assistant willst. Für einen einzelnen Sensor mit kostenlosen SMS ist der Temp Stick einfacher.",
    whenProbeHarbor: [
      "Du willst Fühler an mehreren Stellen (Leitungen, Türseite, Kriechkeller), ohne für jede einen Sensor ab 149 US$ zu kaufen",
      "Du willst Nass/Trocken-Leckkontakte und Frostalarme in einem Konto",
      "Du nutzt schon Home Assistant, ESPHome oder MQTT und willst Messwerte in beide Richtungen austauschen",
      "Du willst Frostwarnungen per Prognose, eine Schätzung der Zeit bis zum Frost oder Software, deren Quellcode du prüfen kannst",
    ],
    whenOther: [
      "Du willst einen fertigen Sensor ohne Verkabeln, Flashen oder Einrichtung außer dem WLAN",
      "Am Einbauort gibt es keine Steckdose: Der Temp Stick läuft ein Jahr oder länger mit zwei AA-Lithiumbatterien",
      "Du willst kostenlose SMS-Alarme ohne Abo",
      "Du willst Alarme bei WLAN-Verlust, beim PRO auch bei Stromausfall, ohne etwas einzurichten",
    ],
    diySteps: [
      'Kauf ein ESP32-Board, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $. Die Seite zum <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile.',
      "Verdrahte den Fühler: Versorgung an 3,3 V, Masse an GND, Daten an GPIO 4, mit dem Widerstand zwischen Daten und 3,3 V.",
      'Lege ein kostenloses Konto und unter Dashboard → Devices ein Push-Gerät an. Installiere dann die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta). Er überträgt WLAN und Geräteschlüssel per USB und bestätigt den ersten Messwert.',
      "Befestige die Fühlerspitze am kältesten Rohrabschnitt, unter der Dämmung, falls vorhanden, und bring das Board trockener und wärmer unter als den Fühler.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein, damit auch ein ausgefallenes Board oder WLAN gemeldet wird.",
    ],
    limitations: [
      "Du baust ihn selbst: ein Board, ein Fühler, ein USB-Netzteil und etwa zehn Minuten mit dem Web-Flasher. Ein Temp Stick funktioniert direkt aus der Packung.",
      "Das Board braucht USB-Strom. Ein Temp Stick läuft mit Batterien, wo es keine Steckdose gibt.",
      "SMS-Alarme brauchen Pro (10 $ im Monat); beim Temp Stick sind sie kostenlos.",
      "Fällt der Strom aus, verstummt ein USB-versorgtes Board mit. ProbeHarbor meldet die Funkstille, aber für weitere Messwerte brauchst du eine USB-Powerbank oder USV.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Eigenbau: ESP32 / Pico / Arduino + DS18B20 oder DHT22",
        other: "Fertiger Sensor mit Batterie oder Netzteil",
      },
      {
        capability: "Anschaffungskosten",
        probeharbor: "Rund 25 US$ Teile pro Fühler",
        other: "149 US$ Standard; rund 199 US$ PRO mit Rohrschelle",
      },
      {
        capability: "Laufende Kosten",
        probeharbor: "Free-Plan; Member 4 US$/Monat; Pro 10 US$/Monat für SMS",
        other: "Keine",
      },
      {
        capability: "Fühler am Rohr",
        probeharbor: "Ja (wasserdichter DS18B20 am Rohr)",
        other: "Ja bei PRO (Rohrschelle)",
      },
      {
        capability: "Leck-/Wasserkontakte",
        probeharbor: "Ja, automatischer Alarm bei Nässe",
        other: "Beim Rohrschellenmodell nicht aufgeführt",
      },
      {
        capability: "Alarmkanäle",
        probeharbor: "E-Mail, Push, Chat-Apps kostenlos; SMS, Webhooks in Pro",
        other: "SMS, E-Mail, App, alles kostenlos",
      },
      {
        capability: "Teilen und Daten",
        probeharbor: "Einladungen in den Haushalt, CSV (ab Member), API (Pro)",
        other: "Bis zu 10 Alarmkontakte, CSV-Export, öffentliche API",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Offizielle HACS-Integration + Versand aus HA",
        other: "Über deren API",
      },
      {
        capability: "Prognosewarnungen",
        probeharbor: "Frostprognose (ab Member), NWS-Warnungen (Pro, nur USA)",
        other: "Nicht aufgeführt; Schwellenwertalarme",
      },
    ],
    faqs: [
      {
        question: "Ist Temp Stick einfacher einzurichten als ProbeHarbor?",
        answer:
          "Ja. Ein Temp Stick verbindet sich mit dem WLAN und läuft über seine App. ProbeHarbor braucht einen ESP32 oder ein ähnliches Board mit einem vorausgefüllten Sketch oder eine bestehende Home-Assistant-, ESPHome- oder MQTT-Installation.",
      },
      {
        question: "Was ist günstiger?",
        answer:
          "Für einen Sensor mit SMS Temp Stick: einmalig 149–209 US$ gegenüber rund 25 US$ Teilen plus 100 US$ pro Jahr für ProbeHarbor Pro. Für mehrere Zonen oder reine E-Mail-Alarme ProbeHarbor: Drei Fühler kosten rund 75 US$ an Teilen, und der Free-Plan enthält E-Mail-Alarme, gegenüber 447 US$ und mehr für drei Temp Sticks.",
      },
      {
        question: "Verlangt Temp Stick ein Abo?",
        answer:
          "Nein. Laut Temp Stick sind Überwachung, Datenaufzeichnung sowie Alarme per SMS, E-Mail und App für die gesamte Lebensdauer des Sensors kostenlos.",
      },
      {
        question: "Kann ProbeHarbor eine leerstehende Hütte überwachen wie ein Temp Stick?",
        answer:
          "Ja, wenn die Hütte WLAN und Strom für einen ESP32 hat. Setz einen wasserdichten Fühler an die kälteste Leitung, ergänze bei Bedarf einen Leckkontakt und wähle E-Mail-Alarme (kostenlos) oder SMS (Pro).",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        { label: "Temp Stick WLAN-Sensor (149 US$)" },
        { label: "Temp Stick PRO mit Rohrschelle" },
        { label: "Temp Stick häufige Fragen (Gebühren, Kontakte, Export, API)" },
      ],
    },
  },
  yolink: {
    title: "ProbeHarbor vs. YoLink",
    seoTitle: "DIY-Alternative zu YoLink für Frostalarme am Rohr",
    headline: "Eine DIY-Alternative zu YoLink für Frostalarme am Rohr",
    description:
      "Das YoLink-Kit für 59,99 $ ist günstig und fertig, sein Raumsensor reicht aber nur bis −10 °C. Dagegen ein ESP32-Rohrfühler für 25 $: Kosten, Schritte, Grenzen.",
    summary:
      "YoLink ist die günstigere, einfachere Wahl bei fertigen Sensoren: Ein Kit aus Hub und Sensor kostet 59,99 US$, und der Hub-Funk erreicht Nebengebäude. Der Raumsensor YS8003 ist aber nur bis −10 °C ausgelegt; für ein Rohr in einem frostgefährdeten Raum brauchst du den YS8004-Fühler von YoLink oder einen DIY-Fühler mit ESP32.",
    lede: "YoLink verkauft ein Starterkit aus dem Hub YS1603 und einem YS8003-Sensor für 59,99 US$, und der Hub-Funk reicht im Freien bis zu 400 Meter, ideal für freistehende Garagen und Nebengebäude. Achte aber auf das Modell: YoLink spezifiziert den YS8003 für −10 °C bis 50 °C in trockenen Innenräumen. Für frostgefährdete Räume gibt es den YS8004 mit kabelgebundenem Fühler für −40 °C bis 105 °C für 35,49 US$. Push- und E-Mail-Alarme sind kostenlos; SMS sind ohne bezahlten Tarif begrenzt. Der DIY-Weg ist ein ESP32 mit wasserdichtem Fühler am Rohr, etwa 25 $ an Teilen, der ohne Hub direkt an ProbeHarbor meldet.",
    whenProbeHarbor: [
      "Du willst einen Fühler am Rohr und keinen proprietären Hub: Das Board meldet direkt ins Internet",
      "Du nutzt schon Home Assistant, ESPHome oder MQTT und willst ein weiteres Ziel, keinen weiteren Hub",
      "Du willst Software mit offenem Quellcode und eine HTTP-API, an die jedes Board senden kann",
      "Du willst Frostwarnungen per Vorhersage und eine Zeit-bis-Frost-Schätzung zusätzlich zu Schwellenalarmen",
    ],
    whenOther: [
      "Du willst fertige Batteriesensoren ohne Verkabeln oder Flashen, und ein Hub stört dich nicht",
      "Der Raum ist weit vom WLAN entfernt: Der Funk des YoLink-Hubs reicht im Freien bis zu 400 Meter",
      "Du willst die anderen YoLink-Geräte (Lecksensoren, Ventile, Sirenen) in einer App, mit eingebauter Home-Assistant-Integration",
      "Am Einbauort gibt es keine Steckdose",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile.',
      'Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta). Das Board verbindet sich mit deinem WLAN und meldet ohne Hub direkt an ProbeHarbor.',
      "Befestige den Fühler am kältesten Rohr und versorge das Board an einem trockenen Ort über ein USB-Netzteil. Ein Board kann mehrere Fühler an derselben Leitung tragen.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein, damit auch ein ausgefallenes Board oder WLAN gemeldet wird.",
    ],
    limitations: [
      "YoLink-Sensoren laufen mit Batterien, und der Hub-Funk erreicht Nebengebäude, die dein WLAN vielleicht nicht erreicht. Der ESP32 braucht am Standort USB-Strom und WLAN.",
      "Ein fertiges YoLink-Kit ist schneller eingerichtet als ein selbst gebauter Fühler.",
      "Für einen günstigen Raumsensor in einem beheizten Raum kostet ein YS8003 für 21,99 US$ weniger als ein Eigenbau.",
      "SMS- und Webhook-Alarme brauchen Pro (10 $ im Monat).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 oder DHT22",
        other: "Fertige Batteriesensoren; YoLink-Hub erforderlich",
      },
      {
        capability: "Anschaffungskosten",
        probeharbor: "Etwa 25 US$ an Teilen pro Fühler",
        other: "Kit aus Hub und Sensor 59,99 US$; Fühlersensor YS8004 35,49 US$",
      },
      {
        capability: "Laufende Kosten",
        probeharbor: "Free-Tarif; Member 4 US$/Monat; Pro 10 US$/Monat für SMS",
        other: "Push und E-Mail kostenlos; SMS ohne bezahlten Tarif begrenzt",
      },
      {
        capability: "Temperaturbereich",
        probeharbor: "DS18B20-Fühler: −55 °C bis 125 °C",
        other: "YS8003: −10 °C bis 50 °C, innen; YS8004-Fühler: −40 °C bis 105 °C",
      },
      {
        capability: "Fühler am Rohr",
        probeharbor: "Ja (wasserdichter DS18B20 am Rohr)",
        other: "Ja, mit dem YS8004 (1 m Kabel)",
      },
      {
        capability: "Entfernung zum Router",
        probeharbor: "Braucht WLAN oder Ethernet am Board",
        other: "Hub-Funk bis ¼ Meile (400 m) im Freien",
      },
      {
        capability: "Alarmkanäle",
        probeharbor: "E-Mail, Push, Chat-Apps kostenlos; SMS, Webhooks mit Pro",
        other: "Push und E-Mail; SMS begrenzt oder kostenpflichtig",
      },
      {
        capability: "Datenexport",
        probeharbor: "CSV (Member+), API (Pro)",
        other: "Export aus der App",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Offizielle HACS-Integration + Push aus HA",
        other: "Eingebaute Integration (Cloud-Push)",
      },
    ],
    faqs: [
      {
        question: "Ist YoLink günstiger als ProbeHarbor?",
        answer:
          "Bei fertigen Sensoren meist ja. Das Kit aus Hub und Sensor kostet 59,99 US$, jeder weitere YS8003 21,99 US$. Ein ProbeHarbor-Fühler kostet etwa 25 US$ an Teilen, und der Free-Tarif enthält E-Mail-Alarme, aber du baust ihn selbst, und SMS brauchen Pro.",
      },
      {
        question: "Braucht YoLink einen Hub?",
        answer:
          "Ja. YoLink-Sensoren funken an einen YoLink-Hub, der sich mit deinem Netzwerk verbindet. ProbeHarbor-Geräte senden ohne Hub direkt per WLAN, Ethernet oder Mobilfunk ins Internet.",
      },
      {
        question: "Funktionieren YoLink-Sensoren in einer unbeheizten Garage?",
        answer:
          "Das hängt vom Modell ab. YoLink spezifiziert den YS8003 für −10 °C bis 50 °C in trockenen Innenräumen; eine kältere Garage liegt also außerhalb seines Bereichs. Der YS8004 hat einen kabelgebundenen Fühler für −40 °C bis 105 °C und ist das Modell, das YoLink für Gefriergeräte empfiehlt.",
      },
      {
        question: "Warum einen ProbeHarbor-Fühler bauen statt YoLink zu kaufen?",
        answer:
          "Eher wegen der Offenheit als wegen der Hardware: kein proprietärer Hub, mehrere Fühler an einem Board, Leckkontakte im selben Konto und Software mit offenem Quellcode, die Messwerte von jedem Gerät annimmt, das eine HTTPS-Anfrage senden kann.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "YoLink-Ratgeber Temperatursensoren (Kit- und Modellpreise)",
        },
        {
          label: "YoLink-YS8003-Support (Handbücher)",
        },
        {
          label: "YoLink und Home Assistant",
        },
      ],
    },
  },
  sensorpush: {
    title: "ProbeHarbor vs. SensorPush",
    seoTitle: "DIY-Alternative zu SensorPush: WLAN-Frostfühler ohne Gateway",
    headline: "Eine DIY-Alternative zu SensorPush für Frostalarme aus der Ferne",
    description:
      "SensorPush braucht für Alarme unterwegs das G2-Gateway für 79,99 $. Ein ESP32-Fühler für 25 $ meldet selbst per WLAN. Kosten, Bauschritte und Grenzen.",
    summary:
      "SensorPush baut kleine, genaue Bluetooth-Sensoren ohne Monatsgebühr, aber für Alarme unterwegs brauchst du das G2 Wi‑Fi Gateway für 79,99 US$. Ein DIY-Fühler mit ESP32 meldet für etwa 25 $ an Teilen selbst per WLAN; du baust ihn, und SMS brauchen ProbeHarbor Pro.",
    lede: "SensorPush-Sensoren sind kompakt und genau: Der HT1 kostet 54,95 US$, der wassergeschützte HT.w 69,99 US$, beide ausgelegt für −40 °C bis 60 °C (−40 °F bis 140 °F) mit einem Jahr oder mehr pro Knopfzelle. Sie funken per Bluetooth, also brauchst du dein Handy in Reichweite oder das G2 Wi‑Fi Gateway für 79,99 US$, das Cloud-Zugriff, E-Mail-Alarme und eine API ohne Monatsgebühr bringt. Der DIY-Weg beginnt am anderen Ende: Ein ESP32 mit wasserdichtem Fühler, etwa 25 $ an Teilen, meldet selbst per WLAN an ProbeHarbor, wo E-Mail- und Chat-Alarme kostenlos sind und SMS mit Pro kommen.",
    whenProbeHarbor: [
      "Du willst Fernalarme, ohne ein Gateway zu kaufen",
      "Du willst einen wasserdichten Fühler am Rohr oder mehrere Fühler an einem Board",
      "Du willst Alarme per SMS, Chat-App oder Webhook oder einen Leckkontakt im selben Konto",
      "Du nutzt Home Assistant, ESPHome oder MQTT und willst die Messwerte dort haben",
    ],
    whenOther: [
      "Du willst einen kleinen fertigen Sensor, der ein Jahr oder länger mit einer Knopfzelle läuft, ohne Steckdose",
      "Du willst sehr genaue Lufttemperatur und Feuchte (typisch ±0,3 °C beim HT1) für Humidor, Instrumente oder Wein",
      "Du hast mehrere Sensoren in einem Bereich und kaufst gern einmal ein Gateway für 79,99 US$, ohne Monatsgebühr",
      "Du bist meist zu Hause, also reicht die Bluetooth-Reichweite zum Handy",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile. Nimm einen DHT22 dazu, wenn du auch Feuchte willst.',
      'Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta). Er überträgt WLAN und Geräteschlüssel per USB, sodass das Board ohne Gateway ins Internet meldet.',
      "Befestige den Fühler am kältesten Rohr und versorge das Board an einem trockenen Ort über ein USB-Netzteil.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein, damit auch ein ausgefallenes Board oder WLAN gemeldet wird.",
    ],
    limitations: [
      "Ein DS18B20 ist auf etwa ±0,5 °C genau; der HT1 ist bei Lufttemperatur besser, und der Fühler misst ohne DHT22 keine Feuchte.",
      "Das Board braucht USB-Strom; SensorPush-Sensoren laufen mit Knopfzelle, wo es keine Steckdose gibt.",
      "SMS- und Webhook-Alarme brauchen Pro (10 $ im Monat).",
      "Du baust ihn selbst: ein Board, ein Fühler und etwa zehn Minuten mit dem Web-Flasher.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Eigenbau: ESP32 / Pico / Arduino + DS18B20 oder DHT22",
        other: "Fertiger Bluetooth-Sensor",
      },
      {
        capability: "Anschaffungskosten",
        probeharbor: "Rund 25 US$ Teile pro Fühler",
        other: "54,95 US$ (HT1) oder 69,99 US$ (HT.w) pro Sensor",
      },
      {
        capability: "Alarme unterwegs",
        probeharbor: "Ja, Sensoren melden sich per WLAN",
        other: "Braucht das G2 Wi‑Fi Gateway (79,99 US$)",
      },
      {
        capability: "Laufende Kosten",
        probeharbor: "Free-Plan; Member 4 US$/Monat; Pro 10 US$/Monat für SMS",
        other: "Keine; Gateway-Cloud ohne Monatsgebühr",
      },
      {
        capability: "Für Räume mit Frost ausgelegt",
        probeharbor: "Ja (DS18B20-Fühler: −55 °C bis 125 °C (−67 °F bis 257 °F))",
        other: "Ja (−40 °C bis 60 °C (−40 °F bis 140 °F))",
      },
      {
        capability: "Alarmkanäle",
        probeharbor: "E-Mail, Push, Chat-Apps kostenlos; SMS, Webhooks in Pro",
        other: "In der App und per E-Mail; SMS nicht aufgeführt",
      },
      {
        capability: "Stromversorgung",
        probeharbor: "USB am Board",
        other: "Batterie: über 1 Jahr (HT1), über 2 Jahre (HT.w)",
      },
      {
        capability: "API",
        probeharbor: "HTTP-Datenversand in jedem Plan; API-Schlüssel in Pro",
        other: "API für die Gateway-Cloud",
      },
    ],
    faqs: [
      {
        question: "Funktioniert SensorPush ohne Gateway?",
        answer:
          "Ja, per Bluetooth, wenn dein Handy in Reichweite ist (SensorPush nennt rund 100 Meter (325 Fuß) bei Sichtverbindung). Um unterwegs Messwerte zu sehen oder Alarme zu bekommen, brauchst du das G2 Wi‑Fi Gateway.",
      },
      {
        question: "Verlangt SensorPush ein Abo?",
        answer:
          "Nein. Laut SensorPush hat der im G2 Wi‑Fi Gateway enthaltene Cloud-Dienst keine Monatsgebühr.",
      },
      {
        question: "Was ist für Frostalarme aus der Ferne günstiger?",
        answer:
          "Für einen Sensor mit Fernalarmen kostet SensorPush einmalig 134,94 US$ (HT1 plus Gateway). Ein ProbeHarbor-Fühler kostet rund 25 US$ an Teilen mit kostenlosen E-Mail-Alarmen, oder 100 US$ mehr pro Jahr, wenn du SMS mit Pro willst. Jeder weitere SensorPush-Sensor kostet 54,95 US$; jeder weitere ProbeHarbor-Fühler rund 25 US$, oder weniger, wenn sie sich ein Board teilen.",
      },
      {
        question: "Ist SensorPush genauer?",
        answer:
          "Bei der Lufttemperatur ja: SensorPush gibt für den HT1 typisch ±0,3 °C (±0,5 °F) an, ein DS18B20 liegt bei etwa ±0,5 °C (±1 °F). Für einen Frostalarm reicht beides locker, denn die Alarmschwelle sollte ohnehin ein paar Grad über 0 °C (32 °F) liegen.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        { label: "SensorPush HT1 Sensor (54,95 US$)" },
        { label: "SensorPush HT.w wassergeschützter Sensor (69,99 US$)" },
        { label: "SensorPush G2 Wi‑Fi Gateway (79,99 US$; Cloud, Alarme, API)" },
      ],
    },
  },
  shelly: {
    title: "ProbeHarbor vs. Shelly H&T",
    seoTitle: "Shelly H&T in der frostigen Garage? Lieber ein DIY-Rohrfühler",
    headline: "Shelly H&T Gen3 vs DIY-Frostfühler für unbeheizte Räume",
    description:
      "Shelly gibt den H&T Gen3 für 0–40 °C an, er ist also nicht für eine Garage mit Frost gebaut. Ein ESP32-Rohrfühler für 25 $ schon. Abdeckung, Schritte, Grenzen.",
    summary:
      "Der Shelly H&T Gen3 ist ein ordentlicher WLAN-Raumsensor mit E-Paper-Display, MQTT und Webhooks, aber Shelly gibt ihn nur für 0 °C bis 40 °C an, womit er für Räume mit echtem Frost ausscheidet. Ein DIY-ESP32 mit einem weit unter null ausgelegten Fühler am Rohr ist genau dafür gebaut.",
    lede: "Der Shelly H&T Gen3 läuft rund ein Jahr mit vier AA-Batterien oder über USB‑C, zeigt Temperatur und Luftfeuchte auf einem E-Paper-Display und spricht WLAN, MQTT und Webhooks; Shelly Cloud kann Push- und E-Mail-Benachrichtigungen schicken, wenn er offline geht oder die Batterien schwach werden. Für einen beheizten Raum ist er ein guter Sensor. Shelly nennt als Betriebsbereich aber 0 °C bis 40 °C und 30–70 % Luftfeuchte; eine unbeheizte Garage oder ein Kriechkeller in einer Kältewelle liegt also außerhalb seiner Spezifikation. Die DIY-Lösung ist ein ESP32 mit wasserdichtem DS18B20-Fühler, ausgelegt bis −55 °C, am Rohr, der an ProbeHarbor meldet. Shelly-Sensoren in beheizten Räumen können über Home Assistant trotzdem an ProbeHarbor liefern.",
    whenProbeHarbor: [
      "Der Raum kann unter 0 °C (32 °F) fallen, also außerhalb des spezifizierten Bereichs des Shelly H&T",
      "Du willst den Messwert am Rohr unter der Dämmung, nicht die Raumluft",
      "Du willst Frost-, Leck- und Offline-Alarme und eine Prognosewarnung, ohne Automatisierungen zu bauen",
      "Du willst, dass andere im Haushalt die Alarme über Haushaltseinladungen bekommen",
    ],
    whenOther: [
      "Du überwachst einen beheizten Raum: Keller, Hauswirtschaftsraum oder Wohnbereich",
      "Du willst einen fertigen Batteriesensor mit Display und ohne Verkabelung",
      "Du nutzt schon Home Assistant oder MQTT und schreibst die Temperatur-Automation selbst",
      "Offline- und Batteriewarnungen von Shelly Cloud reichen dir",
    ],
    diySteps: [
      'Kauf einen ESP32, einen wasserdichten DS18B20-Fühler und einen 4,7-kΩ-Widerstand, zusammen etwa 25 $; das <a class="text-link" href="/about/esp32-freeze-kit">ESP32-Frostkit</a> listet die genauen Teile.',
      'Installiere die Firmware in Chrome oder Edge mit dem <a class="text-link" href="/flash">Web-Flasher</a> (Beta). Er überträgt WLAN und Geräteschlüssel per USB und bestätigt den ersten Messwert.',
      "Befestige den Fühler am kältesten Rohr, unter der Dämmung, falls vorhanden, und bring das Board trockener und wärmer unter als den Fühler.",
      "Setze unter Dashboard → Alerts eine Frostschwelle zwischen 34 °F und 38 °F (1–3 °C) und schalte den Ausfallalarm ein, damit auch ein ausgefallenes Board oder WLAN gemeldet wird.",
      'Lass deine Shelly H&Ts in beheizten Räumen. Die Shelly-Integration von Home Assistant liest sie lokal, und <code>thermaltrace.push</code> kann diese Messwerte auch an ProbeHarbor schicken (siehe <a class="text-link" href="/integrations/home-assistant#push">Home-Assistant-Anleitung</a>).',
    ],
    limitations: [
      "Kein Display am Sensor: Den Fühler liest du in der App oder im Dashboard ab.",
      "Das Board braucht USB-Strom; der H&T läuft rund ein Jahr mit AA-Batterien.",
      "Ohne DHT22 keine Luftfeuchte; der H&T misst beides.",
      "SMS- und Webhook-Alarme brauchen Pro (10 $ im Monat).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 oder DHT22",
        other: "Fertiger WLAN-Sensor mit E-Paper-Display",
      },
      {
        capability: "Betriebstemperatur",
        probeharbor: "DS18B20-Fühler: −55 °C bis 125 °C",
        other: "0 °C bis 40 °C",
      },
      {
        capability: "Fühler am Rohr",
        probeharbor: "Ja (wasserdichter DS18B20 am Rohr)",
        other: "Nein; misst die Luft am Gerät",
      },
      {
        capability: "Stromversorgung",
        probeharbor: "USB-Strom am Board",
        other: "4 AA-Batterien (rund 1 Jahr) oder USB‑C",
      },
      {
        capability: "Alarme",
        probeharbor: "Frostschwelle per E-Mail, Push, Chat-Apps; SMS mit Pro; Ausfallalarm",
        other:
          "Shelly Cloud: Push oder E-Mail bei Offline und schwacher Batterie; Temperaturschwellen über Actions",
      },
      {
        capability: "Lokale Integrationen",
        probeharbor: "Home Assistant (HACS), ESPHome, MQTT-Bridge",
        other: "MQTT und Webhooks (URL-Aktionen); Home-Assistant-Integration",
      },
      {
        capability: "Leck-/Hochwasserkontakte",
        probeharbor: "Ja, Alarm automatisch bei Nässe",
        other: "Nicht bei diesem Gerät",
      },
    ],
    faqs: [
      {
        question: "Kann man einen Shelly H&T in einer unbeheizten Garage nutzen?",
        answer:
          "Shelly gibt für den H&T Gen3 eine Betriebstemperatur von 0 °C bis 40 °C an. Eine Garage, die unter null fällt, liegt außerhalb dieses Bereichs; für einen Frostalarm dort ist er das falsche Werkzeug.",
      },
      {
        question: "Sendet der Shelly H&T Temperaturalarme?",
        answer:
          "Shelly Cloud hat Push- und E-Mail-Schalter für Offline, schwache Batterie und Geräteprobleme. Über- oder Unterschreiten einer Temperatur richtest du als Action ein, die beim Überschreiten einer Schwelle eine Webadresse aufruft, und laut Shelly brauchen Actions eine Internetverbindung.",
      },
      {
        question: "Kann ein Shelly-Gerät Messwerte an ProbeHarbor senden?",
        answer:
          "Ja. Der einfachste Weg für einen H&T führt über Home Assistant, dessen Shelly-Integration ihn lokal liest, und dann über den Dienst thermaltrace.push. Die Anleitung mit ESPHome- und Shelly-Rezepten unter probeharbor.dev/about/esphome-shelly-recipes erklärt das direkte Senden von Shelly-Plus- und Gen2-Modulen.",
      },
    ],
    sources: {
      checkedOn: "Dezember 2026",
      links: [
        {
          label: "Technische Daten des Shelly H&T Gen3 (Shelly-Wissensdatenbank)",
        },
        {
          label: "Benachrichtigungen und Actions beim Shelly H&T Gen3",
        },
        {
          label: "Home Assistant: Shelly-Integration",
        },
        {
          label: "Technische Daten des wasserdichten DS18B20 (Adafruit)",
        },
      ],
    },
  },
} satisfies CompareGuideOverlay;
