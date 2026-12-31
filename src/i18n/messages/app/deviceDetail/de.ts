import type { DeviceDetailMessages } from "./en";

const de: DeviceDetailMessages = {
  pushDevice: "Push-Gerät",
  pullFeed: "Abruf-Feed",
  subtitleWithSpace: "{space} · {source}",
  allDevices: "← Alle Geräte",
  notices: {
    deviceSaved: "Gerät gespeichert.",
    sensorsSaved: "Sensoren gespeichert.",
    sensorDeleted: "Sensor gelöscht.",
    sensorAdded: "Sensor hinzugefügt.",
    sensorReplaced: {
      one: "Sensor ersetzt: {count} Messwert verschoben.",
      other: "Sensor ersetzt: {count} Messwerte verschoben.",
    },
    saveError: "Das konnte nicht gespeichert werden. Prüfe das Formular und versuche es erneut.",
  },
  replaceErrors: {
    same_sensor: "Wähle zwei verschiedene Sensoren.",
    kind_mismatch: "Beide Sensoren müssen vom gleichen Typ sein (Temperatur mit Temperatur).",
    sensor_not_found: "Einer dieser Sensoren gehört nicht mehr zu diesem Objekt.",
    failed: "Der Sensor konnte nicht ersetzt werden. Es wurde nichts geändert.",
  },
  latestReadings: "Aktuelle Messwerte",
  status: {
    title: "Status",
    health: "Zustand",
    healthHowSummary: "So wird der Wert berechnet",
    healthHow:
      "Der Wert zeigt das schwerwiegendste gefundene Problem, in dieser Reihenfolge geprüft: deaktiviert (25) oder nie gesehen (30); ein nasser Wassersensor (10–20); seit einem Tag (20) oder seit 2 Stunden (45) kein Upload; festhängende Messwerte (40); Akku bei 15 % oder weniger (55) oder voraussichtlich höchstens 14 Tage Laufzeit (60); WLAN auf oder unter deiner Signalschwelle (65). Ohne all das ist es gesund (95).",
    batteryHow:
      "Die verbleibenden Tage setzen voraus, dass der Akku weiter mit der Rate der letzten 7 Tage sinkt. Sie erscheinen nur, wenn er über mindestens einen halben Tag mehr als 0,5 % pro Tag gefallen ist.",
    lastSeen: "Zuletzt gesehen",
    never: "Nie",
    battery: "Akku",
    wifiSignal: "WLAN-Signal",
    firmware: "Firmware",
    updateTo: "Auf {version} aktualisieren",
    tlsUnverified:
      "Diese Sonde kann das Zertifikat von ProbeHarbor nicht prüfen, ihre Verbindung ist daher nicht vor Manipulation geschützt. Messwerte kommen weiterhin an. Meist hat die Zertifizierungsstelle der Website gewechselt; ein Firmware-Update behebt das.",
    lastCrash: "Letzter Absturz",
    crashWhen: "Gemeldet {age}",
    crashIn: "Angehalten in {fn}",
    crashAt: "Angehalten bei {addr}",
    crashCause: "Ursache",
    crashTask: "Task",
    crashHelp:
      "Die Sonde ist danach neu gestartet und läuft weiter. Wenn es wieder passiert, melde es mit den Details unten.",
    crashDetails: "Details für einen Fehlerbericht",
    crashBuild: "Abgestürzter Build: {version} ({elf})",
    crashBuildUnknown: "Abgestürzter Build {elf}: keine Funktionsnamen dafür",
    crashStackNote:
      "Beim ESP32-C3 sind das wahrscheinliche Aufrufer aus dem Stack, keine exakte Aufrufkette.",
    crashWatchdog: "Vom Watchdog neu gestartet: die Sonde reagierte nicht mehr",
    crashWatchdogNote:
      "Der Watchdog startet die Sonde neu, wenn ihre Hauptschleife eine Minute lang hängt. Die Adressen unten zeigen, wo der Chip war, als der Watchdog auslöste (meist der Leerlauf-Task), nicht den Code, der hing.",
    crashReport: "Auf GitHub melden",
    state: "Status",
    disabled: "Deaktiviert: Messwerte werden ignoriert",
    noReadingsYet:
      "Noch keine Messwerte. Richte das Gerät auf seine Ingest-URL aus (siehe Verbindung unten); Sensoren erscheinen mit dem ersten Upload.",
  },
  chart: {
    title: "Letzte 24 Stunden",
    fullHistory: "Gesamter Verlauf",
    empty: "Keine Temperatur- oder Feuchtigkeitswerte in den letzten 24 Stunden.",
    error:
      "Das Diagramm konnte nicht geladen werden. Der gesamte Verlauf funktioniert vielleicht trotzdem.",
  },
  phoneSetup: {
    title: "Mit dem Handy einrichten",
    intro:
      "Für eine Sonde, die ihr Netz ProbeHarbor-Setup zeigt (neu oder nach 5 Sekunden BOOT gedrückt). Mit der Handykamera scannen.",
    copyKey:
      "Öffne diese Seite auf dem Handy, zeige den Geräteschlüssel an und tippe auf Kopieren.",
    joinNetworkCode:
      "Verbinde dich mit dem Netz {network} der Sonde. Ihre Einrichtungsseite öffnet sich: WLAN wählen, den Kopplungscode dort eingeben, wo der Geräteschlüssel verlangt wird, Speichern.",
    joinNetwork:
      "Verbinde dich mit dem Netz {network} der Sonde. Ihre Einrichtungsseite öffnet sich: WLAN wählen, Schlüssel einfügen, Speichern.",
    hint: "Öffnet sich die Seite nicht, rufe 192.168.4.1 auf. Die Sonde schließt ihr Netz nach 3 Minuten ohne Nutzung; starte sie neu, um es erneut zu versuchen.",
  },
  pairing: {
    button: "Sonde koppeln",
    newCode: "Neuer Code",
    making: "Code wird erstellt…",
    hint: "Gib diesen Code dort ein, wo die Sonde ihren Geräteschlüssel verlangt: auf ihrer Einrichtungsseite (Handy) oder auf /flash. Er gilt nur einmal.",
    validUntil: "Gültig bis {time}",
    expired: "Dieser Code ist abgelaufen. Erstelle einen neuen.",
    error: "Der Code konnte nicht erstellt werden. Versuche es erneut.",
    phoneStep: "Tippe oben auf Sonde koppeln und behalte den Code im Blick.",
    waiting: "Warte darauf, dass die Sonde ihn verwendet…",
    paired: "Gekoppelt ✓ mit {chip} um {time}",
    pairedHint:
      "Die Sonde nutzt jetzt ihren neuen Schlüssel; ihr nächster Messwert erscheint hier innerhalb einer Minute.",
    replaced: "Ein neuerer Code hat diesen ersetzt.",
  },
  healthLabels: {
    healthy: "In Ordnung",
    watch: "Beobachten",
    at_risk: "Gefährdet",
    offline: "Offline",
  },
  healthDetails: {
    disabled: "Gerät deaktiviert",
    waiting: "Warte auf ersten Messwert",
    floodWet: "Wasser-/Leckkontakt nass",
    noData: {
      one: "Seit {count} Tag keine Daten, Stromversorgung/WLAN prüfen",
      other: "Seit {count} Tagen keine Daten, Stromversorgung/WLAN prüfen",
    },
    stale: "Fühlerdaten veraltet, Stromversorgung/WLAN prüfen",
    batteryLow: "Akku {pct} % – bald ersetzen",
    batteryDays: "Akku noch ~{days} Tage",
    weakRssi: "Schwaches Signal ({rssi} dBm)",
    healthy: "Meldet sich, Wasserkontakte trocken",
  },
  batteryEta: {
    replaceSoon: "Bald ersetzen",
    days: "~{count} Tage",
    weeks: "~{count} Wo.",
  },
  sensors: {
    title: "Sensoren ({count})",
    noneYetPush:
      "Noch keine: Sie werden beim ersten Upload automatisch aus den JSON-Schlüsseln angelegt.",
    noneYetPull: "Noch keine: Sie erscheinen nach dem nächsten Feed-Abruf.",
    intro: "Benenne sie nach dem, was sie messen. Ein Klick auf Speichern gilt für alle Sensoren.",
    name: "Name",
    latest: "Aktuell",
    type: "Typ",
    showOnHome: "Auf Start anzeigen",
    moreJsonKey: "Mehr: JSON-Schlüssel",
    offsetSummary: " · Korrektur {offset}",
    jsonKey: "JSON-Schlüssel",
    unit: "Einheit",
    unitPlaceholder: "Standard des Typs",
    offset: "Kalibrierkorrektur",
    offsetHint: "Wird zu jedem Messwert addiert. Die Rohwerte bleiben unverändert.",
    offsetHintFahrenheit: "Temperatur-Offsets sind in °F: 1 °C entspricht 1,8 °F.",
    deleteConfirm: "Sensor „{name}“ und seinen Verlauf löschen?",
    deleteSensor: "Sensor löschen",
    saveSensors: "Sensoren speichern",
    addByHand: "Sensor manuell hinzufügen",
    addHint:
      "Nur nötig, um vor dem ersten Upload einen Namen festzulegen; sonst werden Schlüssel automatisch angelegt.",
    addLabelPlaceholder: "Garagenrohr",
    addSensor: "Sensor hinzufügen",
  },
  kinds: {
    temperature: "Temperatur",
    humidity: "Luftfeuchte",
    co2: "CO₂",
    pressure: "Luftdruck",
    pm25: "PM2.5",
    voc: "VOC",
    level: "Wasser-/Pumpensumpfstand",
    energy: "Energie",
    door: "Tür",
    power: "Strom",
    flood: "Wasser / Leck",
    motion: "Bewegung",
    generic: "Allgemein",
  },
  boolValues: {
    open: "Offen",
    closed: "Geschlossen",
    on: "An",
    off: "Aus",
    wet: "Nass",
    dry: "Trocken",
    detected: "Erkannt",
    clear: "Keine",
  },
  settings: {
    title: "Einstellungen",
    name: "Name",
    pullFeedHtml:
      'Name und An/Aus dieses Feeds findest du unter <a class="text-link" href="/dashboard/devices?view=setup&amp;tab=pull">Abruf-Feeds</a>.',
    space: "Bereich",
    spacePlaceholder: "Garage, Dachboden, Kriechkeller…",
    spaceHint: "Wo es steht. Wird für die Schutzabdeckung und den Text von Alarmen verwendet.",
    enabled: "Aktiviert (ohne Haken: Uploads werden ignoriert und es löst keine Alarme aus)",
    save: "Speichern",
  },
  connection: {
    title: "Verbindung",
    sendsJsonHtml:
      "Das Gerät sendet JSON an <code>{url}</code>. Sein Schlüssel beginnt mit <code>{prefix}</code>.",
    checkPayload: "Payload prüfen",
    browserFlasher: "Browser-Flasher",
    ingestDocs: "Ingest-Doku",
    accepted: {
      one: "Letzte 7 Tage: {count} Upload angenommen",
      other: "Letzte 7 Tage: {count} Uploads angenommen",
    },
    rejected: ", {count} abgelehnt",
    end: ".",
  },
  camera: {
    title: "Kamera",
    take: "Bild aufnehmen",
    waiting: "Warten auf die Kamera …",
    waitingHint:
      "Die Kamera meldet sich etwa einmal pro Minute, es kann also rund eine Minute dauern.",
    arrived: "Neues Bild empfangen.",
    noAnswer:
      "Die Kamera hat kein Bild geschickt. Prüfe, ob sie Strom und WLAN hat, und versuche es erneut.",
    limit:
      "Diese Kamera hat das Tageslimit von {count} Bildern erreicht. Es wird um Mitternacht UTC zurückgesetzt.",
    failed: "Das Bild konnte nicht angefordert werden. Versuche es erneut.",
    none: "Noch keine Bilder.",
    latest: "Neuestes Bild, aufgenommen {time}. Nicht live.",
    older: "Früheres Bild, aufgenommen {time}.",
    alt: "Bild dieser Kamera, aufgenommen {time}",
    loadError: "Dieses Bild konnte nicht geladen werden.",
    earlier: "Frühere Bilder",
    delete: "Bild löschen",
    deleteConfirm: "Dieses Bild löschen? Das kann nicht rückgängig gemacht werden.",
    deleted: "Bild gelöscht.",
    deleteFailed: "Das Bild konnte nicht gelöscht werden. Versuche es erneut.",
    late: "Die Kamera hat sich zuletzt {time} gemeldet. Vielleicht ist sie aus oder offline.",
    motionToggle: "Auf Bewegung achten",
    motionHint:
      "Die Kamera vergleicht Bilder, schickt eines, wenn sich etwas bewegt (höchstens alle 5 Minuten, 30 pro Tag), und meldet es als Bewegungssensor, den du in Alarmregeln nutzen kannst. Lampen, Schatten und Bildschirme können sie auslösen, und im Dunkeln sieht sie nichts.",
    motionOn: "Gespeichert. Die Kamera beginnt in etwa einer Minute.",
    motionOff: "Gespeichert. Die Kamera hört in etwa einer Minute auf.",
    motionFailed: "Das konnte nicht gespeichert werden. Versuche es erneut.",
    moved: "Bewegung",
    movedCaption: "Aufgenommen, weil sich etwas bewegt hat.",
    needsPro: "Für Bilder brauchst du den Pro-Tarif.",
    plans: "Tarife ansehen",
    privacy:
      "Nur Eigentümer, Mitglieder und Betrachter dieses Haushalts sehen diese Bilder. Sie werden nach 30 Tagen gelöscht.",
  },
  maintenance: {
    title: "Wartung",
    downloadDiagnostics: "Diagnose herunterladen",
    historyChart: "Verlaufsdiagramm",
    diagnosticsHint:
      "Die Diagnose ist eine geschwärzte JSON-Datei, die du an einen Fehlerbericht oder eine Support-E-Mail anhängen kannst.",
    moveTo: "In ein anderes Objekt verschieben",
    moveDevice: "Gerät verschieben",
  },
  danger: {
    title: "Schlüssel und Entfernen",
    rotateTitle: "Ingest-Schlüssel erneuern",
    rotateBody:
      "Erstellt einen neuen Schlüssel. Der alte funktioniert sofort nicht mehr; flashe das Gerät neu oder aktualisiere es.",
    rotateConfirm:
      "Diesen Ingest-Schlüssel erneuern? Der alte Schlüssel funktioniert sofort nicht mehr.",
    rotateButton: "Schlüssel erneuern",
    deleteTitle: "Gerät löschen",
    deleteBody:
      "Entfernt das Gerät, seine Sensoren und deren Verlauf. Kann nicht rückgängig gemacht werden.",
    deleteConfirm: "„{name}“, seine Sensoren und deren Verlauf löschen?",
    deleteButton: "Gerät löschen",
  },
  replace: {
    summary: "Sensor ersetzen…",
    title: "Sensor ersetzen",
    intro:
      "Einen defekten Fühler oder eine ganze Platine getauscht? Sobald der neue Sensor einen Messwert gesendet hat, übertrage den Verlauf des alten darauf, damit Diagramme, Berichte und Alarme als ein Sensor weiterlaufen.",
    confirm:
      "Den gesamten Verlauf vom alten auf den neuen Sensor übertragen und den alten Sensor löschen? Das kann nicht rückgängig gemacht werden.",
    oldSensor: "Alter Sensor (ausgemustert)",
    newSensor: "Neuer Sensor",
    choose: "Auswählen…",
    bullets: [
      "Der neue Sensor übernimmt den Namen des alten, sodass Regeln, die nach Namen filtern, weiter funktionieren.",
      "Sensorbezogene Schwellenwerte, die Innenreferenz und der Türverlauf gehen mit über.",
      "Jeder Fühler behält seine eigene Kalibrierkorrektur; alte Messwerte werden angepasst, damit frühere Diagramme genau gleich aussehen.",
      "Der alte Sensor wird gelöscht. Sendet er wieder, erscheint er als neuer, leerer Sensor.",
    ],
    button: "Sensor ersetzen",
  },
};

export default de;
