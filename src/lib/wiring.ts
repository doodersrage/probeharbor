/**
 * Wiring diagrams (/wiring): which board pin each part goes to, and where the
 * lines run. The pin numbers must match the firmware's build flags in
 * platformio.ini; wiring.test.ts checks that.
 *
 * Header layouts come from ESP32 Bench (esp32bench.dev, CC BY 4.0, same author),
 * top to bottom with the USB connector at the bottom; `source` is where it got
 * them. A board without a documented pad order has no header here: the diagram
 * then says to go by the printed labels instead of inventing positions.
 */
export type PinRole = "data" | "sda" | "scl" | "leak" | "door" | "battery";
export type BoardPins = Record<PinRole, number>;

/** Why a pin can't take a sensor. */
export const TAKEN_REASONS = ["camera", "memory", "sd", "led", "startup", "usb", "serial"] as const;
export type TakenReason = (typeof TAKEN_REASONS)[number];

export type WiringBoard = {
  id: string;
  name: string;
  short: string;
  /** PlatformIO environment whose pins these are. */
  env: string;
  pins: BoardPins;
  header?: { left: string[]; right: string[] };
  /** Names printed on the board for a pad, when they differ, e.g. VIN for 5V. */
  printed?: Record<string, string>;
  source?: string;
  /** Header pins the board needs itself. Only where we know all of them. */
  taken?: Record<TakenReason, string[]>;
};

const ESP32: BoardPins = { data: 4, sda: 21, scl: 22, leak: 27, door: 26, battery: 35 };
const ESP32S3: BoardPins = { data: 4, sda: 8, scl: 9, leak: 5, door: 6, battery: 7 };
const ESP32C3: BoardPins = { data: 4, sda: 6, scl: 7, leak: 5, door: 10, battery: 3 };
const ESP32S3CAM: BoardPins = { data: 21, sda: 41, scl: 42, leak: 14, door: 47, battery: 1 };
/** Read from the labels in the FORIOT listing's photo (B0GD2BZ9B1), 2026-12-30. */
const S3CAM_HEADER = {
  left: "3V3 EN 4 5 6 7 15 16 17 18 8 3 46 9 10 11 12 13 14 5V".split(" "),
  right: "TX RX 1 2 42 41 40 39 38 37 36 35 0 45 48 47 21 20 19 GND".split(" "),
};
/**
 * Camera: camera.cpp. Memory: GPIO 33-37 carry the octal PSRAM; USB: 19 and 20
 * (Espressif's ESP-IDF GPIO page). Startup: strapping pins, 0 also being the
 * Boot button. SD and LED: from Freenove's ESP32-S3 camera board, which this
 * one resembles; not checked on ours, so the page says "on boards of this design".
 */
const S3CAM_TAKEN = {
  camera: "4 5 6 7 8 9 10 11 12 13 15 16 17 18".split(" "),
  memory: "35 36 37".split(" "),
  sd: "38 39 40".split(" "),
  led: ["48"],
  startup: "0 3 45 46".split(" "),
  usb: "19 20".split(" "),
  serial: "TX RX".split(" "),
};
const KITS = "https://docs.espressif.com/projects/esp-dev-kits/en/latest";

