import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HARDWARE_RECIPES } from "./hardwareRecipes";
import {
  type BoardPins,
  type Diagram,
  drawBoard,
  drawWiring,
  findBoard,
  findPart,
  RECIPE_WIRING,
  singlePowerPins,
  TAKEN_REASONS,
  testedWith,
  WIRING_BOARDS,
  WIRING_PARTS,
  type WiringBoard,
} from "./wiring";

const boards: readonly WiringBoard[] = WIRING_BOARDS;
const ini = readFileSync("firmware/probeharbor-probe/platformio.ini", "utf8");

/** The pin build flags of one environment, with the shared [env] ones it includes. */
function firmwarePins(env: string): BoardPins {
  const section = (name: string) => {
    const body = ini.split(`\n[${name}]\n`)[1];
    if (!body) throw new Error(`No [${name}] in platformio.ini`);
    return body.split("\n[")[0]!;
  };
  const own = section(`env:${env}`);
  // biome-ignore lint/suspicious/noTemplateCurlyInString: PlatformIO syntax
  const flags = own.includes("${env.build_flags}") ? section("env") + own : own;
  const pin = (name: string) => Number(new RegExp(`-D${name}_PIN=(\\d+)`).exec(flags)?.[1]);
  return {
    data: pin("ONE_WIRE"),
    sda: pin("I2C_SDA"),
    scl: pin("I2C_SCL"),
    leak: pin("LEAK"),
    door: pin("DOOR"),
    battery: pin("BATTERY"),
  };
}

type Line = { id: number; x1: number; y1: number; x2: number; y2: number };
/** The straight pieces of each wire. */
function lines(d: Diagram): Line[] {
  return d.wires.flatMap((w, id) => {
    const out: Line[] = [];
    let [x, y] = [0, 0];
    for (const [, cmd, a, b] of w.path.matchAll(/([MHV])([\d.]+)(?: ([\d.]+))?/g)) {
      const [nx, ny] =
        cmd === "M" ? [Number(a), Number(b)] : cmd === "H" ? [Number(a), y] : [x, Number(a)];
      if (cmd !== "M")
        out.push({
          id,
          x1: Math.min(x, nx),
          x2: Math.max(x, nx),
          y1: Math.min(y, ny),
          y2: Math.max(y, ny),
        });
      [x, y] = [nx, ny];
    }
    return out;
  });
}

