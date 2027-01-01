/** /wiring page copy. Pins and layouts are in src/lib/wiring.ts. */
const en = {
  title: "Wiring diagrams for ESP32 probes",
  description:
    "See which pin each sensor goes to on your ESP32, ESP32-S3 or ESP32-C3 board: DS18B20, DHT22, I²C sensors, leak and door contacts, and battery.",
  breadcrumbHome: "Home",
  breadcrumb: "Wiring diagrams",
  kicker: "Hardware",
  heading: "Which wire goes where?",
  lede: "Pick your board and what you're connecting. These are the pins the ProbeHarbor firmware uses.",
  flashCta: "Flash an ESP32",
  hardwareCta: "What can I connect?",
  chooseBoard: "Your board",
  choosePart: "What you're connecting",
  boardOnly: "Just the board",
  wiringTitle: "{part} on {board}",
  pinoutTitle: "{board}: the pins ProbeHarbor uses",
  testedNote:
    "Tested with this chip and these pin numbers. The pin positions come from the board's published layout, so check them against the labels on yours.",
  labelsOnly:
    "Pin positions aren't shown, because boards sold under this name differ. Find each pin by the label printed next to it.",
  cameraNote:
    "Experimental: the camera and an SHT31 sensor are tested on one board, but other sensors on these pins aren't yet. This layout is from one seller's photo (FORIOT); other boards sold under this name can differ.",
  undersideNote:
    "This drawing is from above, but the pin names may be printed only on the underside. When you turn the board over, left and right swap. Other versions, such as the SuperMini Plus, can have a different layout.",
  colPart: "Wire or pin",
  colUse: "Used for",
  colPin: "Board pin",
  whereLeft: "Left side, {n} from the top",
  whereRight: "Right side, {n} from the top",
  whereLabel: "By its label",
  roles: {
    "3V3": "3.3 V",
    GND: "Ground",
    data: "Probe data",
    sda: "I²C SDA",
    scl: "I²C SCL",
    leak: "Leak",
    door: "Door",
    battery: "Battery",
  },
  pins: {
    red: "red",
    yellow: "yellow",
    black: "black",
    wire1: "wire 1",
    wire2: "wire 2",
  },
  parts: {
    ds18b20: {
      name: "DS18B20 probe",
      notes: [
        "Put the 4.7 kΩ resistor between the yellow and red wires. Without it, the probe isn't found.",
        "Up to 4 probes can share these three wires, with one resistor.",
        "Wire colors can differ between sellers; check the listing.",
      ],
    },
    dht22: {
      name: "DHT22 or DHT11",
      notes: [
        "Modules on a small circuit board often have the resistor already; then leave it out.",
        "The order of the pins differs between modules. Go by the names printed on yours.",
        "A DHT11 is detected too, but we haven't tested one.",
      ],
    },
    i2c: {
      name: "I²C sensor (BME280, SHT31, AHT20)",
      notes: [
        "Found automatically at startup. Restart the board after connecting it.",
        "VIN may be printed VCC. The order of the pins differs between modules.",
        "Keep these wires short, under about 1 m.",
      ],
    },
    "leak-module": {
      name: "Leak sensor module (LM393)",
      notes: [
        "Use 3.3 V, never 5 V, so its output stays safe for the board.",
        "Tick Leak when you flash. Turn the dial until a drop of water reads Wet, then check it reads Dry again.",
      ],
    },
    "leak-wires": {
      name: "Leak contact (two bare wires)",
      notes: [
        "Two stainless screws or probes about 5 mm apart. Either one can go to either pin.",
        "Tick Leak when you flash, then test it with your own water.",
      ],
    },
    door: {
      name: "Door switch (reed)",
      notes: [
        "Either wire can go to either pin. The magnet goes on the door.",
        "Tick Door when you flash. Magnet away reads Open.",
      ],
    },
    battery: {
      name: "Battery level",
      notes: [
        "For one 3.7 V lithium cell only. The two 100 kΩ resistors halve its voltage; connecting it directly can damage the board.",
        "This only measures the battery. It doesn't power the board.",
        "Tick Battery when you flash.",
      ],
    },
  },
  supportsTitle: "What you can connect to the {board}",
  supportsLede:
    "The firmware can read all of these at the same time, except that DS18B20 and DHT22 share a pin:",
  supports: {
    ds18b20: "up to 4 on one pin.",
    dht22: "one, instead of the DS18B20 probes. They use the same pin.",
    i2c: "one. If several are connected, only the first one found is read.",
    "leak-module": "one, either a module or two bare wires.",
    door: "one.",
    battery: "one lithium cell, level only.",
  },
  sharesPower:
    "This board has only one pin for each of these: {pins}. To connect several sensors, join their wires for it, for example on a breadboard or with a lever connector.",
  otherPins:
    "A sensor on any other pin isn't read. The pins are set in the firmware, so using different ones means changing them there and building it yourself.",
  takenTitle: "Pins to leave free",
  colTaken: "Why",
  taken: {
    camera: { short: "camera", long: "The camera uses these all the time." },
    memory: {
      short: "memory",
      long: "Connected to the board's memory. A wire here can stop it from starting.",
    },
    sd: {
      short: "SD card",
      long: "The SD card slot, on boards of this design. ProbeHarbor doesn't use the card.",
    },
    led: { short: "LED", long: "The color LED, on boards of this design." },
    startup: {
      short: "startup",
      long: "Read when the board starts; a wire here can stop it from starting. Pin 0 is also the Boot button: holding it low for 5 seconds erases Wi-Fi and the device key.",
    },
    usb: { short: "USB", long: "The board's USB connection." },
    serial: { short: "serial", long: "The serial port, used for flashing and messages." },
  },
  beforeTitle: "Before you connect power",
  before: [
    "Unplug the USB cable while you wire.",
    "The drawings show the board from above, with the USB connector at the bottom.",
    "Boards print pin numbers in different ways: GPIO 4 may say 4, D4, IO4 or G4.",
    "Clones can have a different layout. If a label on your board disagrees with the drawing, trust the label.",
    "Pins with the same label do the same job, so any GND will do.",
  ],
  feather: "Adafruit Feather boards: which pins to use",
  source: "Where the pin layout of the {board} comes from",
  diagramLink: "See the wiring diagram",
};

export type WiringMessages = typeof en;
export default en;