export const WIRING_BOARDS = [
  {
    id: "esp32",
    name: "ESP32 DevKitC (38 pins)",
    short: "ESP32",
    env: "esp32",
    pins: ESP32,
    header: {
      left: "3V3 EN VP VN 34 35 32 33 25 26 27 14 12 GND 13 D2 D3 CMD 5V".split(" "),
      right: "GND 23 22 TX RX 21 GND 19 18 5 17 16 4 0 2 15 D1 D0 CLK".split(" "),
    },
    source: `${KITS}/esp32/esp32-devkitc/user_guide.html`,
  },
  {
    id: "esp32-30",
    name: "ESP32 DevKit V1 (30 pins)",
    short: "ESP32",
    env: "esp32",
    pins: ESP32,
    header: {
      left: "EN VP VN 34 35 32 33 25 26 27 14 12 13 GND 5V".split(" "),
      right: "23 22 TX RX 21 19 18 5 17 16 4 2 15 GND 3V3".split(" "),
    },
    printed: { "5V": "VIN", "17": "TX2", "16": "RX2" },
    source: "https://mischianti.org/doit-esp32-dev-kit-v1-high-resolution-pinout-and-specs/",
  },
  {
    id: "esp32-s3",
    name: "ESP32-S3-DevKitC-1",
    short: "ESP32-S3",
    env: "esp32s3",
    pins: ESP32S3,
    header: {
      left: "3V3 3V3 RST 4 5 6 7 15 16 17 18 8 3 46 9 10 11 12 13 14 5V GND".split(" "),
      right: "GND TX RX 1 2 42 41 40 39 38 37 36 35 0 45 48 47 21 20 19 GND GND".split(" "),
    },
    source: `${KITS}/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html`,
  },
  {
    id: "esp32-c3",
    name: "ESP32-C3-DevKitM-1",
    short: "ESP32-C3",
    env: "esp32c3",
    pins: ESP32C3,
    header: {
      left: "GND 3V3 3V3 2 3 GND RST GND 0 1 10 GND 5V 5V GND".split(" "),
      right: "GND TX RX GND 9 8 GND 7 6 5 4 GND 18 19 GND".split(" "),
    },
    source: `${KITS}/esp32c3/esp32-c3-devkitm-1/user_guide.html`,
  },
  {
    id: "esp32-c3-supermini",
    name: "ESP32-C3 SuperMini",
    short: "C3 SuperMini",
    env: "esp32c3",
    pins: ESP32C3,
    // Read from a photo of the underside (left and right swapped here, since
    // the drawing is from above); the pictures of both sides at the source below agree.
    header: {
      left: "0 1 2 3 4 3V3 GND 5V".split(" "),
      right: "21 20 10 9 8 7 6 5".split(" "),
    },
    printed: { "3V3": "3.3", GND: "G" },
    source:
      "https://components101.com/development-boards/esp32c3-mini-development-board-datasheet-pinout",
  },
  {
    id: "esp32-s3-cam",
    name: "ESP32-S3-CAM (40 pins)",
    short: "ESP32-S3-CAM",
    env: "esp32s3cam",
    pins: ESP32S3CAM,
    header: S3CAM_HEADER,
    printed: {
      TX: "TX0",
      RX: "RX0",
      ...Object.fromEntries(
        [...S3CAM_HEADER.left, ...S3CAM_HEADER.right]
          .filter((label) => /^\d+$/.test(label))
          .map((label) => [label, `G${label}`]),
      ),
    },
    source: "https://www.amazon.com/dp/B0GD2BZ9B1",
    taken: S3CAM_TAKEN,
  },
] as const satisfies readonly WiringBoard[];
export type WiringBoardId = (typeof WIRING_BOARDS)[number]["id"];

type Target = "3V3" | "GND" | PinRole;
export type WiringPart = {
  id: string;
  /** Pin name on the part, and what it connects to. Plain words (red, wire1) are translated on the page. */
  wires: Array<{ pin: string; to: Target }>;
  /** Resistor between two of the wires. */
  across?: { ohms: string; between: [Target, Target] };
  /** Resistor in one of the wires. */
  series?: { ohms: string; on: Target };
};

