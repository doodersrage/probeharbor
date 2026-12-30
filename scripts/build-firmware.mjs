#!/usr/bin/env node
/**
 * Compile the generic probe firmware and publish one merged image per chip
 * family, its function table (symbols/<elf>.json, for crash reports), plus the
 * ESP Web Tools manifest, into public/firmware/ for the
 * browser flasher (/flash). The images are committed so deploys do not need
 * the ESP32 toolchain.
 *
 * Needs PlatformIO (`pip install platformio`). Set PIO to a non-default binary.
 * Usage: node scripts/build-firmware.mjs [--check] [--out <dir>] [--camera]
 *   --check  compile only
 *   --out    write the images and manifest somewhere other than public/firmware/
 *            (CI's QEMU boot check uses this, leaving the committed images alone)
 *   --camera also write the ESP32-S3-CAM image and its own flasher manifest,
 *            manifest-esp32s3cam.json. Always compiled, but not published
 *            until it has passed on hardware (HARDWARE-TESTS.md test 18).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeSymbolTable } from "./firmware-symbols.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const projectDir = join(repoRoot, "firmware", "probeharbor-probe");
const outArg = process.argv.indexOf("--out");
const outDir =
  outArg >= 0 && process.argv[outArg + 1]
    ? resolve(process.argv[outArg + 1])
    : join(repoRoot, "public", "firmware");
const pio = process.env.PIO ?? "pio";
const coreDir = process.env.PLATFORMIO_CORE_DIR ?? join(homedir(), ".platformio");
const checkOnly = process.argv.includes("--check");

/** PlatformIO env → ESP Web Tools chip family and second-stage bootloader offset. */
const CHIP_TARGETS = [
  { env: "esp32", chipFamily: "ESP32", chip: "esp32", bootloaderOffset: "0x1000" },
  { env: "esp32s3", chipFamily: "ESP32-S3", chip: "esp32s3", bootloaderOffset: "0x0" },
  { env: "esp32c3", chipFamily: "ESP32-C3", chip: "esp32c3", bootloaderOffset: "0x0" },
];
/**
 * The flasher picks an image by chip family, so a second ESP32-S3 image can't
 * be in the same manifest: the camera board gets its own.
 */
const CAMERA_TARGET = {
  env: "esp32s3cam",
  chipFamily: "ESP32-S3",
  chip: "esp32s3",
  bootloaderOffset: "0x0",
};
const TARGETS = process.argv.includes("--camera") ? [...CHIP_TARGETS, CAMERA_TARGET] : CHIP_TARGETS;

const source = readFileSync(join(projectDir, "src", "main.cpp"), "utf8");
const version = source.match(/#define FIRMWARE_VERSION "([^"]+)"/)?.[1];
if (!version) {
  console.error("FIRMWARE_VERSION not found in main.cpp");
  process.exit(1);
}

execFileSync(pio, ["run"], { cwd: projectDir, stdio: "inherit" });
if (checkOnly) process.exit(0);

const bootApp0 = join(
  coreDir,
  "packages",
  "framework-arduinoespressif32",
  "tools",
  "partitions",
  "boot_app0.bin",
);
if (!existsSync(bootApp0)) {
  console.error("Missing", bootApp0);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
for (const target of TARGETS) {
  const buildDir = join(projectDir, ".pio", "build", target.env);
  const image = `probeharbor-probe-${target.env}.bin`;
  execFileSync(
    pio,
    [
      "pkg",
      "exec",
      "-p",
      "tool-esptoolpy",
      "--",
      "esptool.py",
      "--chip",
      target.chip,
      "merge_bin",
      "-o",
      join(outDir, image),
      target.bootloaderOffset,
      join(buildDir, "bootloader.bin"),
      "0x8000",
      join(buildDir, "partitions.bin"),
      "0xe000",
      bootApp0,
      "0x10000",
      join(buildDir, "firmware.bin"),
    ],
    { cwd: projectDir, stdio: "inherit" },
  );
}

const flasherManifest = (name, targets) => ({
  name,
  version,
  new_install_prompt_erase: true,
  // The firmware has no Improv Serial; skip the dialog's 10 s Improv wait after install.
  new_install_improv_wait_time: 0,
  builds: targets.map((target) => ({
    chipFamily: target.chipFamily,
    parts: [{ path: `probeharbor-probe-${target.env}.bin`, offset: 0 }],
  })),
});
const writeManifest = (file, manifest) =>
  writeFileSync(join(outDir, file), `${JSON.stringify(manifest, null, 2)}\n`);
writeManifest("manifest.json", flasherManifest("ProbeHarbor probe", CHIP_TARGETS));
if (TARGETS.includes(CAMERA_TARGET)) {
  writeManifest(
    "manifest-esp32s3cam.json",
    flasherManifest("ProbeHarbor camera probe", [CAMERA_TARGET]),
  );
}

// Function tables for decoding crash reports, named by each build's ELF hash
// (scripts/firmware-symbols.mjs). Commit them with the images.
for (const target of TARGETS) {
  const elfPath = join(projectDir, ".pio", "build", target.env, "firmware.elf");
  const table = writeSymbolTable({
    elfPath,
    chip: target.chip,
    version,
    outDir: join(outDir, "symbols"),
  });
  console.log(`${target.env}: ${table.count} functions → symbols/${table.elf}.json`);
}
console.log(`Wrote ${relative(repoRoot, outDir) || "."}/ (version ${version})`);
