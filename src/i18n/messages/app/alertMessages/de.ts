import type { AlertMessages } from "./en";

const de: AlertMessages = {
  threshold: {
    freezeDetail:
      "{label} hat {temp} {unit} (auf oder unter dem Frost-Schwellenwert {threshold} {unit}).",
    freezeDetailDwell:
      "{label} hat {temp} {unit} (seit {minutes}+ Min. auf oder unter dem Frost-Schwellenwert {threshold} {unit}).",
    /** Appended to a freeze line when the reading is a few minutes old or more. */
    readingAge: " Letzte Messung {age}.",
    humidityDetail:
      "Luftfeuchte bei {label} liegt bei {humidity} % (über dem Schwellenwert {threshold} %).",
    titleFreeze: "Frost: {label} {temp} {unit}",
    titleMore: " (+{count} weitere)",
    titleHumidityNote: ", hohe Luftfeuchte",
    titleHumidity: "Hohe Luftfeuchte: {label} {humidity} %",
    titleFallback: "Temperaturalarm",
    escalated: "Eskaliert: {title}",
  },
  flood: {
    title: "Alarm: Wasserschaden / Leck",
    detail: "Wasserschaden-/Leck-Sensor {label} ist nass.",
  },
  power: {
    title: "Strom aus",
    detail: "{label} meldet: Strom ist aus.",
    footer:
      "Heizungen, Heizbänder und Sumpfpumpen an diesem Stromkreis sind möglicherweise auch aus.",
  },
  forecast: {
    title: "Frostgefahr laut Vorhersage",
    detail:
      "Die Außenvorhersage erreicht {temp} {unit} innerhalb von {hours} Std. (Frost-Schwellenwert {threshold} {unit}).",
  },
  rate: {
    title: "Schnelle Temperaturänderung",
    detail:
      "{label} hat sich in der letzten Stunde um {delta} {unit} verändert (Schwellenwert ±{threshold} {unit}).",
  },
  battery: {
    title: "Akku eines Geräts schwach",
    detail: "Akku von {device} liegt bei {pct} % (Schwellenwert {threshold} %).",
    trendTitle: "Alarm: Akku-Trend",
    trendBody: "{device}: {trend}",
  },
  rssi: {
    title: "Signal eines Geräts schwach",
    detail: "Signal von {device} liegt bei {rssi} dBm (Schwellenwert {threshold} dBm).",
  },
  outage: {
    title: "Alarm: Geräteausfall",
    never: "{device} hat noch nie einen Messwert gemeldet.",
    silent:
      "{device} meldet sich seit {hours} Stunden nicht (Ausfall-Schwellenwert {threshold} Std.).",
    probeSilent:
      "{device} meldet sich weiterhin, aber der Messwert {sensor} fehlt seit {hours} Stunden (Ausfall-Schwellenwert {threshold} Std.). Prüfe diesen Fühler und seine Verkabelung, oder blende den Sensor unter Geräte aus, wenn du ihn entfernt hast.",
    stillOffline: {
      one: "{count} weiteres Gerät ist seit früheren Alarmen noch offline.",
      other: "{count} weitere Geräte sind seit früheren Alarmen noch offline.",
    },
    probesStillSilent: {
      one: "{count} weiterer Fühler ist seit früheren Alarmen noch stumm.",
      other: "{count} weitere Fühler sind seit früheren Alarmen noch stumm.",
    },
  },
  runway: {
    title: "Zeit bis zum Frost",
  },
  nws: {
    title: "NWS-Frost-/Kältewarnung (USA)",
    fallback:
      "Eine Frost-/Kältewarnung des US-Wetterdienstes (NWS) gilt in der Nähe deiner Wetterstadt.",
  },
  rule: {
    title: "Alarmregel ausgelöst",
  },
  stuck: {
    titleOne: "{label} prüfen: Messwerte wirken eingefroren",
    titleMany: "{count} Fühler prüfen: Messwerte wirken eingefroren",
  },
  /** One recap after quiet hours end, listing the alerts they held. */
  quietSummary: {
    title: "Während der Ruhezeit",
    intro: "Diese Alarme wurden während der Ruhezeit zurückgehalten:",
    more: "…und {count} weitere.",
  },
  recovery: {
    freezeTitle: "Entwarnung: Temperaturen sind wieder normal",
    freezeBodyEmpty: "Wieder normal. Der Alarm ist geschlossen; nichts zu tun.",
    freezeBody:
      "Wieder normal: {temps} (Frostgrenze {threshold} {unit}). Der Alarm ist geschlossen; nichts zu tun.",
    freezeTemp: "{label} {temp} {unit}",
    floodTitle: "Entwarnung: Leck-Sensoren sind trocken",
    floodBody:
      "Kein Leck-Sensor meldet mehr Nässe. Der Alarm ist geschlossen; sieh zur Sicherheit einmal an der Stelle nach.",
    powerTitle: "Entwarnung: Strom ist wieder da",
    powerBody:
      "Alle Strom-Sensoren melden wieder „an“. Der Alarm ist geschlossen; prüfe, ob Heizungen und Pumpen wieder laufen.",
    outageTitle: "Entwarnung: Geräte melden sich wieder",
    outageBody: "Alle Geräte und Fühler melden sich wieder. Der Ausfall-Alarm ist geschlossen.",
    stuckTitle: "Entwarnung: Fühler-Messwerte ändern sich wieder",
    stuckBody:
      "Der Fühler, der eingefroren wirkte, meldet wieder wechselnde Temperaturen. Der Alarm ist geschlossen.",
    doorTitle: "Erledigt: Tür-Alarm aufgehoben",
    doorBody:
      "Die Tür-Regel, die alarmiert hat, trifft nicht mehr zu (zum Beispiel wurde die Tür geschlossen). Der Alarm ist geschlossen.",
  },
  context: {
    doorOpen: "Ein Tür-Sensor ist offen. Rechne mit schnellerem Wärmeverlust, bis die Tür zu ist.",
  },
  delivery: {
    smsLine: "{title}: {body}",
    snooze: "24 Std. pausieren: {url}",
    ack: "Als erledigt markieren: {url}",
    openDashboard: "Dashboard öffnen",
    alertSettings: "Alarm-Einstellungen",
    footerNote: "Du erhältst diese Nachricht, weil Alarme für dein Konto aktiviert sind.",
    eyebrow: {
      flood: "Leck-Alarm",
      power: "Strom aus",
      outage: "Ausfall",
      forecast: "Vorhersage",
      battery: "Akku",
      runway: "Zeit bis zum Frost",
      rate: "Änderungsrate",
      rssi: "Signal",
      stuck: "Sensor-Check",
      rule: "Regel",
      threshold: "Frost / Schwellenwert",
      recovery: "Entwarnung",
      default: "Alarm",
    },
  },
  kindLabels: {
    threshold: "Frost oder Luftfeuchte",
    freeze: "Frost",
    flood: "Leck",
    power: "Strom aus",
    runway: "Zeit bis zum Frost",
    forecast: "Frost laut Vorhersage",
    nws: "Wetterdienst-Warnung",
    rate: "Schneller Temperaturabfall",
    outage: "Sensor stumm",
    stuck: "Fühler hängt",
    rule: "Deine Regel",
    battery: "Akku schwach",
    rssi: "Schwaches WLAN",
    recovery: "Entwarnung",
    test: "Test",
    generic: "Nachricht",
    weekly_digest: "Wochenübersicht",
    monthly_report: "Monatsbericht",
    freeze_drill: "Frost-Übung",
  },
  kindFallback: "Alarm",
  channelLabels: {
    email: "E-Mail",
    discord: "Discord",
    telegram: "Telegram",
    slack: "Slack",
    teams: "Teams",
    sms: "SMS",
    whatsapp: "WhatsApp",
    push: "Browser-Push",
    pushover: "Pushover",
    ntfy: "ntfy",
    webhook: "Webhook",
    quiet_hours: "Ruhezeiten",
    snoozed: "pausiert",
    vacation: "Urlaubsmodus",
    disabled: "Alarme aus",
    incomplete: "Ziel fehlt",
    not_entitled: "Tarif-Upgrade nötig",
    push_not_configured: "Push (VAPID-Schlüssel fehlen auf dem Server)",
    push_no_subscription: "Push (zuerst diesen Browser anmelden)",
    push_delivery_failed: "Push (Zustellung fehlgeschlagen: neu anmelden)",
    push_load_failed: "Push (Abos konnten nicht geladen werden)",
    push_send_failed: "Push (Sendefehler)",
    sms_not_configured: "SMS (Twilio auf dem Server nicht eingerichtet)",
    channel_filter: "durch Routing-Regeln gefiltert",
    severity_filter: "durch Schweregrad-Routing gefiltert",
  },
  channelErrors: {
    smsNoPhone: "Keine SMS-Nummer in den Alarm-Einstellungen oder im Überschreibungsfeld.",
    smsSendFailed:
      "Twilio-SMS konnte nicht gesendet werden. Prüfe die Twilio-Zugangsdaten und die Zielnummer.",
    unknownKind: "Unbekannte Art von Kanaltest.",
  },
};

export default de;