export const WIRING_PARTS = [
  {
    id: "ds18b20",
    wires: [
      { pin: "red", to: "3V3" },
      { pin: "yellow", to: "data" },
      { pin: "black", to: "GND" },
    ],
    across: { ohms: "4.7 kΩ", between: ["3V3", "data"] },
  },
  {
    id: "dht22",
    wires: [
      { pin: "VCC (+)", to: "3V3" },
      { pin: "DATA", to: "data" },
      { pin: "GND (−)", to: "GND" },
    ],
    across: { ohms: "4.7 kΩ", between: ["3V3", "data"] },
  },
  {
    id: "i2c",
    wires: [
      { pin: "VIN", to: "3V3" },
      { pin: "GND", to: "GND" },
      { pin: "SDA", to: "sda" },
      { pin: "SCL", to: "scl" },
    ],
  },
  {
    id: "leak-module",
    wires: [
      { pin: "VCC", to: "3V3" },
      { pin: "GND", to: "GND" },
      { pin: "DO", to: "leak" },
    ],
  },
  {
    id: "leak-wires",
    wires: [
      { pin: "wire1", to: "leak" },
      { pin: "wire2", to: "GND" },
    ],
  },
  {
    id: "door",
    wires: [
      { pin: "wire1", to: "door" },
      { pin: "wire2", to: "GND" },
    ],
  },
  {
    id: "battery",
    wires: [
      { pin: "+", to: "battery" },
      { pin: "−", to: "GND" },
    ],
    across: { ohms: "100 kΩ", between: ["battery", "GND"] },
    series: { ohms: "100 kΩ", on: "battery" },
  },
] as const satisfies readonly WiringPart[];
export type WiringPartId = (typeof WIRING_PARTS)[number]["id"];

export const findBoard = (id: string | null): WiringBoard =>
  WIRING_BOARDS.find((b) => b.id === id) ?? WIRING_BOARDS[0];
/** null: the board on its own. */
export const findPart = (id: string | null): WiringPart | null =>
  WIRING_PARTS.find((p) => p.id === id) ?? null;

export function wiringHref(board: string, part?: string | null): string {
  return `/wiring?board=${board}${part ? `&part=${part}` : ""}#diagram`;
}

/**
 * What the firmware reads at the same time, each on its own pins (main.cpp):
 * the parts to show, one per input. A DHT22 shares the DS18B20's pin, so it's
 * one or the other.
 */
export const SUPPORTED_PARTS = [
  "ds18b20",
  "dht22",
  "i2c",
  "leak-module",
  "door",
  "battery",
] as const satisfies readonly WiringPartId[];

/** Power pins the board has only one of: several sensors have to share them. */
export function singlePowerPins(board: WiringBoard): Array<"3V3" | "GND"> {
  const pads = [...(board.header?.left ?? []), ...(board.header?.right ?? [])];
  return (["3V3", "GND"] as const).filter((pin) => pads.filter((p) => p === pin).length === 1);
}

/** The setups on /hardware that have a diagram. */
export const RECIPE_WIRING: Record<string, { board: WiringBoardId; part?: WiringPartId }> = {
  "esp32-ds18b20": { board: "esp32", part: "ds18b20" },
  "esp32-dht22": { board: "esp32", part: "dht22" },
  "esp32-bme280": { board: "esp32", part: "i2c" },
  "esp32-sht31": { board: "esp32", part: "i2c" },
  "esp32-i2c": { board: "esp32", part: "i2c" },
  "esp32-door": { board: "esp32", part: "door" },
  "esp32-leak": { board: "esp32", part: "leak-module" },
  "esp32-battery": { board: "esp32", part: "battery" },
  "esp32-s3": { board: "esp32-s3" },
  "esp32-c3": { board: "esp32-c3" },
  "esp32-s3-cam": { board: "esp32-s3-cam" },
};

/**
 * What has run on real hardware, per chip and part, and with which sensors
 * (firmware/probeharbor-probe/HARDWARE-TESTS.md). Add an entry only after a
 * real board has posted readings. Anything else is shown as not yet tested.
 */
const HARDWARE_TESTED: Record<string, Partial<Record<WiringPartId, string>>> = {
  esp32: { ds18b20: "DS18B20", dht22: "DHT22", i2c: "BME280, SHT31, AHT20", door: "" },
  esp32s3: { i2c: "AHT20" },
  esp32s3cam: { i2c: "SHT31" },
  esp32c3: { dht22: "DHT22" },
};