describe("wiring diagrams", () => {
  it.each(boards)("$id uses the pins its firmware is built with", (board) => {
    expect(board.pins).toEqual(firmwarePins(board.env));
  });

  it("covers every firmware environment", () => {
    const envs = [...ini.matchAll(/^\[env:(\w+)\]/gm)].map((m) => m[1]);
    expect(envs.length).toBeGreaterThan(0);
    for (const env of envs) expect(boards.map((b) => b.env)).toContain(env);
  });

  const pairs = boards.flatMap((board) => WIRING_PARTS.map((part) => ({ board, part })));
  it.each(pairs)("$board.id + $part.id: right pads, wires never touch", ({ board, part }) => {
    const d = drawWiring(board, part);
    expect(d.wires.map((w) => w.pad.label)).toEqual(
      part.wires.map((w) => (w.to === "3V3" || w.to === "GND" ? w.to : String(board.pins[w.to]))),
    );
    const all = lines(d);
    for (const a of all) {
      for (const b of all) {
        if (a.id >= b.id) continue;
        const apart = a.x2 < b.x1 || b.x2 < a.x1 || a.y2 < b.y1 || b.y2 < a.y1;
        expect(apart, JSON.stringify([a, b])).toBe(true);
      }
    }
    for (const line of all) {
      expect(line.x1).toBeGreaterThan(0);
      expect(line.x2).toBeLessThan(d.width);
    }
    // The picture is cropped to the part's width, so no wire may run outside it.
    expect(Math.min(...all.map((l) => l.x1))).toBeGreaterThan(d.part!.x);
    expect(Math.max(...all.map((l) => l.x2))).toBeLessThan(d.part!.x + d.part!.w);
    // A resistor between two wires must hop over a third, not look joined to it.
    if (d.across) {
      const { x1, x2, hops } = d.across;
      expect(d.wires.map((w) => w.x).filter((x) => x > x1 && x < x2)).toEqual(hops);
      // Only a board with a single GND pin needs that.
      if (board.id !== "esp32-s3-cam") expect(hops).toEqual([]);
    }
  });

  it.each(boards)("$id: battery pin sits between the two resistors", (board) => {
    const d = drawWiring(board, findPart("battery")!);
    const wire = d.wires.find((w) => w.pin === "+")!;
    expect(d.series!.x).toBe(wire.x);
    // Down the wire: board pin, junction with the resistor to GND, series resistor, battery.
    expect(d.across!.y).toBeLessThan(d.series!.y - 18);
    expect(d.series!.y + 18).toBeLessThan(d.part!.y);
  });

  it("board view names every pin the firmware uses, once", () => {
    for (const board of boards) {
      expect(
        drawBoard(board)
          .pads.flatMap((p) => p.role ?? [])
          .sort(),
        board.id,
      ).toEqual(["3V3", "GND", "battery", "data", "door", "leak", "scl", "sda"]);
    }
  });

  it("only boards with a documented header show positions", () => {
    for (const board of boards) {
      expect(Boolean(board.header), board.id).toBe(Boolean(board.source));
      expect(drawBoard(board).positionsKnown).toBe(Boolean(board.header));
    }
  });

  it("the camera board shows the names printed on it, 20 a side", () => {
    const board = findBoard("esp32-s3-cam");
    expect([board.header?.left.length, board.header?.right.length]).toEqual([20, 20]);
    const data = drawBoard(board).pads.find((p) => p.role === "data");
    expect(data).toMatchObject({ printed: "G21", side: "right", position: 17 });
  });

  it("the camera board's taken pins match the firmware, and every other pin is accounted for", () => {
    const board = findBoard("esp32-s3-cam");
    const source = readFileSync("firmware/probeharbor-probe/src/camera.cpp", "utf8");
    const camera = [...source.matchAll(/c\.pin_\w+ = (\d+);/g)].map((m) => m[1]!);
    expect(camera).toHaveLength(14);
    expect([...board.taken!.camera].sort()).toEqual(camera.sort());

    const pads = drawBoard(board).pads;
    const taken = TAKEN_REASONS.flatMap((r) => board.taken![r]);
    expect(new Set(taken).size).toBe(taken.length);
    expect(
      pads
        .filter((p) => p.taken)
        .map((p) => p.label)
        .sort(),
    ).toEqual([...taken].sort());
    expect(pads.filter((p) => p.taken && p.color)).toEqual([]);
    // GPIO 2 is free, but the firmware doesn't read it.
    expect(pads.filter((p) => !p.taken && !p.color).map((p) => p.label)).toEqual(["EN", "5V", "2"]);
  });

  it("says when sensors have to share the only power or ground pin", () => {
    expect(Object.fromEntries(boards.map((b) => [b.id, singlePowerPins(b)]))).toEqual({
      esp32: ["3V3"],
      "esp32-30": ["3V3"],
      "esp32-s3": [],
      "esp32-c3": [],
      "esp32-c3-supermini": ["3V3", "GND"],
      "esp32-s3-cam": ["3V3", "GND"],
    });
  });

  it("the SuperMini is drawn from above: 5V side on the left with USB at the bottom", () => {
    // Its labels are on the underside, where the two sides are the other way round.
    const board = findBoard("esp32-c3-supermini");
    expect(board.header?.left).toEqual(["0", "1", "2", "3", "4", "3V3", "GND", "5V"]);
    expect(board.header?.right).toEqual(["21", "20", "10", "9", "8", "7", "6", "5"]);
  });

  it("falls back to the first board, and to the board alone, for unknown ids", () => {
    expect(findBoard("nope").id).toBe("esp32");
    expect(findPart("nope")).toBeNull();
  });

  it("links only real setups, and agrees with their test status", () => {
    for (const [id, link] of Object.entries(RECIPE_WIRING)) {
      const recipe = HARDWARE_RECIPES.find((r) => r.id === id);
      expect(recipe, id).toBeDefined();
      if (link.part) {
        const tested = testedWith(findBoard(link.board), findPart(link.part)!) !== null;
        expect(tested, id).toBe(recipe!.status === "verified");
      }
    }
  });

  it("claims no leak or battery test, and only the SHT31 on the camera board (HARDWARE-TESTS.md)", () => {
    for (const { board, part } of pairs) {
      const label = `${board.id} ${part.id}`;
      if (board.env === "esp32s3cam" && part.id === "i2c")
        expect(testedWith(board, part), label).toBe("SHT31");
      else if (/^leak|battery/.test(part.id) || board.env === "esp32s3cam")
        expect(testedWith(board, part), label).toBeNull();
    }
  });
});
