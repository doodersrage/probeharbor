import type { WiringMessages } from "./en";

const messages: WiringMessages = {
  title: "Schaltpläne für ESP32-Sensoren",
  description:
    "Sieh, an welchen Pin jeder Sensor bei deinem ESP32, ESP32-S3 oder ESP32-C3 kommt: DS18B20, DHT22, I²C-Sensoren, Leck- und Türkontakte und Akku.",
  breadcrumbHome: "Startseite",
  breadcrumb: "Schaltpläne",
  kicker: "Hardware",
  heading: "Welches Kabel kommt wohin?",
  lede: "Wähle dein Board und was du anschließt. Diese Pins nutzt die ProbeHarbor-Firmware.",
  flashCta: "ESP32 flashen",
  hardwareCta: "Was kann ich anschließen?",
  chooseBoard: "Dein Board",
  choosePart: "Was du anschließt",
  boardOnly: "Nur das Board",
  wiringTitle: "{part} am {board}",
  pinoutTitle: "{board}: die Pins, die ProbeHarbor nutzt",
  testedNote:
    "Getestet mit diesem Chip und diesen Pin-Nummern. Die Positionen stammen aus dem veröffentlichten Layout des Boards; vergleiche sie mit der Beschriftung auf deinem.",
  labelsOnly:
    "Die Position der Pins ist nicht gezeigt, weil sich Boards mit diesem Namen unterscheiden. Suche jeden Pin anhand der aufgedruckten Beschriftung.",
  cameraNote:
    "Experimentell: Die Kamera und ein SHT31-Sensor sind auf einem Board getestet, andere Sensoren an diesen Pins noch nicht. Das Layout stammt vom Foto eines Anbieters (FORIOT); andere Boards mit diesem Namen können abweichen.",
  undersideNote:
    "Die Zeichnung zeigt das Board von oben, die Pin-Namen stehen aber eventuell nur auf der Unterseite. Wenn du das Board umdrehst, sind links und rechts vertauscht. Andere Versionen, etwa das SuperMini Plus, können ein anderes Layout haben.",
  colPart: "Kabel oder Pin",
  colUse: "Wofür",
  colPin: "Pin am Board",
  whereLeft: "Links, Nr. {n} von oben",
  whereRight: "Rechts, Nr. {n} von oben",
  whereLabel: "Nach der Beschriftung",
  roles: {
    "3V3": "3,3 V",
    GND: "Masse",
    data: "Sensordaten",
    sda: "I²C SDA",
    scl: "I²C SCL",
    leak: "Leck",
    door: "Tür",
    battery: "Akku",
  },
  pins: {
    red: "rot",
    yellow: "gelb",
    black: "schwarz",
    wire1: "Kabel 1",
    wire2: "Kabel 2",
  },
  parts: {
    ds18b20: {
      name: "DS18B20-Fühler",
      notes: [
        "Der 4,7-kΩ-Widerstand kommt zwischen das gelbe und das rote Kabel. Ohne ihn wird der Fühler nicht gefunden.",
        "Bis zu 4 Fühler können sich diese drei Kabel mit einem Widerstand teilen.",
        "Die Kabelfarben können je nach Händler abweichen; prüfe die Produktseite.",
      ],
    },
    dht22: {
      name: "DHT22 oder DHT11",
      notes: [
        "Module auf einer kleinen Platine haben den Widerstand oft schon; dann lass ihn weg.",
        "Die Reihenfolge der Pins ist je nach Modul verschieden. Richte dich nach dem Aufdruck.",
        "Ein DHT11 wird auch erkannt, aber wir haben noch keinen getestet.",
      ],
    },
    i2c: {
      name: "I²C-Sensor (BME280, SHT31, AHT20)",
      notes: [
        "Wird beim Start automatisch erkannt. Starte das Board nach dem Anschließen neu.",
        "VIN kann auch VCC heißen. Die Reihenfolge der Pins ist je nach Modul verschieden.",
        "Halte diese Kabel kurz, unter etwa 1 m.",
      ],
    },
    "leak-module": {
      name: "Lecksensor-Modul (LM393)",
      notes: [
        "Nimm 3,3 V, nie 5 V, damit der Ausgang für das Board sicher bleibt.",
        "Wähle beim Flashen Leck aus. Drehe am Regler, bis ein Wassertropfen Nass anzeigt, und prüfe, dass es danach wieder Trocken anzeigt.",
      ],
    },
    "leak-wires": {
      name: "Leckkontakt (zwei blanke Drähte)",
      notes: [
        "Zwei Edelstahlschrauben oder -stifte mit etwa 5 mm Abstand. Welcher an welchen Pin kommt, ist egal.",
        "Wähle beim Flashen Leck aus und teste mit deinem eigenen Wasser.",
      ],
    },
    door: {
      name: "Türschalter (Reed)",
      notes: [
        "Welches Kabel an welchen Pin kommt, ist egal. Der Magnet kommt an die Tür.",
        "Wähle beim Flashen Tür aus. Magnet weg bedeutet Offen.",
      ],
    },
    battery: {
      name: "Akkustand",
      notes: [
        "Nur für eine einzelne 3,7-V-Lithiumzelle. Die zwei 100-kΩ-Widerstände halbieren ihre Spannung; ein direkter Anschluss kann das Board beschädigen.",
        "Das misst nur den Akku. Es versorgt das Board nicht mit Strom.",
        "Wähle beim Flashen Akku aus.",
      ],
    },
  },
  supportsTitle: "Was du anschließen kannst: {board}",
  supportsLede:
    "Die Firmware kann all das gleichzeitig lesen, nur teilen sich DS18B20 und DHT22 einen Pin:",
  supports: {
    ds18b20: "bis zu 4 an einem Pin.",
    dht22: "einer, anstelle der DS18B20-Fühler. Sie nutzen denselben Pin.",
    i2c: "einer. Sind mehrere angeschlossen, wird nur der zuerst gefundene gelesen.",
    "leak-module": "einer, entweder ein Modul oder zwei blanke Drähte.",
    door: "einer.",
    battery: "eine Lithiumzelle, nur der Ladestand.",
  },
  sharesPower:
    "Davon hat dieses Board jeweils nur einen Pin: {pins}. Für mehrere Sensoren verbinde die passenden Leitungen, zum Beispiel auf einem Steckbrett oder mit einer Hebelklemme.",
  otherPins:
    "Ein Sensor an einem anderen Pin wird nicht gelesen. Die Pins sind in der Firmware festgelegt; für andere müsstest du sie dort ändern und die Firmware selbst bauen.",
  takenTitle: "Pins, die frei bleiben müssen",
  colTaken: "Warum",
  taken: {
    camera: { short: "Kamera", long: "Die Kamera nutzt sie ständig." },
    memory: {
      short: "Speicher",
      long: "Mit dem Speicher des Boards verbunden. Ein Kabel hier kann den Start verhindern.",
    },
    sd: {
      short: "SD-Karte",
      long: "Der SD-Kartensteckplatz, bei Boards dieser Bauart. ProbeHarbor nutzt die Karte nicht.",
    },
    led: { short: "LED", long: "Die Farb-LED, bei Boards dieser Bauart." },
    startup: {
      short: "Start",
      long: "Werden beim Start gelesen; ein Kabel hier kann den Start verhindern. Pin 0 ist auch die Boot-Taste: 5 Sekunden an Masse löscht WLAN und Geräteschlüssel.",
    },
    usb: { short: "USB", long: "Die USB-Verbindung des Boards." },
    serial: {
      short: "seriell",
      long: "Die serielle Schnittstelle, zum Flashen und für Meldungen.",
    },
  },
  beforeTitle: "Bevor du den Strom anschließt",
  before: [
    "Zieh das USB-Kabel ab, während du verkabelst.",
    "Die Zeichnungen zeigen das Board von oben, mit dem USB-Anschluss unten.",
    "Boards beschriften Pins unterschiedlich: GPIO 4 kann 4, D4, IO4 oder G4 heißen.",
    "Nachbauten können anders angeordnet sein. Wenn die Beschriftung deines Boards von der Zeichnung abweicht, gilt die Beschriftung.",
    "Pins mit gleicher Beschriftung sind gleichwertig: Jeder GND-Pin passt.",
  ],
  feather: "Adafruit-Feather-Boards: welche Pins du nimmst",
  source: "Woher das Pin-Layout des {board} stammt",
  diagramLink: "Schaltplan ansehen",
};

export default messages;
