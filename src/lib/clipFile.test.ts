/**
 * Clips: the firmware's writer (clip.h), compiled for this machine, against
 * the reader the server and the page use. Made-up pictures; says nothing
 * about a real camera.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { testClip } from "../test/clip";
import { testJpeg } from "../test/jpeg";
import { CAMERA_CLIP_MAX_BYTES } from "./cameraLimits";
import { readClip } from "./clipFile";

const hasCompiler = (() => {
  try {
    execFileSync("g++", ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
})();

describe.skipIf(!hasCompiler)("clip.h", () => {
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "clip-"));
    writeFileSync(
      join(dir, "main.cpp"),
      `#include "clip.h"
#include <cstdio>
#include <cstdlib>
#include <vector>
// main <jpeg> <frames> <room>: frames 200 ms apart, the file on stdout, frames that fit on stderr
int main(int, char** arg) {
  std::vector<uint8_t> jpeg;
  FILE* f = fopen(arg[1], "rb");
  for (int c; (c = fgetc(f)) != EOF;) jpeg.push_back(c);
  const size_t room = atoi(arg[3]);
  std::vector<uint8_t> out(room + 64, 0xAA);
  ClipWriter w;
  w.begin(out.data(), room);
  for (int i = 0; i < atoi(arg[2]); i++)
    if (!w.add(jpeg.data(), jpeg.size(), 640, 480, 1000 + i * 200)) break;
  const size_t size = w.finish();
  for (size_t i = room; i < out.size(); i++) if (out[i] != 0xAA) return 1;  // wrote past the end
  fwrite(out.data(), 1, size, stdout);
  fprintf(stderr, "%d", w.count());
}`,
    );
    execFileSync("g++", [
      "-std=c++11",
      "-Wall",
      "-Werror",
      `-I${resolve("firmware/probeharbor-probe/src")}`,
      join(dir, "main.cpp"),
      "-o",
      join(dir, "clip"),
    ]);
  }, 60_000);
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const write = (frames: number, dataBytes: number, room = 600 * 1024) => {
    writeFileSync(join(dir, "f.jpg"), testJpeg(640, 480, dataBytes));
    const args = [join(dir, "f.jpg"), String(frames), String(room)];
    return new Uint8Array(execFileSync(join(dir, "clip"), args, { maxBuffer: 1 << 24 }));
  };

  it.each([100, 101])("writes what the reader reads (%i data bytes)", (dataBytes) => {
    const clip = readClip(write(25, dataBytes))!;
    expect(clip).toMatchObject({ width: 640, height: 480, durationMs: 5000 });
    expect(clip.frames).toHaveLength(25);
    for (const frame of clip.frames) expect(frame).toEqual(testJpeg(640, 480, dataBytes));
    expect(write(3, dataBytes)).toEqual(testClip({ dataBytes }));
  });

  it("stops at 25 frames, and when the buffer is full, with a whole file", () => {
    expect(readClip(write(40, 100))!.frames).toHaveLength(25);
    const full = write(25, 30_000);
    expect(full.length).toBeLessThanOrEqual(600 * 1024);
    expect(full.length).toBeGreaterThan(570 * 1024);
    expect(readClip(full)!.frames).toHaveLength(20);
  });

  it("gives nothing for fewer than two frames", () => {
    expect(write(1, 100)).toHaveLength(0);
    expect(write(5, 1000, 1200)).toHaveLength(0);
  });

  it("the firmware's limit is below the server's", () => {
    const source = readFileSync("firmware/probeharbor-probe/src/camera.cpp", "utf8");
    const kb = Number(/CLIP_MAX_BYTES = (\d+)UL \* 1024UL/.exec(source)?.[1]);
    expect(kb).toBeGreaterThan(0);
    expect(kb * 1024).toBeLessThan(CAMERA_CLIP_MAX_BYTES);
  });
});

describe("readClip", () => {
  const changed = (at: number, value: number) => {
    const bytes = testClip();
    bytes[at] = value;
    return bytes;
  };
  it("refuses anything that isn't a complete clip", () => {
    const good = testClip();
    expect(readClip(good)?.frames).toHaveLength(3);
    for (let cut = 0; cut < good.length; cut++) {
      expect(readClip(good.subarray(0, cut)), `cut at ${cut}`).toBeNull();
    }
    expect(readClip(new Uint8Array([...good, 0]))).toBeNull();
    expect(readClip(testJpeg(640, 480, 5000))).toBeNull();
    expect(readClip(changed(48, 4))).toBeNull(); // says 4 frames, has 3
    expect(readClip(changed(64, 0))).toBeNull(); // another width than its pictures
    expect(readClip(changed(232, 0))).toBeNull(); // first picture isn't a JPEG
    expect(readClip(changed(229, 0xff))).toBeNull(); // first picture runs past the end
  });
  it("refuses too many frames and too long", () => {
    expect(readClip(testClip({ frames: 26 }))).toBeNull();
    expect(readClip(testClip({ frames: 1 }))).toBeNull();
    expect(readClip(testClip({ gapUs: 4_000_000 }))).toBeNull();
    expect(readClip(testClip({ gapUs: 0 }))).toBeNull();
  });
});