/** The sensors tested on this board's chip ("" for a plain switch), or null if none was. */
export function testedWith(board: WiringBoard, part: WiringPart): string | null {
  return HARDWARE_TESTED[board.env]?.[part.id as WiringPartId] ?? null;
}

// ---- Drawing ------------------------------------------------------------

export type WireColor = "power" | "ground" | "signal" | "signal2";
export type DiagramPad = {
  label: string;
  printed?: string;
  side: "left" | "right";
  /** 1-based from the top. */
  position: number;
  x: number;
  y: number;
  /** Set on the pads this diagram uses. */
  color?: WireColor;
  role?: Target;
  /** Board view: the board needs this pin itself. */
  taken?: TakenReason;
};
export type DiagramWire = {
  pin: string;
  pad: DiagramPad;
  color: WireColor;
  path: string;
  /** Where it meets the part. */
  x: number;
};
export type Diagram = {
  width: number;
  height: number;
  board: { x: number; y: number; w: number; h: number };
  /** False: the pad order isn't documented, only the labels are right. */
  positionsKnown: boolean;
  pads: DiagramPad[];
  wires: DiagramWire[];
  part?: { x: number; y: number; w: number; h: number };
  /** `hops`: wires in between that it passes over without joining. */
  across?: { x1: number; x2: number; y: number; ohms: string; hops: number[] };
  series?: { x: number; y: number; ohms: string };
};

const WIDTH = 420;
const BOARD = { x: 140, w: 140, top: 8 };
const HEAD = 34;
const ROW = 20;
const LANE = 14;

const colorOf = (to: Target): WireColor =>
  to === "3V3" ? "power" : to === "GND" ? "ground" : to === "scl" ? "signal2" : "signal";

/** The pads to draw: the whole header, or only the used ones when their order isn't known. */
function headerOf(board: WiringBoard, targets: Target[]): { left: string[]; right: string[] } {
  if (board.header) return board.header;
  const gpios = targets.filter((t): t is PinRole => t !== "3V3" && t !== "GND");
  return {
    left: (["GND", "3V3"] as const).filter((t) => targets.includes(t)),
    right: gpios.map((t) => String(board.pins[t])),
  };
}

function padsOf(board: WiringBoard, targets: Target[]): DiagramPad[] {
  const header = headerOf(board, targets);
  const column = (labels: string[], side: "left" | "right") =>
    labels.map((label, i) => ({
      label,
      ...(board.printed?.[label] ? { printed: board.printed[label] } : {}),
      side,
      position: i + 1,
      x: side === "left" ? BOARD.x : BOARD.x + BOARD.w,
      y: BOARD.top + HEAD + i * ROW + ROW / 2,
    }));
  return [...column(header.left, "left"), ...column(header.right, "right")];
}

/** Every way to pick one pad per target (boards repeat 3V3 and GND). */
function choices(pads: DiagramPad[], board: WiringBoard, targets: Target[]): DiagramPad[][] {
  return targets.reduce<DiagramPad[][]>(
    (sets, to) => {
      const label = to === "3V3" || to === "GND" ? to : String(board.pins[to]);
      const found = pads.filter((p) => p.label === label);
      if (found.length === 0) throw new Error(`${board.id} has no pad ${label}`);
      return sets.flatMap((set) => found.map((pad) => [...set, pad]));
    },
    [[]],
  );
}

/**
 * Left to right along the part, so that no two wires cross: the topmost pad on
 * each side takes the outermost lane and the outermost place on the part.
 */
const acrossPart = (pads: DiagramPad[]) => [
  ...pads.filter((p) => p.side === "left").sort((a, b) => a.y - b.y),
  ...pads.filter((p) => p.side === "right").sort((a, b) => b.y - a.y),
];

