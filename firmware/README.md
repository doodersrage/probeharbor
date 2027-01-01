# ProbeHarbor probe firmware

`probeharbor-probe/` is the generic firmware behind the browser flasher at
[probeharbor.dev/flash](https://probeharbor.dev/flash). Unlike the samples in
[`sketches/`](../sketches/), nothing is compiled in: Wi‑Fi and the device key
are set after flashing.

| | |
|---|---|
| Boards | ESP32, ESP32-S3, ESP32-C3 (one image per chip family) |
| Sensor | Data on GPIO 4 with a 4.7kΩ pull-up. DS18B20s are tried first (up to four → `temp1`…`temp4`); with none, a DHT22 or DHT11 is auto-detected → `temp1` + `humidity1` |
| I²C (auto-detected) | SHT31, BME280, or AHT20 on SDA/SCL → `temp_air`, `humidity_air` (+ `pressure_air` from a BME280) |
| Leak / door / battery | Only when enabled (`TTEXTRAS<TAB>leak,door,battery` over USB, or the portal's extras box): `leak1` (wet = pin to GND), `door1` (true = open; reed switch to GND when shut), `battery_pct` (1:1 divider, 3.3–4.2 V) |
| Pins | ESP32: I²C 21/22, leak 27, door 26, battery 35 · S3: I²C 8/9, leak 5, door 6, battery 7 · C3: I²C 6/7, leak 5, door 10, battery 3 · diagrams: [probeharbor.dev/wiring](https://probeharbor.dev/wiring) |
| Interval | One POST a minute to `/api/ingest/<device key>`; from 1.2.3 also right away when the door changes (held 200 ms, at most one extra POST per 5 s). Verified on a plain ESP32 (see HARDWARE-TESTS.md) |

## Camera board (experimental)

`esp32s3cam` is a separate image for ESP32-S3-CAM boards with 16 MB flash,
8 MB PSRAM and an OV3660 or OV2640 (sold by FORIOT and others). **Live
page, plan check and stills tested on one FORIOT board (2026-12-30), an
SHT31 on 41/42 too (2026-12-31); other sensors and updates not yet (HARDWARE-TESTS.md test 18). Not on `/flash`.** Don't
use the plain ESP32-S3 image for the camera: it has no camera support and its
sensor pins are the camera's.

| | |
|---|---|
| Sensor pins | DS18B20 / DHT 21 · I²C 41/42 · leak 14 · door 47 · battery 1. Check them against the labels on the board |
| Live page | `http://<address>:8080/`, user name `camera`, on the local network only. The probe prints the address (`TT camera: http://…`) |
| Password | 8 to 63 characters, on the setup page or as `TTCAM<TAB>password` over USB; `TTCAM<TAB>off` removes it. No password, no page. Holding BOOT erases it |
| Plan | Pro and above. The probe asks `GET /api/camera/access` after boot and every minute; offline, the last answer holds for 24 hours |
| Limits | 640×480, up to 10 frames a second, one viewer, 10 minutes at a time. Watching never records or uploads anything |
| Stills | Only when someone presses "Take a picture" on the device's page: the check above then returns `capture`, a one-time request id, and the probe sends one 1024×768 JPEG (640×480 while someone is watching) to `POST /api/camera/still`, always over a verified connection. Works without a camera password |
| Clips | Only when someone presses "Record a clip": the check returns `clip`, a one-time request id. About 5 s at 640×480, 5 frames a second, no sound, as an AVI file (Motion JPEG, `clip.h`) of about 320 KB, at most 600 KB, to `POST /api/camera/clip`. Recording and sending run in their own task, so readings carry on. A clip the server refuses isn't recorded again; other failures get three tries |
| Movement | Off until an owner or member turns on "Watch for movement" on the device's page (`"motion":true` in the same check). The camera then runs all the time, compares two pictures a second (`motion.h`), reports `motion1` with the readings (at once when it starts, true until a minute after it ends) and sends the picture that showed it, at most every 5 minutes. Lamps, shadows and screens can set it off; it can't see in the dark |

The password itself isn't sent (HTTP Digest), but the video isn't encrypted:
people on the same network could read it. Don't forward the port to the
internet.

```bash
cd firmware/probeharbor-probe && pio run -e esp32s3cam -t upload
pnpm firmware:build --camera   # also writes the image and manifest-esp32s3cam.json
```

Updates: `firmware:sign` signs this image as `esp32s3cam` once it's in
`public/firmware/`. A camera board only takes that entry, never `esp32s3`.

## Setup after flashing

- **USB:** the flasher page sends `TTCFG<TAB>ssid<TAB>password<TAB>key` at 115200 baud.
- **Phone:** join the `ProbeHarbor-Setup` Wi‑Fi network and fill in the portal.
- **Reset:** hold BOOT for five seconds to erase Wi‑Fi and the key.

Lines the device prints for the flasher page start with `TT ` (`TT wifi ok`,
`TT post 200 probes=1`, `TT key rejected…`).

## Building

```bash
pip install platformio
pnpm firmware:build        # compile, merge, and write public/firmware/
pnpm firmware:build --check  # compile only (what CI runs)
```

The merged images and `manifest.json` in `public/firmware/` are committed so
deploys do not need the ESP32 toolchain. Bump `FIRMWARE_VERSION` in
`src/main.cpp` when behaviour changes, rebuild, and commit the new images.

Test on real hardware before publishing new images: CI only proves they compile.

## Certificate checking (from 1.5.0)

Posts verify probeharbor.dev against the roots in
`probeharbor-probe/src/ca_roots.h` (Let's Encrypt, Google Trust Services,
SSL.com: the CAs Cloudflare issues from). Regenerate with
`pnpm firmware:roots` when one of those CAs adds a root; it fails if a
listed root has left Node's Mozilla store. If verification fails 3 times in
a row the probe keeps posting unverified and reports `"tls":"unverified"`.

## Over-the-air updates (from 1.5.0)

Probes on 1.5.0 or later update themselves (an hour after boot, then
daily; `noupdate` in the extras opts a probe out) from
`public/firmware/ota.json`, a manifest signed with a key only the owner
holds (design: `IMPLEMENTATION_LOG.md`, "signed OTA updates + verified
TLS"). The update image is the app part of the image `/flash` serves, so
there is nothing extra to build.

Once, on the publishing machine:

```bash
pnpm firmware:keygen   # private key → ~/.config/probeharbor/ota-signing-key.pem (mode 600)
                       # public key  → probeharbor-probe/src/ota_pubkey.h (commit it)
```

Put the private key file in a password manager. It never goes in the repo,
GitHub or CI. Lost, it means probes can only be updated over USB again,
with firmware carrying a new public key.

Each release, after testing on hardware:

```bash
pnpm firmware:build
pnpm firmware:sign --rollout 10   # first a tenth of probes; --rollout 100 later
```

`sign` refuses a key that doesn't match the committed public key, and checks
every signature before writing `ota.json`. Commit the images,
`manifest.json` and `ota.json` together. To stop a rollout, sign again with
`--rollout 0`.
