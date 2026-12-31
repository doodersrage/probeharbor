/**
 * The camera firmware's movement detection (motion.h), compiled for this
 * machine and given made-up scenes. Says nothing about a real room.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const hasCompiler = (() => {
  try {
    execFileSync("g++", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

const COLS = 16;
const CELLS = COLS * 12;
type Scene = number[];
const room = (level = 100): Scene => Array.from({ length: CELLS }, (_, i) => level + (i % 7) * 5);
/** Something 3 wide and 4 high, brighter than the wall, at column x. */
const withPerson = (x: number, contrast = 40): Scene =>
  room().map((v, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return col >= x && col < x + 3 && row >= 4 && row < 8 ? v + contrast : v;
  });

describe.skipIf(!hasCompiler)("motion.h", () => {
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "motion-"));
    writeFileSync(
      join(dir, "main.cpp"),
      `#include "motion.h"
#include <cstdio>
int main() {
  MotionDetector d;
  uint8_t cells[MotionDetector::CELLS];
  int v, n = 0;
  while (scanf("%d", &v) == 1) {
    cells[n++] = v;
    if (n == MotionDetector::CELLS) { putchar(d.update(cells) ? '1' : '0'); n = 0; }
  }
}`,
    );
    execFileSync("g++", [
      "-std=c++11",
      "-Wall",
      "-Werror",
      "-I",
      resolve("firmware/probeharbor-probe/src"),
      join(dir, "main.cpp"),
      "-o",
      join(dir, "motion"),
    ]);
  }, 60_000);
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  /** One character per picture: 1 = movement. */
  const run = (scenes: Scene[]) =>
    execFileSync(join(dir, "motion"), {
      input: scenes.map((s) => s.join(" ")).join("\n"),
    }).toString();

  it("sees someone cross the room, from the second picture on", () => {
    expect(run([room(), room(), withPerson(1), withPerson(4), withPerson(7), withPerson(10)])).toBe(
      "000111",
    );
  });

  it("stays quiet for a still room with noise, more of it in one corner", () => {
    const noisy = Array.from({ length: 200 }, (_, n) =>
      room().map(
        (v, i) => v + (((i * 31 + n * 17) % 9) - 4) + (i >= 13 && i < 16 ? (n % 2) * 22 : 0),
      ),
    );
    expect(run(noisy)).not.toContain("1");
  });

  it("ignores one odd picture, and the whole room getting lighter or darker", () => {
    expect(run([room(), withPerson(5), room(), room()])).not.toContain("1");
    expect(run([room(), room(), room(180), room(180), room(60), room(60)])).not.toContain("1");
    const fading = Array.from({ length: 60 }, (_, n) => room(100 + n * 2));
    expect(run(fading)).not.toContain("1");
  });

  it("goes quiet again once something new stays where it is", () => {
    const parked = [room(), ...Array.from({ length: 30 }, () => withPerson(5))];
    const result = run(parked);
    expect(result).toContain("1");
    expect(result.slice(-20)).not.toContain("1");
  });
});