export function drawBoard(board: WiringBoard): Diagram {
  const roles: Target[] = ["3V3", "GND", "data", "sda", "scl", "leak", "door", "battery"];
  const pads = padsOf(board, roles);
  for (const role of roles) {
    const label = role === "3V3" || role === "GND" ? role : String(board.pins[role]);
    for (const pad of pads) {
      if (pad.label === label) pad.color = colorOf(role);
    }
    // Boards repeat 3V3 and GND: name the first, color them all.
    const first = pads.find((pad) => pad.label === label);
    if (first) first.role = role;
  }
  for (const reason of TAKEN_REASONS) {
    for (const pad of pads) {
      if (board.taken?.[reason].includes(pad.label)) pad.taken = reason;
    }
  }
  return frame(board, pads);
}

function frame(board: WiringBoard, pads: DiagramPad[]): Diagram {
  const rows = Math.max(...pads.map((p) => p.position));
  const h = HEAD + rows * ROW + 26;
  return {
    width: WIDTH,
    height: BOARD.top + h + 14,
    board: { x: BOARD.x, y: BOARD.top, w: BOARD.w, h },
    positionsKnown: Boolean(board.header),
    pads,
    wires: [],
  };
}

export function drawWiring(board: WiringBoard, part: WiringPart): Diagram {
  const targets = part.wires.map((w) => w.to);
  const pads = padsOf(board, targets);
  const diagram = frame(board, pads);

  // Of the repeated power pads, take those that keep a resistor's two wires
  // next to each other and the wires short.
  const cost = (set: DiagramPad[]) => {
    const order = acrossPart(set);
    const gap = part.across
      ? Math.abs(
          order.indexOf(set[targets.indexOf(part.across.between[0])]!) -
            order.indexOf(set[targets.indexOf(part.across.between[1])]!),
        ) - 1
      : 0;
    return gap * 100_000 - set.reduce((sum, p) => sum + p.y, 0);
  };
  const chosen = choices(pads, board, targets).reduce((a, b) => (cost(b) < cost(a) ? b : a));
  const order = acrossPart(chosen);
  const lefts = order.filter((p) => p.side === "left").length;
  const rights = order.length - lefts;

  const busTop = diagram.board.y + diagram.board.h + 22;
  const busBottom = busTop + (Math.max(lefts, rights) - 1) * 12;
  const acrossY = busBottom + 26;
  const seriesY = acrossY + 40;
  const partY = part.series ? seriesY + 34 : part.across ? acrossY + 26 : busBottom + 24;
  const step = order.length > 3 ? 58 : 78;
  const x = (i: number) => WIDTH / 2 + (i - (order.length - 1) / 2) * step;

  diagram.wires = part.wires.map((wire, i) => {
    const pad = chosen[i]!;
    const place = order.indexOf(pad);
    const onLeft = pad.side === "left";
    // 0 is the innermost lane, and the highest run under the board.
    const lane = onLeft ? lefts - 1 - place : place - lefts;
    const laneX = pad.x + (onLeft ? -1 : 1) * (18 + lane * LANE);
    const busY = busTop + lane * 12;
    const color = colorOf(wire.to);
    Object.assign(pad, { color, role: wire.to });
    return {
      pin: wire.pin,
      pad,
      color,
      x: x(place),
      path: `M${pad.x} ${pad.y}H${laneX}V${busY}H${x(place)}V${partY}`,
    };
  });
  const wireX = (to: Target) => diagram.wires[targets.indexOf(to)]!.x;
  if (part.across) {
    const [a, b] = part.across.between.map(wireX).sort((m, n) => m - n) as [number, number];
    const hops = diagram.wires.map((w) => w.x).filter((at) => at > a && at < b);
    diagram.across = { x1: a, x2: b, y: acrossY, ohms: part.across.ohms, hops };
  }
  if (part.series) {
    diagram.series = { x: wireX(part.series.on), y: seriesY, ohms: part.series.ohms };
  }
  diagram.part = { x: 70, y: partY, w: WIDTH - 140, h: 62 };
  diagram.height = partY + 62 + 8;
  return diagram;
}
