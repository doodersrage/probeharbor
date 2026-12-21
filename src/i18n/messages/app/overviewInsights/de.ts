import type { OverviewInsightsMessages } from "./en";

const de: OverviewInsightsMessages = {
  attention: {
    title: "Handlungsbedarf",
    quietUntil: "Stumm bis {date}",
    quieted: "Empfehlungen stummgeschaltet. Kritische Alarme werden weiterhin oben angezeigt.",
    endQuiet: "Stummschaltung beenden",
    hideTips: "Tipps 7 Tage ausblenden",
    hideCompanionTips: "Ergänzende Tipps ausblenden",
  },
  quickActions: {
    actions: "Aktionen",
    calmSummary: " · keine offenen Alarme · Bereich als geprüft markieren",
    title: "Schnellaktionen",
    subtitle:
      "Alarme bestätigen oder pausieren oder markieren, dass du einen Bereich geprüft hast.",
    snooze: "Pausieren",
    hoursShort: "{hours} Std.",
    spaceChecked: "Geprüfter Bereich",
    wholeProperty: "Gesamtes Objekt",
    checkedSpace: "Ich habe den Bereich geprüft",
    more: "Mehr ▾",
    client: {
      ackLatest: "Neuesten bestätigen",
      alertsClear: "Keine offenen Alarme",
      clearSnooze: "Pause beenden",
      snoozeMenu: "Pausieren ▾",
      snooze1h: "1 Stunde",
      snooze4h: "4 Stunden",
      snooze24h: "24 Stunden",
      handleAll: "Alle bearbeiten",
      confirmAll: "Alle {count} unbearbeiteten Alarme als bearbeitet markieren?",
      checkedJustNow: "Gerade eben geprüft",
      checkedMinutesAgo: "Vor {count} Min. geprüft",
      checkedHoursAgo: "Vor {count} Std. geprüft",
      requestFailed: "Anfrage fehlgeschlagen",
      alertsHandled: "Alarme bearbeitet.",
      alertAcknowledged: "Alarm bestätigt.",
      snoozeUpdated: "Pause aktualisiert.",
      markedChecked: "Als geprüft markiert.",
      actionFailed: "Aktion konnte nicht ausgeführt werden.",
    },
  },
  flash: {
    passwordUpdated: "Passwort aktualisiert.",
    prefsSaved: "Anzeigeeinstellungen gespeichert.",
    openSettings: "Einstellungen öffnen",
    prefsError: "Anzeigeeinstellungen konnten nicht gespeichert werden.",
    tryAgainInSettings: "In den Einstellungen erneut versuchen",
    checkedSaved: "Objekt als geprüft markiert.",
    checkedError: "Prüfstatus des Bereichs konnte nicht gespeichert werden. Versuche es erneut.",
    alertHandled: "Alarm als bearbeitet markiert.",
    snoozed: "Alarme pausiert.",
    snoozedFor: "Alarme für {hours} Std. pausiert.",
    snoozeCleared: "Pause beendet.",
    vacationSet: "Urlaubsmodus aktiviert.",
    vacationCleared: "Urlaubsmodus beendet.",
    vacationError:
      "Urlaubsmodus konnte nicht aktiviert werden. Wähle ein Rückkehrdatum in der Zukunft.",
  },
  extras: {
    summary: "Sensor-Extras",
    powerTitle: "Strom und Temperatur",
    powerSubtitle: "Abschaltzeit der Stromkreise im Vergleich zur Abkühlrate.",
    motionTitle: "Bewegung",
    motionSubtitle: "Aktivität in den letzten 24 Stunden.",
    openDevices: "Geräte öffnen",
  },
  airQuality: {
    title: "Luftqualität",
    subtitle: "Neueste Messwerte für CO₂, Feinstaub, VOC und Luftdruck.",
    pressureTitle: "Luftdruck",
    pressureSubtitle:
      "Letzter Messwert und die gemessene Änderung der letzten 3 Stunden. Keine Vorhersage.",
    trend: {
      steady: "stabil über 3 Std.",
      rising: "steigt um {delta} hPa in 3 Std.",
      falling: "fällt um {delta} hPa in 3 Std.",
      risingFast: "steigt schnell: {delta} hPa in 3 Std.",
      fallingFast: "fällt schnell: {delta} hPa in 3 Std.",
      pending: "Trend nach 3 Std. Messwerten",
    },
    watch: {
      one: "{count} Messwert über den üblichen Komfortbereichen einer Werkstatt.",
      other: "{count} Messwerte über den üblichen Komfortbereichen einer Werkstatt.",
    },
    kinds: {
      co2: "CO₂",
      pm25: "PM2,5",
      voc: "VOC",
      pressure: "Luftdruck",
    },
  },
  battery: {
    title: "Akkuverlauf",
    subtitle:
      "Rückgang laut den letzten Akku-Messwerten der Geräte. Die verbleibenden Tage setzen voraus, dass die Entladerate der letzten 7 Tage anhält.",
    daysRemaining: {
      one: "~{count} Tag Restlaufzeit bei diesem Verbrauch",
      other: "~{count} Tage Restlaufzeit bei diesem Verbrauch",
    },
    chartTitle: "Akku in % über die letzten Messwerte",
    dropped: "Akku seit {date} um {drop} % gesunken ({from} % → {to} %).",
    drainLast: "Bei diesem Verbrauch hält der Akku vielleicht noch {days}.",
    aboutOneDay: "~1 Tag",
    aboutDays: "~{count} Tage",
  },
  rssi: {
    title: "Signalstärke",
    subtitle:
      "WLAN-Signal, das jedes Gerät zuletzt gemeldet hat, in dBm (näher an 0 ist stärker). Schwache Verbindungen verlieren zuerst Messwerte.",
    quality: {
      strong: "stark",
      good: "gut",
      fair: "mittel",
      weak: "schwach",
    },
    samples: " · {count} Messungen",
    chartTitle: "RSSI über die letzten Messungen",
    trendHintHtml:
      "Der Verlauf erscheint, sobald einige Push-/Pull-Messwerte <code>rssi</code> enthalten.",
  },
  energy: {
    title: "Stromverbrauch",
    subtitle: "{label}: Heizungs-/Lastindikator vom Energiesensor.",
    stats: "Ø {avg} W · ~{kwh} kWh über die Messwerte · {age}",
    coolingLowPower:
      "Bereich kühlt um ~{rate}{unit}/h ab, während der Verbrauch niedrig ist. Die Heizung ist evtl. aus oder zu schwach.",
    loadActive: "Last aktiv (~{watts} W), während sich der Bereich erwärmt.",
  },
  claimsPack: {
    title: "Winterdokumentation",
    body: "Du hast gespeicherten Verlauf: Erstelle ein prüfbares Schadensdossier mit Frostdauer, Gerätetabellen und Alarmchronik, bevor du es für die Versicherung oder einen Streitfall brauchst.",
    generate: "Schadensdossier erstellen",
    included: "Was enthalten ist",
  },
  door: {
    title: "Türen",
    subtitle: "Öffnungen und ihr Einfluss auf die Temperatur im Raum.",
    recentTitle: "Letzte Öffnungen",
    openNow: "jetzt offen",
    none: "Noch keine Türöffnungen erfasst.",
    viewAll: "Alle unter Verlauf → Türen ansehen",
    coldAirHelp: "Kaltluft-Index = Minuten offen × Grad unter {freezing} draußen.",
  },
  chart: {
    expand: "Vergrößern",
    close: "Schließen",
    closeExpanded: "Vergrößertes Diagramm schließen",
    summaryItem: "{label}: jetzt {value}{unit}, niedrigster Wert {min}{unit}",
  },
  duration: {
    seconds: "{count} Sek.",
    minutes: "{count} Min.",
    hoursMinutes: "{hours} Std. {minutes} Min.",
    hours: "{hours} Std.",
  },
  age: {
    never: "nie",
    justNow: "gerade eben",
    minutesAgo: "vor {count} Min.",
    hoursAgo: "vor {count} Std.",
    daysAgo: "vor {count} T.",
  },
  summaries: {
    doorOpenNow: "Tür gerade offen",
    doorOpenFalling: "{labels}: Bereich kühlt um ~{rate}{unit}/h ab, solange offen.",
    doorStillOpen: "{labels} noch offen ({duration}).",
    doorVsTemp: "Tür und Temperatur",
    doorVsTempDetail:
      "Türen ~{minutes} Min. in 24 Std. offen; Bereich zuletzt um ~{rate}{unit}/h abgekühlt.",
    coldAir: "Kaltluft eingedrungen",
    coldAirDetail:
      "Türen ~{minutes} Min. offen bei {outdoor}{unit} draußen (Kaltluftindex ~{index}).",
    doorActivity: "Türaktivität",
    doorActivityDetail: "Etwa {minutes} Minuten offen in den letzten 24 Stunden.",
    powerOffNow: "Strom gerade aus",
    powerOffFalling: "{labels} aus: Bereich kühlt um ~{rate}{unit}/h ab.",
    powerOffCurrently: "{labels} ist derzeit aus.",
    powerOffVsTemp: "Stromausfall und Temperatur",
    powerOffVsTempDetail:
      "Stromkreise ~{minutes} Min. in 24 Std. aus; Bereich um ~{rate}{unit}/h abgekühlt (draußen {outdoor}{unit}).",
    motionDetected: "Bewegung erkannt",
    motionActiveNow: "{labels} gerade aktiv.",
    recentActivity: "Letzte Aktivität",
    recentActivityDetail:
      "Bewegungsmelder ~{minutes} Min. aktiv in den letzten 24 Stunden: hilfreich, um Türöffnungen zuzuordnen.",
    quietSpace: "Ruhiger Bereich",
    quietSpaceDetail:
      "Wenig Bewegung in den letzten 24 Stunden: Leere Garagen bleiben nachts kälter.",
    feedLastSeen: "Zuletzt gesehen {age}",
    feedSensors: { one: "{count} Sensor", other: "{count} Sensoren" },
  },
  thermostat: {
    hints: {
      notConfigured:
        "Thermostatwerte sind auf dieser Website nicht verfügbar. Frühere Werte bleiben in deinem Verlauf, und du kannst das Thermostat unter Dashboard → Devices trennen.",
      nestNetwork: "Google Nest ist nicht erreichbar, versuche es in einer Minute erneut.",
      sdmDisabledUrl:
        "Aktiviere die Smart Device Management API in Google Cloud und lade dann neu: {url}",
      sdmDisabled:
        "Aktiviere die Smart Device Management API im Google-Cloud-Projekt, zu dem dein Nest-OAuth-Client gehört.",
      nestAuth:
        "Die Nest-Autorisierung ist evtl. abgelaufen: Trenne die Verbindung und verbinde dann erneut.",
      nestError: "Nest hat einen Fehler gemeldet, versuche es erneut oder verbinde neu.",
      noToken: "Verbinde dein Thermostat erneut, um den Zugriff wiederherzustellen.",
      ecobeeNetwork: "Ecobee ist nicht erreichbar, versuche es in einer Minute erneut.",
      ecobeeError: "Ecobee ist nicht erreichbar, versuche es erneut oder verbinde neu.",
    },
    modes: {
      heat: "Heizen",
      cool: "Kühlen",
      off: "Aus",
      heatcool: "Heizen/Kühlen",
      auto: "Auto",
      auxheatonly: "Nur Zusatzheizung",
      eco: "Eco",
    },
    setpoint: "Soll {temp}{unit}",
    annotation: {
      house: "Hausthermostat: {temp}°F",
      setTo: "Soll {temp}°F",
      inMode: {
        heat: "im Heizmodus",
        cool: "im Kühlmodus",
        off: "ausgeschaltet",
        heatcool: "im Heiz-/Kühlmodus",
        auto: "im Automatikmodus",
        auxheatonly: "im Zusatzheizungsmodus",
        eco: "im Eco-Modus",
      },
      sentence:
        "{parts}. Dieser Alarm stammt aus einem unbeheizten Bereich, der erwartungsgemäß kälter ist.",
      separator: ", ",
    },
  },
};

export default de;
