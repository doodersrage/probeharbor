/**
 * ProbeHarbor probe: DS18B20 or DHT22/DHT11 → push ingest, configured after flashing.
 *
 * Unlike the sketches under sketches/, nothing is compiled in. The Wi-Fi
 * network and the device key are set either:
 *   - over USB serial, by the flasher page:  TTCFG<TAB>ssid<TAB>password<TAB>key
 *   - or through the "ProbeHarbor-Setup" Wi-Fi portal (captive page).
 * Hold the BOOT button for 5 seconds to erase both and start over.
 *
 * Every line the device prints for the flasher page starts with "TT ".
 * Wiring: sensor data on SENSOR_PIN (GPIO 4) with a 4.7k pull-up to 3.3V.
 * The pin is checked for DS18B20s first (up to four, reported as temp1..temp4);
 * if there are none it tries a DHT22 or DHT11 (reported as temp1 + humidity1).
 * Nothing to configure: the same wiring and image work for either sensor.
 *
 * Also, on each board's pins (see platformio.ini):
 *   - I2C air sensor, auto-detected: SHT31 (0x44/0x45), BME280 (0x76/0x77),
 *     or AHT20 (0x38) → temp_air, humidity_air (+ pressure_air for BME280).
 *     On the ESP32 build, if nothing answers on the default pins at boot, the
 *     Adafruit Feather pins are tried too (HUZZAH32, ESP32 Feather V2).
 *     A sensor that is found but won't give a reading prints
 *     "TT sensor problem: <name> found but not reading: <why>…" and, if nothing
 *     else was read, "TT nothing sent: <name> found but not reading" (not the
 *     DS18B20/DHT hint).
 *   - Leak contact (wet pulls LEAK_PIN to GND) → leak1, door reed switch
 *     (closed pulls DOOR_PIN to GND) → door1 (true = open), battery through
 *     a 1:1 divider on BATTERY_PIN → battery_pct. These three can't be
 *     detected (an unwired pin reads "dry"/"open"), so they're reported only
 *     when enabled: a TTEXTRAS<TAB>leak,door,battery line over USB (sent
 *     by the flasher page before TTCFG) or the portal's "extras" box.
 *
 * Readings keep their time (1.3.0+). Once the clock is set over NTP, each
 * reading is stamped and kept in a buffer until the server confirms it, then
 * sent as {"readings": [{..., "recorded_at": <unix s>}]}. A Wi-Fi or server
 * outage loses nothing until the buffer is full (BUFFER_SLOTS readings, then
 * the oldest go first). The buffer survives the probe's own restarts but not
 * a power cut. A server that answers 400 to a batch (one older than
 * 2026-11) gets plain readings, as before 1.3.0, until the next restart.
 *
 * Over-the-air updates (1.5.0+; 1.4.x were test-only builds): an hour after boot and then daily, the probe
 * reads OTA_MANIFEST_PATH (public/firmware/ota.json, made by
 * `pnpm firmware:sign`). It installs a newer version only if the manifest
 * entry for its chip is signed by the key in ota_pubkey.h, the download
 * matches the signed size and SHA-256, and its rollout bucket is in.
 * A new image is on probation until its first 2xx post: a restart before
 * that (crash, watchdog) makes the bootloader go back to the old one, and
 * 30 minutes without a 2xx makes the probe go back itself. "noupdate" in
 * the extras turns updates off for this probe.
 *
 * Verified TLS (1.5.0+): posts check probeharbor.dev's certificate against
 * the roots in ca_roots.h (`pnpm firmware:roots`). After 3 certificate
 * failures in a row (a CA change, a bad clock, an intercepting proxy) the
 * probe keeps posting without verification, prints "TT tls: certificate
 * not verified", sends "tls":"unverified" so the server can warn, and tries
 * verified again a day later. OTA downloads don't need this: they're signed.
 *
 * Camera builds (PROBE_CAMERA, env esp32s3cam): a password-protected live
 * page on the local network (camera.cpp). It stays off until a password is
 * set (TTCAM<TAB>password over USB, "TTCAM<TAB>off" to remove it, or the
 * setup page) and the server says the household's plan includes the camera
 * (cameraAccessTick). They read their own OTA entry, never the plain S3 one:
 * that image uses the camera's pins for sensors.
 *
 * Watchdog (1.3.1+): if loop() stops coming round for WATCHDOG_S seconds
 * (anything stuck: a sensor library, the network stack), the chip restarts.
 * Buffered readings survive that restart; the next boot prints
 * "TT restarted by watchdog".
 */
#include <Adafruit_AHTX0.h>
#include <Adafruit_BME280.h>
#include <Adafruit_SHT31.h>
#include <Arduino.h>
#include <DHTesp.h>
#include <DallasTemperature.h>
#include <HTTPClient.h>
#include <OneWire.h>
#include <Preferences.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <WiFiManager.h>
#include <Wire.h>
#include <esp_attr.h>
#include <esp_system.h>
#include <esp_task_wdt.h>
#include <esp_core_dump.h>
#include <esp_ota_ops.h>
#include <mbedtls/base64.h>
#include <mbedtls/pk.h>
#include <mbedtls/sha256.h>
#include <mbedtls/x509.h>
#include <time.h>
#include <Update.h>

#include "ca_roots.h"
#include "camera.h"
#include "ota_pubkey.h"

#ifndef FIRMWARE_VERSION
#define FIRMWARE_VERSION "1.6.2"
#endif
/*
 * The flasher talks to whichever USB port the board is plugged into. On the
 * ESP32-S3 and ESP32-C3 that can be a UART bridge (Serial) or the chip's own USB
 * port (USBSerial), so these builds listen and answer on both. When no computer
 * is listening on the native port, the core skips or times out those writes
 * (about 100 ms), so nothing blocks.
 */
#if defined(ARDUINO_USB_MODE) && ARDUINO_USB_MODE && !ARDUINO_USB_CDC_ON_BOOT
class DualConsole : public Stream {
 public:
  void begin(unsigned long baud) {
    Serial.begin(baud);
    USBSerial.begin();
  }
  int available() override { return Serial.available() + USBSerial.available(); }
  int read() override { return Serial.available() > 0 ? Serial.read() : USBSerial.read(); }
  int peek() override { return Serial.available() > 0 ? Serial.peek() : USBSerial.peek(); }
  void flush() override {
    Serial.flush();
    USBSerial.flush();
  }
  size_t write(uint8_t c) override { return write(&c, 1); }
  size_t write(const uint8_t *buffer, size_t size) override {
    Serial.write(buffer, size);
    USBSerial.write(buffer, size);
    return size;
  }
  using Print::write;
};
static DualConsole Console;
#else
#define Console Serial
#endif

#ifndef INGEST_HOST
#define INGEST_HOST "probeharbor.dev"
#endif
#ifndef ONE_WIRE_PIN
#define ONE_WIRE_PIN 4
#endif
#ifndef RESET_PIN
#define RESET_PIN 0
#endif
#ifndef I2C_SDA_PIN
#define I2C_SDA_PIN 21
#endif
#ifndef I2C_SCL_PIN
#define I2C_SCL_PIN 22
#endif
#ifndef LEAK_PIN
#define LEAK_PIN 27
#endif
#ifndef DOOR_PIN
#define DOOR_PIN 26
#endif
#ifndef BATTERY_PIN
#define BATTERY_PIN 35
#endif

static const unsigned long POST_INTERVAL_MS = 60UL * 1000UL;
static const unsigned long RESET_HOLD_MS = 5000UL;
static const unsigned long WIFI_JOIN_TIMEOUT_MS = 20000UL;
static const unsigned long FIRST_POST_RETRY_MS = 5000UL;
static const unsigned long PORTAL_TIMEOUT_S = 180UL;
static const unsigned long OFFLINE_RESTART_MS = 60UL * 1000UL;
static const uint8_t MAX_PROBES = 4;
static const size_t MAX_KEY_LEN = 128;
static const size_t MAX_EXTRAS_LEN = 40;
// With another sensor already reporting, only look for a DHT every Nth post:
// each DHT search blocks for several seconds.
static const uint8_t DHT_RETRY_EVERY = 10;

// Reading buffer: 240 readings is 4 hours at one a minute (~55 KB of RAM).
static const uint16_t BUFFER_SLOTS = 240;
static const size_t SLOT_BODY = 224;
// Readings per request; the server takes up to 100 and 64 KB.
static const uint16_t BATCH_MAX = 30;
// Requests per send, so a long backlog can't hold up the loop for minutes.
static const uint8_t BATCHES_PER_SEND = 4;
// Longest legitimate stall is one HTTPS request (10 s connect + 20 s TLS
// handshake + 15 s read, ~45 s) or a Wi-Fi join (20 s); long waits also feed
// it as they go.
static const uint32_t WATCHDOG_S = 60;

// This image's name in ota.json. Boards that share a chip but not an image need their own.
#ifndef OTA_BUILD
#define OTA_BUILD CONFIG_IDF_TARGET
#endif
#ifndef OTA_MANIFEST_PATH
#define OTA_MANIFEST_PATH "/firmware/ota.json"
#endif
#ifndef OTA_FIRST_CHECK_MS
#define OTA_FIRST_CHECK_MS (60UL * 60UL * 1000UL)
#endif
#ifndef OTA_PROBATION_MS
#define OTA_PROBATION_MS (30UL * 60UL * 1000UL)
#endif
static const unsigned long OTA_CHECK_EVERY_MS = 24UL * 60UL * 60UL * 1000UL;
static const size_t OTA_MANIFEST_MAX = 4096;
static const uint8_t TLS_FAILURES_BEFORE_FALLBACK = 3;
static const unsigned long TLS_RETRY_MS = 24UL * 60UL * 60UL * 1000UL;
// 2025-01-01: an earlier clock hasn't been set by NTP yet.
static const time_t CLOCK_VALID_AFTER = 1735689600;

OneWire oneWire(ONE_WIRE_PIN);
DallasTemperature probes(&oneWire);
DHTesp dht;
// Once a DHT answers, stop scanning for DS18B20s: the 1-Wire reset pulse on the
// shared pin can look like a DHT start signal and spoil the next read.
bool dhtFound = false;

/** A reading only counts if the sensor answered and the numbers are physically possible. */
static bool dhtReadingOk(const TempAndHumidity& th) {
  return dht.getStatus() == DHTesp::ERROR_NONE && !isnan(th.temperature) && !isnan(th.humidity) &&
         th.humidity >= 0.0f && th.humidity <= 100.0f && th.temperature > -40.0f && th.temperature < 80.0f;
}

/**
 * Find a DHT on the pin and take a first reading. The library's AUTO_DETECT
 * falls back to DHT11 for good after a single timeout, and a DHT22 decoded as a
 * DHT11 gives plausible-looking but wrong values (seen in the field: 50% RH
 * read as 25). So try DHT22 decoding first, a few times, and accept only
 * possible values; a real DHT11 read as a DHT22 reports humidity far above
 * 100% and falls through to DHT11.
 */
static bool detectDht(TempAndHumidity& out) {
  const DHTesp::DHT_MODEL_t models[] = {DHTesp::DHT22, DHTesp::DHT11};
  const int attempts[] = {3, 2};
  for (int m = 0; m < 2; m++) {
    dht.setup(ONE_WIRE_PIN, models[m]);
    for (int i = 0; i < attempts[m]; i++) {
      delay(dht.getMinimumSamplingPeriod());  // also lets the line settle after the 1-Wire scan
      out = dht.getTempAndHumidity();
      if (dhtReadingOk(out)) return true;
    }
  }
  return false;
}
uint8_t dhtRetryIn = 0;

// I2C air sensor (auto-detected).
enum AirKind { AIR_NONE, AIR_SHT31, AIR_BME280, AIR_AHT20 };
AirKind air = AIR_NONE;
Adafruit_SHT31 sht31;
Adafruit_BME280 bme;
Adafruit_AHTX0 aht;

static bool i2cPresent(uint8_t address) {
  Wire.beginTransmission(address);
  return Wire.endTransmission() == 0;
}

// I2C pins in use. Starts at the board defaults; boot detection may move it to a
// Feather's pins (see detectAirAtBoot).
int i2cSda = I2C_SDA_PIN;
int i2cScl = I2C_SCL_PIN;

static void detectAir() {
  if ((i2cPresent(0x44) && sht31.begin(0x44)) || (i2cPresent(0x45) && sht31.begin(0x45))) {
    air = AIR_SHT31;
  } else if ((i2cPresent(0x76) && bme.begin(0x76, &Wire)) || (i2cPresent(0x77) && bme.begin(0x77, &Wire))) {
    air = AIR_BME280;  // begin() rejects a BMP280 (no humidity) by chip id
  } else if (i2cPresent(0x38) && aht.begin(&Wire)) {
    air = AIR_AHT20;
  } else {
    air = AIR_NONE;
    return;
  }
  const char* names[] = {"", "SHT31", "BME280", "AHT20"};
  Console.printf("TT sensor: %s on I2C (SDA %d, SCL %d)\n", names[air], i2cSda, i2cScl);
}

#ifdef FEATHER_I2C_FALLBACK
// Adafruit Feathers put SDA/SCL (and the STEMMA QT port) on other pins:
//   HUZZAH32:         SDA 23, SCL 22
//   ESP32 Feather V2: SDA 22, SCL 20, port powered by GPIO 2
// Tried only at boot and only if nothing answered on the default pins, so a
// DevKit with no I2C sensor just sees a short blink on its GPIO 2 LED.
struct I2cPins {
  int sda, scl, powerPin;
};
static const I2cPins FEATHER_I2C[] = {{23, 22, -1}, {22, 20, 2}};

static void useI2c(int sda, int scl) {
  Wire.end();
  Wire.begin(sda, scl);
  i2cSda = sda;
  i2cScl = scl;
}
#endif

static void detectAirAtBoot() {
  detectAir();
#ifdef FEATHER_I2C_FALLBACK
  for (const I2cPins& pins : FEATHER_I2C) {
    if (air != AIR_NONE) return;
    if (pins.powerPin >= 0) {
      pinMode(pins.powerPin, OUTPUT);
      digitalWrite(pins.powerPin, HIGH);
      delay(10);  // let the sensor power up
    }
    useI2c(pins.sda, pins.scl);
    detectAir();
    if (air == AIR_NONE && pins.powerPin >= 0) {
      digitalWrite(pins.powerPin, LOW);
      pinMode(pins.powerPin, INPUT);
    }
  }
  // Nothing anywhere: back to the defaults so later retries use the documented pins.
  if (air == AIR_NONE) useI2c(I2C_SDA_PIN, I2C_SCL_PIN);
#endif
}

// Why the last I2C reading failed, for the serial log (set by readAir).
char airProblem[80] = "";

/**
 * One AHT20 measurement, read directly instead of through Adafruit_AHTX0's
 * getEvent(): that waits for the busy bit with no time limit, and a failed
 * status read looks busy (0xFF), so a sensor that stops answering froze the
 * whole probe. Here the wait is bounded, and each failure says what went wrong.
 */
static bool readAht20(float& tempC, float& humidity) {
  const uint8_t addr = 0x38;
  Wire.beginTransmission(addr);
  Wire.write(0xAC);  // trigger measurement
  Wire.write(0x33);
  Wire.write(0x00);
  if (Wire.endTransmission() != 0) {
    snprintf(airProblem, sizeof(airProblem), "no answer to the measure command");
    return false;
  }
  uint8_t d[6] = {0};
  unsigned long start = millis();
  delay(80);  // a measurement takes about 75 ms
  for (;;) {
    if (Wire.requestFrom(addr, (uint8_t)6) != 6) {
      snprintf(airProblem, sizeof(airProblem), "no data after the measure command");
      return false;
    }
    for (uint8_t i = 0; i < 6; i++) d[i] = Wire.read();
    if (!(d[0] & 0x80)) break;  // not busy: data is ready
    if (millis() - start > 500) {
      snprintf(airProblem, sizeof(airProblem), "stuck busy (status 0x%02X)", d[0]);
      return false;
    }
    delay(20);
  }
  uint32_t rawH = ((uint32_t)d[1] << 12) | ((uint32_t)d[2] << 4) | (d[3] >> 4);
  uint32_t rawT = ((uint32_t)(d[3] & 0x0F) << 16) | ((uint32_t)d[4] << 8) | d[5];
  humidity = rawH * 100.0f / 1048576.0f;
  tempC = rawT * 200.0f / 1048576.0f - 50.0f;
  if (!(d[0] & 0x08)) {
    snprintf(airProblem, sizeof(airProblem), "not calibrated (status 0x%02X, %.1f C, %.1f%%)", d[0], tempC, humidity);
  }
  return true;
}

/** Read the I2C sensor; NaN pressure when the sensor has none. False drops it so it is re-detected. */
static bool readAir(float& tempC, float& humidity, float& pressureHpa) {
  pressureHpa = NAN;
  airProblem[0] = '\0';
  if (air == AIR_SHT31) {
    tempC = sht31.readTemperature();
    humidity = sht31.readHumidity();
  } else if (air == AIR_BME280) {
    tempC = bme.readTemperature();
    humidity = bme.readHumidity();
    pressureHpa = bme.readPressure() / 100.0f;
  } else if (air == AIR_AHT20) {
    if (!readAht20(tempC, humidity)) return false;
  } else {
    return false;
  }
  bool ok = !isnan(tempC) && !isnan(humidity) && humidity >= 0.0f && humidity <= 100.0f &&
            tempC > -40.0f && tempC < 85.0f;
  if (!ok && airProblem[0] == '\0') {
    snprintf(airProblem, sizeof(airProblem), "impossible values (%.1f C, %.1f%%)", tempC, humidity);
  }
  return ok;
}

// Contacts and battery the user said are wired (see the header comment).
bool optLeak = false;
bool optDoor = false;
bool optBattery = false;
bool optNoUpdate = false;
String extras;

Preferences prefs;
WiFiManager wifiManager;
// Phone keyboards must not "fix" what's typed (autocorrect, capitals, smart
// punctuation can turn a code or key into something else).
WiFiManagerParameter keyParam("key", "Device key or pairing code (Dashboard → Devices)", "", MAX_KEY_LEN,
                              "autocomplete=\"off\" autocorrect=\"off\" autocapitalize=\"none\" spellcheck=\"false\"");
// Shown on the setup page above the fields (a parameter with no id is text).
// WiFiManager keeps a pointer to this text, so rewriting the buffer changes
// the next page load: after a failed join it says why (setupNoteFailed).
static const char SETUP_HELP[] =
    "<p>After Save the probe joins your Wi-Fi; that can take up to a minute. If the Wi-Fi "
    "password was wrong, reconnect to ProbeHarbor-Setup, open 192.168.4.1 and try again.</p>";
static char setupNote[512];
WiFiManagerParameter setupHelp(setupNote);
// Last station disconnect reason (esp_wifi_types.h), for the setup page note.
volatile uint8_t lastWifiReason = 0;

static void setupNoteHelp() {
  strlcpy(setupNote, SETUP_HELP, sizeof(setupNote));
}

/**
 * "Couldn't join <network>" and the likely cause, on the setup page. Before
 * 1.6.2 the reason only went to the serial log; on the phone the page just
 * said "Saving credentials" (owner's tests, 2026-11-16).
 */
static void setupNoteFailed(const String& ssid) {
  String name;
  for (unsigned i = 0; i < ssid.length() && i < 32; i++) {  // the name is shown as HTML
    char ch = ssid[i];
    if (ch == '&') name += "&amp;";
    else if (ch == '<') name += "&lt;";
    else if (ch == '>') name += "&gt;";
    else if (ch == '"') name += "&quot;";
    else if (ch == '\'') name += "&#39;";
    else name += ch;
  }
  const char* why;
  switch (lastWifiReason) {
    case 2: case 15: case 202: case 204:  // auth expired, 4-way handshake, auth failed, handshake timeout
      why = "The password looks wrong (passwords are case-sensitive).";
      break;
    case 201:  // no AP found
      why = "The network wasn't found: check its name, and that it's a 2.4 GHz network (the probe "
            "can't use 5 GHz).";
      break;
    default:
      why = "Check the network name and password, and that the network is in range.";
  }
  snprintf(setupNote, sizeof(setupNote),
           "<p style=\"color:#b00\"><strong>Couldn't join %s.</strong> %s Choose it and try again.</p>%s",
           name.c_str(), why, SETUP_HELP);
}
WiFiManagerParameter extrasParam("extras", "Also wired (any of: leak, door, battery)", "", MAX_EXTRAS_LEN);

#ifdef PROBE_CAMERA
// Never filled in with the saved password: the setup page is open to anyone nearby.
WiFiManagerParameter cameraParam("campass", "Camera page password (8 or more characters; blank keeps the current one)", "",
                                 CAMERA_PASSWORD_MAX, "type=\"password\" autocomplete=\"new-password\"");
#endif

String deviceKey;
// A pairing code typed where the key goes (1.6.0), traded for the key once
// Wi-Fi is up (claimPairingCode). Kept in NVS ("pair") across restarts.
String pairCode;
unsigned long pairNextTry = 0;
String serialLine;
unsigned long lastPost = 0;
unsigned long resetHeldSince = 0;
unsigned long offlineSince = 0;
bool firstPostDone = false;
bool postNow = false;

// Door changes post right away (not just every POST_INTERVAL_MS), so the
// server sees each open/close at the time it happened and an opening shorter
// than a minute isn't missed. A new state must hold DOOR_DEBOUNCE_MS (reed
// switch bounce), and change-triggered posts are at least DOOR_MIN_GAP_MS
// apart so a flapping switch can't flood the server.
static const unsigned long DOOR_DEBOUNCE_MS = 200UL;
static const unsigned long DOOR_MIN_GAP_MS = 5000UL;
int doorPosted = -1;  // pin level in the last post; -1 until the first one
int doorCandidate = -1;
unsigned long doorCandidateSince = 0;

static void checkDoorChange(unsigned long now) {
  if (!optDoor) return;
  int level = digitalRead(DOOR_PIN);
  if (level != doorCandidate) {
    doorCandidate = level;
    doorCandidateSince = now;
    return;
  }
  if (doorPosted < 0 || level == doorPosted) return;
  if (now - doorCandidateSince < DOOR_DEBOUNCE_MS) return;
  if (lastPost != 0 && now - lastPost < DOOR_MIN_GAP_MS) return;  // retried on a later loop
  postNow = true;
}

/** Accept a bare key or a pasted ingest URL; keep only the key. */
String normalizeKey(String raw) {
  raw.trim();
  int marker = raw.indexOf("/api/ingest/");
  if (marker >= 0) raw = raw.substring(marker + 12);
  int cut = raw.indexOf('?');
  if (cut >= 0) raw = raw.substring(0, cut);
  while (raw.endsWith("/")) raw.remove(raw.length() - 1);
  raw.trim();
  if (raw.length() > MAX_KEY_LEN) return "";
  return raw;
}

/** Letters and digits only, upper-cased: what's left of a typed code. */
static String alnumUpper(const String& raw) {
  String s;
  for (unsigned i = 0; i < raw.length() && s.length() <= 64; i++) {
    unsigned char ch = (unsigned char)raw[i];
    if (isalnum(ch)) s += (char)toupper(ch);
  }
  return s;
}

/**
 * A pairing code (8 characters of 23456789ABCDEFGHJKMNPQRSTUVWXYZ, shown
 * XXXX-XXXX), normalised, or "". Everything but letters and digits is
 * ignored: phones send other dashes, non-breaking spaces and full stops
 * (the first phone test on 2026-11-16 saved a typed code as a key).
 * Device keys (48 hex characters) are never codes. Matches
 * src/lib/pairingCode.ts.
 */
static String asPairingCode(const String& raw) {
  static const char* ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
  String s = alnumUpper(raw);
  if (s.length() != 8) return "";
  for (unsigned i = 0; i < 8; i++) {
    if (strchr(ALPHABET, s[i]) == nullptr) return "";
  }
  return s;
}

void saveKey(const String &raw) {
  String code = asPairingCode(raw);
  if (!code.isEmpty()) {
    // The current key (if any) keeps working until the claim replaces it.
    pairCode = code;
    pairNextTry = 0;
    prefs.putString("pair", pairCode);
    Console.println("TT pairing code saved");
    return;
  }
  // Something code-sized that isn't a valid code: never a device key (48
  // characters), so don't replace the key with it; say so instead.
  unsigned n = alnumUpper(raw).length();
  if (n >= 6 && n <= 12) {
    Console.printf("TT pairing code rejected: not a valid code (%u letters and digits, needs 8)\n", n);
    return;
  }
  String key = normalizeKey(raw);
  if (key.isEmpty()) return;
  deviceKey = key;
  prefs.putString("key", deviceKey);
  Console.println("TT key saved");
}

/** "leak,door,battery,noupdate" (any order, any subset); anything else is ignored. */
void applyExtras(const String& raw) {
  String lower = raw;
  lower.toLowerCase();
  optLeak = lower.indexOf("leak") >= 0;
  optDoor = lower.indexOf("door") >= 0;
  optBattery = lower.indexOf("batt") >= 0;
  optNoUpdate = lower.indexOf("noupdate") >= 0;
  extras = "";
  if (optLeak) extras += "leak,";
  if (optDoor) extras += "door,";
  if (optBattery) extras += "battery,";
  if (optNoUpdate) extras += "noupdate,";
  if (extras.endsWith(",")) extras.remove(extras.length() - 1);
  if (optLeak) pinMode(LEAK_PIN, INPUT_PULLUP);
  if (optDoor) pinMode(DOOR_PIN, INPUT_PULLUP);
}

void saveExtras(const String& raw) {
  applyExtras(raw);
  prefs.putString("extras", extras);
  Console.println("TT extras: " + (extras.isEmpty() ? String("none") : extras));
}

#ifdef PROBE_CAMERA
/** Save the camera page's password ("off" removes it). The password is never printed. */
static void saveCameraPassword(const String& raw) {
  const bool off = raw == "off";
  if (raw.isEmpty() || !cameraSetPassword(off ? String() : raw)) {
    Console.printf("TT camera password not changed: use %u to %u characters\n", (unsigned)CAMERA_PASSWORD_MIN,
                   (unsigned)CAMERA_PASSWORD_MAX);
    return;
  }
  if (off) prefs.remove("campass");
  else prefs.putString("campass", raw);
  Console.println(off ? "TT camera password removed: camera page off" : "TT camera password saved");
}
#endif

#if CONFIG_IDF_TARGET_ESP32C3
extern bool lowTxPower;  // defined with applyTxPower() below
#endif
// Set when the setup page is saved; WiFiManager joins the new network on
// its next process() call (blocking), so loop() checks two passes later.
uint8_t portalSavePasses = 0;

void onPortalParamsSaved() {
  portalSavePasses = 1;
  lastWifiReason = 0;
  WiFi.setAutoReconnect(true);  // off after a failed join (afterPortalSave)
#if CONFIG_IDF_TARGET_ESP32C3
  // WiFiManager joins the entered network next: at full power unless this
  // board is known to need low (a normal C3 far from its router needs full).
  if (!lowTxPower) WiFi.setTxPower(WIFI_POWER_19_5dBm);
#endif
  saveKey(keyParam.getValue());
  saveExtras(extrasParam.getValue());
#ifdef PROBE_CAMERA
  if (cameraParam.getValue()[0] != '\0') {
    saveCameraPassword(cameraParam.getValue());
    cameraParam.setValue("", CAMERA_PASSWORD_MAX);
  }
#endif
}

/** Wait for the station to connect; false after WIFI_JOIN_TIMEOUT_MS. */
static bool waitForWifi() {
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < WIFI_JOIN_TIMEOUT_MS) {
    delay(250);
    esp_task_wdt_reset();
  }
  return WiFi.status() == WL_CONNECTED;
}

#if CONFIG_IDF_TARGET_ESP32C3
/*
 * ESP32-C3 SuperMini boards fail to join at the chip's full transmit power
 * (their antenna layout; 3 failures in a row on one, 2026-11-14) and join at
 * 8.5 dBm. Full power is tried first, so boards that can use it keep their
 * range; when a join fails, it's retried at 8.5 dBm, and if that works the
 * board remembers it ("lowtx" in settings, cleared by the BOOT reset).
 */
bool lowTxPower = false;

static void applyTxPower() {
  if (lowTxPower) WiFi.setTxPower(WIFI_POWER_8_5dBm);
}

/**
 * The setup network only has to reach a phone a few metres away. At full
 * power a C3 SuperMini's setup network could be missing from the phone's
 * list (owner's test 2026-11-16), the same radio fault that stops it
 * joining at full power. WiFiManager starts the access point at full
 * power, so lower it once it's up.
 */
static void setupNetworkAtLowPower() {
  WiFi.setTxPower(WIFI_POWER_8_5dBm);
}

/** Retry a failed join at 8.5 dBm; ssid null means the saved network. */
static bool joinAtLowPower(const char* ssid, const char* pass) {
  if (lowTxPower) return false;  // already low: nothing else to try
  Console.println("TT wifi: retrying at low transmit power");
  WiFi.disconnect();
  lowTxPower = true;
  // Keep the setup network if it's up (AP+STA): a phone on the setup page
  // stays connected while this retry runs.
  if ((WiFi.getMode() & WIFI_MODE_STA) == 0) WiFi.mode(WIFI_STA);
  applyTxPower();
  if (ssid == nullptr) WiFi.begin();
  else WiFi.begin(ssid, pass);
  if (waitForWifi()) {
    prefs.putBool("lowtx", true);
    Console.println("TT wifi: joined at low transmit power; this board will keep using it");
    return true;
  }
  lowTxPower = false;
  WiFi.setTxPower(WIFI_POWER_19_5dBm);
  return false;
}
#else
static void applyTxPower() {}
static void setupNetworkAtLowPower() {}
static bool joinAtLowPower(const char*, const char*) { return false; }
#endif

/** Why a join failed, from the Wi-Fi driver (reason codes in esp_wifi_types.h). */
static void logWifiDisconnects() {
  WiFi.onEvent(
      [](WiFiEvent_t, WiFiEventInfo_t info) {
        // Keep the most telling reason since the last Save: a plain timeout
        // (39) or our own disconnect (8) came after "wrong password" (2)
        // and hid it (S3 test, 2026-11-17).
        uint8_t r = info.wifi_sta_disconnected.reason;
        bool telling = r == 2 || r == 15 || r == 201 || r == 202 || r == 204;
        bool keep = lastWifiReason == 2 || lastWifiReason == 15 || lastWifiReason == 201 ||
                    lastWifiReason == 202 || lastWifiReason == 204;
        if (telling || !keep) lastWifiReason = r;
        Console.printf("TT wifi disconnected: reason %u\n", (unsigned)info.wifi_sta_disconnected.reason);
      },
      ARDUINO_EVENT_WIFI_STA_DISCONNECTED);
}

/** TTCFG<TAB>ssid<TAB>password<TAB>key, sent by the flasher page over USB. */
void handleConfigLine(const String &line) {
  int a = line.indexOf('\t');
  int b = a < 0 ? -1 : line.indexOf('\t', a + 1);
  int c = b < 0 ? -1 : line.indexOf('\t', b + 1);
  if (a < 0 || b < 0 || c < 0) {
    Console.println("TT config error: expected TTCFG<TAB>ssid<TAB>password<TAB>key");
    return;
  }
  String ssid = line.substring(a + 1, b);
  String pass = line.substring(b + 1, c);
  String key = line.substring(c + 1);
  if (ssid.isEmpty() || normalizeKey(key).isEmpty()) {
    Console.println("TT config error: network name and device key are required");
    return;
  }
  saveKey(key);

  Console.println("TT wifi joining");
  // Only when it's running: WiFiManager 2.0.17's shutdownConfigPortal() calls
  // server->handleClient() even after an earlier shutdown freed the server, so
  // a second TTCFG (the flasher resends until it sees "key saved", and a probe
  // already online may be re-configured) crashed here before saving the new
  // Wi-Fi (found by 1.5.0 on the C3, 2026-11-14, from its core dump).
  if (wifiManager.getConfigPortalActive()) wifiManager.stopConfigPortal();
  WiFi.mode(WIFI_STA);
  applyTxPower();
  WiFi.persistent(true);
  WiFi.begin(ssid.c_str(), pass.c_str());
  if (waitForWifi() || joinAtLowPower(ssid.c_str(), pass.c_str())) {
    Console.println("TT wifi ok");
    postNow = true;
  } else {
    Console.println("TT wifi failed: check the network name and password (2.4 GHz only)");
  }
}

bool otaCheckNow = false;  // set by the TTTEST ota hook
// Certificate checking (see the header comment).
bool tlsUnverified = false;
uint8_t tlsCertFailures = 0;
unsigned long tlsUnverifiedSince = 0;
bool tlsAnnounced = false;
bool testWrongCa = false;  // TTTEST tlsbad / tlsgood
String otaManifestPath = OTA_MANIFEST_PATH;  // test builds can change it (TTTEST ota)

#ifdef PROBE_TEST_HOOKS
/*
 * Test builds only (-DPROBE_TEST_HOOKS; never in /flash images): fake the
 * failures HARDWARE-TESTS.md test 10 needs on a network nobody can turn off.
 *   TTTEST<TAB>fail<TAB><seconds>  posts fail (-1) without sending
 *   TTTEST<TAB>drop                 next post is sent, its reply thrown away
 *   TTTEST<TAB>wifioff              drop Wi-Fi (the offline restart follows)
 *   TTTEST<TAB>hang                 stop the loop (the watchdog restarts the chip)
 *   TTTEST<TAB>ota<TAB><path>        read the OTA manifest at <path> now
 *   TTTEST<TAB>tlsbad                trust only a root that doesn't sign the site
 *   TTTEST<TAB>tlsgood               trust the real roots and retry verification now
 *   TTTEST<TAB>camera                camera builds: allow the page without asking the server
 *   TTTEST<TAB>shot                  camera builds: take pictures without Wi-Fi, print one as base64
 *   TTTEST<TAB>watch                 camera builds: watch for movement for 40 s, print the scores
 *   TTTEST<TAB>motion                camera builds: watch until restart; movement is printed, not sent
 *   TTTEST<TAB>clipsend              camera builds: record and send a clip nobody asked for; the server must refuse it (409)
 *   TTTEST<TAB>clip                  camera builds: record three clips as a request would, send nothing; clipdump prints the last
 *   TTTEST<TAB>still                 camera builds: take five stills as a request would, print the last
 *   TTTEST<TAB>crash                 write through a null pointer (a real panic and core dump)
 *   TTTEST<TAB>stopportal            the guarded portal stop a settings line does (1.5.1)
 *   TTTEST<TAB>stopportal-old        the unguarded stop 1.5.0 did (crashes with no portal running)
 */
unsigned long testFailUntil = 0;
bool testDropReply = false;
bool testCameraAllowed = false;
bool testClipSend = false;
bool testMotionLocal = false;    // TTTEST motion

static void handleTestLine(const String& line) {
  if (line.startsWith("TTTEST\tfail\t")) {
    unsigned long secs = line.substring(12).toInt();
    testFailUntil = millis() + secs * 1000UL;
    Console.printf("TT test: posts fail for %lu s\n", secs);
  } else if (line == "TTTEST\tdrop") {
    testDropReply = true;
    Console.println("TT test: next reply will be dropped");
  } else if (line == "TTTEST\twifioff") {
    Console.println("TT test: Wi-Fi off");
    WiFi.disconnect();
  } else if (line.startsWith("TTTEST\tota\t")) {
    otaManifestPath = line.substring(11);
    Console.println("TT test: OTA check of " + otaManifestPath);
    otaCheckNow = true;
  } else if (line == "TTTEST\ttlsbad") {
    testWrongCa = true;
    Console.println("TT test: trusting the wrong root");
  } else if (line == "TTTEST\ttlsgood") {
    testWrongCa = false;
    tlsUnverified = false;
    tlsCertFailures = 0;
    Console.println("TT test: trusting the real roots again");
  } else if (line == "TTTEST\tstopportal") {
    Console.printf("TT test: portal active %d; guarded stop\n", (int)wifiManager.getConfigPortalActive());
    if (wifiManager.getConfigPortalActive()) wifiManager.stopConfigPortal();
    Console.println("TT test: still running");
  } else if (line == "TTTEST\tstopportal-old") {
    Console.printf("TT test: portal active %d; unguarded stop (1.5.0)\n", (int)wifiManager.getConfigPortalActive());
    wifiManager.stopConfigPortal();
    Console.println("TT test: still running");
#ifdef PROBE_CAMERA
  } else if (line == "TTTEST\tcamera") {
    testCameraAllowed = true;
    cameraSetEnabled(true);
    Console.println("TT test: camera page allowed until restart");
  } else if (line == "TTTEST\tshot") {
    cameraSelfTest();
  } else if (line == "TTTEST\twatch") {
    cameraWatchTest();
  } else if (line == "TTTEST\tmotion") {
    testCameraAllowed = testMotionLocal = true;
    cameraSetEnabled(true);
    cameraSetWatch(true);
    Console.println("TT test: watching for movement until restart, nothing sent");
  } else if (line == "TTTEST\tstill") {
    cameraStillTest();
  } else if (line == "TTTEST\tclipsend") {
    testClipSend = true;
  } else if (line == "TTTEST\tclip" || line == "TTTEST\tclipdump") {
    cameraClipTest(line.endsWith("dump"));
#endif
  } else if (line == "TTTEST\tcrash") {
    Console.println("TT test: crashing on purpose");
    delay(100);
    *(volatile uint32_t*)nullptr = 0xdead;
  } else if (line == "TTTEST\thang") {
    Console.println("TT test: hanging the loop");
    for (;;) delay(1000);  // yields, so only the loop task's watchdog can end this
  }
}
#endif

void readSerial() {
  while (Console.available() > 0) {
    char ch = (char)Console.read();
    if (ch == '\r') continue;
    if (ch == '\n') {
      // TTEXTRAS<TAB>leak,door,battery comes just before TTCFG from the flasher page.
      if (serialLine.startsWith("TTEXTRAS\t")) saveExtras(serialLine.substring(9));
      else if (serialLine.startsWith("TTCFG\t")) handleConfigLine(serialLine);
      else if (serialLine == "TTSTATUS") postNow = true;
#ifdef PROBE_CAMERA
      else if (serialLine.startsWith("TTCAM\t")) saveCameraPassword(serialLine.substring(6));
#endif
#ifdef PROBE_TEST_HOOKS
      else if (serialLine.startsWith("TTTEST\t")) handleTestLine(serialLine);
#endif
      serialLine = "";
    } else if (serialLine.length() < 400) {
      serialLine += ch;
    }
  }
}

void checkResetButton() {
  if (digitalRead(RESET_PIN) == LOW) {
    if (resetHeldSince == 0) resetHeldSince = millis();
    if (millis() - resetHeldSince >= RESET_HOLD_MS) {
      Console.println("TT reset: clearing Wi-Fi and device key");
      // lowtx describes the board (a C3 SuperMini that only joins at low
      // power), not the user's settings: keep it, or the setup that follows
      // fails to join at full power until the portal times out.
      bool keepLowTx = prefs.getBool("lowtx", false);
      prefs.clear();
      if (keepLowTx) prefs.putBool("lowtx", true);
      wifiManager.resetSettings();
      delay(500);
      ESP.restart();
    }
  } else {
    resetHeldSince = 0;
  }
}

/**
 * Readings not yet confirmed by the server. In .noinit RAM: not cleared at
 * boot, so it survives ESP.restart() (the offline restart below) but not a
 * power cut. Checked at boot; anything that doesn't look like ours is cleared.
 */
struct BufferedReading {
  uint32_t t;               // Unix seconds
  char body[SLOT_BODY];     // "\"temp1\":41.00,..." fields, each ending in ','
};
struct ReadingBuffer {
  uint32_t magic;
  uint16_t head;
  uint16_t count;
  BufferedReading slots[BUFFER_SLOTS];
};
static const uint32_t BUFFER_MAGIC = 0x50480130u ^ (uint32_t)sizeof(ReadingBuffer);
__NOINIT_ATTR static ReadingBuffer rb;
// A server that refused a batch with 400 gets plain readings until restart.
bool plainOnly = false;
bool clockAnnounced = false;

static void bufferClear() {
  rb.magic = BUFFER_MAGIC;
  rb.head = 0;
  rb.count = 0;
}

static void bufferCheckAtBoot() {
  bool ok = rb.magic == BUFFER_MAGIC && rb.head < BUFFER_SLOTS && rb.count <= BUFFER_SLOTS;
  for (uint16_t i = 0; ok && i < rb.count; i++) {
    const BufferedReading& r = rb.slots[(rb.head + i) % BUFFER_SLOTS];
    ok = r.t > (uint32_t)CLOCK_VALID_AFTER && memchr(r.body, 0, SLOT_BODY) != nullptr && r.body[0] == '"';
  }
  if (!ok) {
    bufferClear();
  } else if (rb.count > 0) {
    Console.printf("TT buffer: %u reading(s) kept from before the restart\n", (unsigned)rb.count);
  }
}

static bool clockValid() { return time(nullptr) > CLOCK_VALID_AFTER; }

static void bufferPush(uint32_t t, const String& fields) {
  if (fields.length() >= SLOT_BODY) return;  // can't happen with today's sensors
  if (rb.count == BUFFER_SLOTS) {
    rb.head = (rb.head + 1) % BUFFER_SLOTS;  // full: the oldest reading goes
    rb.count--;
  }
  BufferedReading& slot = rb.slots[(rb.head + rb.count) % BUFFER_SLOTS];
  slot.t = t;
  memcpy(slot.body, fields.c_str(), fields.length() + 1);
  rb.count++;
}

static void bufferDrop(uint16_t n) {
  if (n > rb.count) n = rb.count;
  rb.head = (rb.head + n) % BUFFER_SLOTS;
  rb.count -= n;
}

// OTA probation: set at boot when this image was just installed over the
// air and hasn't been confirmed by a 2xx post yet.
bool otaPending = false;
unsigned long lastOtaCheck = 0;
bool otaCheckedOnce = false;

/** The first 2xx after an OTA update: keep this image. */
static void otaConfirm() {
  if (!otaPending) return;
  otaPending = false;
  esp_ota_mark_app_valid_cancel_rollback();
  Console.println("TT ota: " FIRMWARE_VERSION " confirmed");
}

/*
 * Crash reports (1.5.1+). After a crash the chip writes a core dump to its
 * coredump partition. At boot we read the dump's summary into a small JSON
 * object, send it once as "crash" next to fw/rssi, and erase the dump after
 * the server answers 2xx (so a failed post resends it). The server decodes
 * the addresses with this build's function table, found by the ELF hash.
 *   ESP32 / S3: pc plus the backtrace the summary holds.
 *   C3: no backtrace on the chip; ra, then code addresses found on the
 *   crashed task's stack (the server keeps those inside known functions).
 */
String crashJson = "";  // empty: nothing to report

static const char* resetReasonName(esp_reset_reason_t why) {
  switch (why) {
    case ESP_RST_POWERON: return "poweron";
    case ESP_RST_SW: return "software";
    case ESP_RST_PANIC: return "panic";
    case ESP_RST_INT_WDT: return "int_wdt";
    case ESP_RST_TASK_WDT: return "task_wdt";
    case ESP_RST_WDT: return "wdt";
    case ESP_RST_DEEPSLEEP: return "deepsleep";
    case ESP_RST_BROWNOUT: return "brownout";
    default: return "other";
  }
}

static String hex32(uint32_t v) {
  char buf[11];
  snprintf(buf, sizeof(buf), "0x%08lx", (unsigned long)v);
  return String(buf);
}

#if CONFIG_IDF_TARGET_ESP32C3
static bool isCodeAddress(uint32_t a) {
  return (a >= 0x42000000 && a < 0x42800000) || (a >= 0x4037c000 && a < 0x403e0000);
}
#endif

static void loadCrashReport() {
  esp_core_dump_summary_t* sum = (esp_core_dump_summary_t*)malloc(sizeof(esp_core_dump_summary_t));
  if (sum == nullptr) return;
  if (esp_core_dump_get_summary(sum) != ESP_OK) {
    free(sum);
    return;
  }
  char elf[APP_ELF_SHA256_SZ];
  memcpy(elf, sum->app_elf_sha256, sizeof(elf));
  elf[sizeof(elf) - 1] = '\0';
  char task[17];
  memcpy(task, sum->exc_task, 16);
  task[16] = '\0';
  for (char* c = task; *c; c++) {
    if (*c < 0x20 || *c > 0x7e || *c == '"' || *c == '\\') *c = '?';
  }

  String bt = "";
  uint8_t frames = 0;
#if CONFIG_IDF_TARGET_ESP32C3
  uint32_t cause = sum->ex_info.mcause;
  uint32_t addr = sum->ex_info.mtval;
  if (isCodeAddress(sum->ex_info.ra)) {
    bt += "\"" + hex32(sum->ex_info.ra) + "\"";
    frames++;
  }
  const uint32_t* words = (const uint32_t*)sum->exc_bt_info.stackdump;
  uint32_t count = sum->exc_bt_info.dump_size / 4;
  if (count > CONFIG_ESP_COREDUMP_SUMMARY_STACKDUMP_SIZE / 4) count = CONFIG_ESP_COREDUMP_SUMMARY_STACKDUMP_SIZE / 4;
  for (uint32_t i = 0; i < count && frames < 16; i++) {
    if (!isCodeAddress(words[i])) continue;
    if (frames > 0) bt += ",";
    bt += "\"" + hex32(words[i]) + "\"";
    frames++;
  }
#else
  uint32_t cause = sum->ex_info.exc_cause;
  uint32_t addr = sum->ex_info.exc_vaddr;
  uint32_t depth = sum->exc_bt_info.depth < 16 ? sum->exc_bt_info.depth : 16;
  for (uint32_t i = 0; i < depth; i++) {
    if (frames > 0) bt += ",";
    bt += "\"" + hex32(sum->exc_bt_info.bt[i]) + "\"";
    frames++;
  }
#endif
  crashJson = String("{\"elf\":\"") + elf + "\",\"task\":\"" + task + "\",\"pc\":\"" +
              hex32(sum->exc_pc) + "\",\"bt\":[" + bt + "],\"cause\":" + String((unsigned long)cause) +
              ",\"addr\":\"" + hex32(addr) + "\",\"reset\":\"" + resetReasonName(esp_reset_reason()) + "\"}";
  Console.printf("TT crash: %s stopped at %s; reporting it with the next post\n", task, hex32(sum->exc_pc).c_str());
  free(sum);
}

/** Any 2xx: keep an OTA image on probation, and drop a crash report the server now has. */
static void postAccepted() {
  otaConfirm();
  if (crashJson.length() == 0) return;
  crashJson = "";
  esp_core_dump_image_erase();
  Console.println("TT crash: report sent");
}

/**
 * Tell the Arduino core not to confirm a new image at boot: we do, on the
 * first 2xx. The core declares this weak in a C file (esp32-hal-misc.c), so
 * the override needs C linkage; without extern "C" it silently never runs.
 */
extern "C" bool verifyRollbackLater() { return true; }

static String deviceFields(int batteryPct) {
  // The dashboard compares fw with /flash's current version to offer updates.
  String out = "\"fw\":\"" FIRMWARE_VERSION "\",\"rssi\":" + String(WiFi.RSSI());
  if (batteryPct >= 0) out += ",\"battery_pct\":" + String(batteryPct);
  if (tlsUnverified) out += ",\"tls\":\"unverified\"";
  if (crashJson.length() > 0) out += ",\"crash\":" + crashJson;
  return out;
}

/** After a verified connection attempt: count certificate failures, fall back after 3. */
static void noteCertificateCheck(WiFiClientSecure& client, int code) {
  if (code > 0) {
    tlsCertFailures = 0;
    if (!tlsAnnounced) {
      tlsAnnounced = true;
      Console.println("TT tls: server certificate verified");
    }
    return;
  }
  char why[80] = "";
  int err = client.lastError(why, sizeof(why));
  if (err != MBEDTLS_ERR_X509_CERT_VERIFY_FAILED && err != MBEDTLS_ERR_X509_FATAL_ERROR) return;  // not a certificate problem
  if (++tlsCertFailures < TLS_FAILURES_BEFORE_FALLBACK) {
    Console.printf("TT tls: certificate check failed (%s)\n", why);
    return;
  }
  tlsUnverified = true;
  tlsUnverifiedSince = millis();
  tlsAnnounced = false;
  Console.printf("TT tls: certificate not verified (%s): posting without verification, retrying in a day\n", why);
}

/** POST to ingest; returns the HTTP status, or a negative HTTPClient error. */
static int postBody(const String& body, String* response = nullptr) {
#ifdef PROBE_TEST_HOOKS
  if ((long)(testFailUntil - millis()) > 0) return -1;
#endif
  if (tlsUnverified && millis() - tlsUnverifiedSince >= TLS_RETRY_MS) {
    tlsUnverified = false;  // a day on: try checking the certificate again
    tlsCertFailures = 0;
  }
  WiFiClientSecure client;
  if (tlsUnverified) {
    client.setInsecure();
  } else {
#ifdef PROBE_TEST_HOOKS
    client.setCACert(testWrongCa ? CA_UNRELATED_TEST_PEM : CA_ROOTS_PEM);
#else
    client.setCACert(CA_ROOTS_PEM);
#endif
  }
  client.setHandshakeTimeout(20);  // seconds; the default 120 outlasts the watchdog
  HTTPClient http;
  http.setConnectTimeout(10000);
  http.setTimeout(15000);
  // The key goes in a header, not the path, so it stays out of request URLs
  // (proxy and server logs). `_` is the server's header-only placeholder;
  // it has accepted X-Ingest-Key since 2026-09.
  if (!http.begin(client, String("https://") + INGEST_HOST + "/api/ingest/_")) {
    Console.println("TT post failed: could not open connection");
    return -1000;
  }
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-Ingest-Key", deviceKey);
  int code = http.POST(body);
  if (response != nullptr && code > 0) *response = http.getString();
  http.end();
  if (!tlsUnverified) noteCertificateCheck(client, code);
#ifdef PROBE_TEST_HOOKS
  if (response != nullptr && code > 0) Console.println("TT test: server said " + *response);
  if (testDropReply) {
    testDropReply = false;
    Console.printf("TT test: reply %d dropped\n", code);
    return -11;  // HTTPC_ERROR_READ_TIMEOUT: as if the reply never came
  }
#endif
  return code;
}

/**
 * Trade the saved pairing code for this probe's device key:
 * POST /api/pair/claim {code, chip} -> {key, device}. The code works once;
 * 400/404 (malformed, unknown, used, expired) drop it, anything else
 * (offline, 429, 5xx) is retried every PAIR_RETRY_MS. Same certificate
 * policy as uploads.
 */
static const unsigned long PAIR_RETRY_MS = 30000UL;

static void claimPairingCode(unsigned long now) {
  if (pairCode.isEmpty() || WiFi.status() != WL_CONNECTED) return;
  if (pairNextTry != 0 && (long)(now - pairNextTry) < 0) return;
  pairNextTry = (now + PAIR_RETRY_MS) == 0 ? 1 : now + PAIR_RETRY_MS;
  esp_task_wdt_reset();

  // Always a verified connection, even when uploads have fallen back to
  // unverified TLS: the answer is the device key.
  WiFiClientSecure client;
  client.setCACert(CA_ROOTS_PEM);
  client.setHandshakeTimeout(20);
  HTTPClient http;
  http.setConnectTimeout(10000);
  http.setTimeout(15000);
  if (!http.begin(client, String("https://") + INGEST_HOST + "/api/pair/claim")) {
    Console.println("TT pairing: could not open connection, retrying");
    return;
  }
  http.addHeader("Content-Type", "application/json");
  int code = http.POST(String("{\"code\":\"") + pairCode + "\",\"chip\":\"" + ESP.getChipModel() + "\"}");
  String response = code > 0 ? http.getString() : String();
  http.end();
  if (code <= 0) {
    char why[80] = "";
    client.lastError(why, sizeof(why));
    Console.printf("TT pairing: no answer (%d%s%s), retrying in 30 s\n", code, why[0] ? ", " : "", why);
    return;
  }

  if (code == 200) {
    int at = response.indexOf("\"key\":\"");
    int end = at < 0 ? -1 : response.indexOf('"', at + 7);
    String key = end < 0 ? String() : response.substring(at + 7, end);
    bool hex = key.length() >= 16 && key.length() <= MAX_KEY_LEN;
    for (unsigned i = 0; hex && i < key.length(); i++) hex = isxdigit((unsigned char)key[i]);
    if (!hex) {
      Console.println("TT pairing: unexpected answer, retrying");
      return;
    }
    deviceKey = key;
    prefs.putString("key", deviceKey);
    prefs.remove("pair");
    pairCode = "";
    Console.println("TT paired: key saved");
    postNow = true;
  } else if (code == 400 || code == 404) {
    prefs.remove("pair");
    pairCode = "";
    Console.println("TT pairing code rejected: get a new code from Dashboard → Devices");
  } else {
    Console.printf("TT pairing: server said %d, retrying in 30 s\n", code);
  }
}

#ifdef PROBE_CAMERA
/**
 * The camera is a paid feature, decided by the server: GET
 * /api/camera/access (X-Ingest-Key) -> {"allowed": true|false} plus, when
 * someone pressed "Take a picture", "capture": its request id (sendStill),
 * "clip": the same for "Record a clip" (startClip),
 * and "motion": true when the household wants it to watch for movement. Asked after boot and every CAMERA_CHECK_MS. Off until the
 * first yes. If the server can't be reached the last answer stands for CAMERA_ANSWER_MAX_MS, so an
 * internet outage doesn't close a page that only needs the local network.
 * Always a verified connection: an unverified "yes" would mean nothing.
 */
static const unsigned long CAMERA_CHECK_MS = 60UL * 1000UL;
static const unsigned long CAMERA_ANSWER_MAX_MS = 24UL * 60UL * 60UL * 1000UL;
unsigned long cameraLastTry = 0;
unsigned long cameraAnsweredAt = 0;
bool cameraAnswered = false;
bool cameraAllowed = false;

static void setCameraAllowed(bool allowed, const char* why) {
  if (!cameraAnswered || allowed != cameraAllowed) Console.printf("TT camera: %s\n", why);
  cameraAnswered = true;
  cameraAllowed = allowed;
  cameraAnsweredAt = millis();
  cameraSetEnabled(allowed);
}

/** POST one JPEG to /api/camera/still. `header`/`value` say why it was taken. */
static int uploadPicture(const uint8_t* picture, size_t length, time_t takenAt, const char* header,
                         const String& value) {
  esp_task_wdt_reset();
  // Always verified, unlike readings: this is a picture of someone's home.
  WiFiClientSecure client;
  client.setCACert(CA_ROOTS_PEM);
  client.setHandshakeTimeout(20);
  HTTPClient http;
  http.setConnectTimeout(10000);
  http.setTimeout(15000);
  int code = -1;
  // Connect first, so a slow connection and a slow upload each get the whole
  // watchdog time. HTTPClient then uses the open connection.
  const bool connected = client.connect(INGEST_HOST, 443, 10000);
  esp_task_wdt_reset();
  if (connected && http.begin(client, String("https://") + INGEST_HOST + "/api/camera/still")) {
    http.addHeader("Content-Type", "image/jpeg");
    http.addHeader("X-Ingest-Key", deviceKey);
    http.addHeader(header, value);
    if (clockValid()) http.addHeader("X-Taken-At", String((unsigned long)takenAt));
    code = http.POST((uint8_t*)picture, length);
    http.end();
  }
  esp_task_wdt_reset();
  if (code == 201) Console.printf("TT camera: picture sent (%u bytes)\n", (unsigned)length);
  else Console.printf("TT camera problem: picture not accepted (%d)\n", code);
  return code;
}

/**
 * Take the picture that was asked for and send it. The request works once. If
 * it fails the server still has the request, so the next check brings it
 * again; after 10 minutes it lapses.
 */
static void sendStill(const String& requestId) {
  esp_task_wdt_reset();  // the check before this may have been slow
  uint8_t* picture = nullptr;
  size_t length = 0;
  if (!cameraTakeStill(&picture, &length, 15000)) {
    Console.println("TT camera problem: a picture was asked for, but the camera didn't take one");
    return;
  }
  uploadPicture(picture, length, time(nullptr), "X-Capture-Id", requestId);
  free(picture);
}

/**
 * A clip takes about 6 s to record and 5 to 26 s to send (317 KB at about
 * -60 dBm, FORIOT board, 2026-12-31), so it has its own task: readings and door
 * changes carry on. One at a time. The request works once, and stays with the
 * server until the clip arrives, so the next check brings it again after a
 * failure; clipTries stops that when the server said no or it keeps failing.
 */
static const unsigned long CLIP_UPLOAD_MAX_MS = 90000UL;
static const uint8_t CLIP_MAX_TRIES = 3;
struct ClipJob {
  char requestId[37];
  char key[96];
};
static ClipJob clipJob;
static volatile bool clipBusy = false;
static volatile uint8_t clipTries = 0;

/** POST the clip in small pieces, with one time limit for all of it. Returns the HTTP status, or -1. */
static int uploadClip(const uint8_t* clip, size_t length, time_t takenAt) {
  WiFiClientSecure client;
  client.setCACert(CA_ROOTS_PEM);
  client.setHandshakeTimeout(20);
  client.setTimeout(15);  // seconds
  const unsigned long started = millis();
  if (!client.connect(INGEST_HOST, 443, 10000)) return -1;
  client.printf(
      "POST /api/camera/clip HTTP/1.1\r\nHost: %s\r\nConnection: close\r\nContent-Type: video/x-msvideo\r\n"
      "Content-Length: %u\r\nX-Ingest-Key: %s\r\nX-Capture-Id: %s\r\n",
      INGEST_HOST, (unsigned)length, clipJob.key, clipJob.requestId);
  if (clockValid()) client.printf("X-Taken-At: %lu\r\n", (unsigned long)takenAt);
  client.print("\r\n");
  for (size_t at = 0; at < length;) {
    // The server may answer early, e.g. when the plan has ended.
    if (client.available() || !client.connected() || millis() - started > CLIP_UPLOAD_MAX_MS) break;
    const size_t piece = length - at < 4096 ? length - at : 4096;
    const size_t sent = client.write(clip + at, piece);
    if (sent == 0) break;
    at += sent;
  }
  const unsigned long waiting = millis();
  while (!client.available() && client.connected() && millis() - waiting < 20000UL) delay(20);
  // "HTTP/1.1 201 Created"
  const String status = client.readStringUntil('\n');
  client.stop();
  return status.startsWith("HTTP/1.") && status.length() > 12 ? status.substring(9, 12).toInt() : -1;
}

static void clipTask(void*) {
  {
    uint8_t* clip = nullptr;
    size_t length = 0;
    time_t takenAt = 0;
    if (!cameraRecordClip(&clip, &length, &takenAt, 30000)) {
      Console.println("TT camera problem: a clip was asked for, but the camera didn't record one");
    } else {
      const unsigned long started = millis();
      const int code = uploadClip(clip, length, takenAt);
      free(clip);
      const unsigned took = (millis() - started) / 1000UL;
      if (code == 201) Console.printf("TT camera: clip sent (%u bytes, %u s)\n", (unsigned)length, took);
      else Console.printf("TT camera problem: clip not accepted (%d, %u bytes, %u s)\n", code, (unsigned)length, took);
      if (code == 201 || (code >= 400 && code < 500 && code != 429)) clipTries = CLIP_MAX_TRIES;
    }
  }
  memset(clipJob.key, 0, sizeof(clipJob.key));
  clipBusy = false;
  vTaskDelete(nullptr);
}

static void startClip(const String& requestId) {
  if (clipBusy) return;
  if (requestId != clipJob.requestId) clipTries = 0;
  if (clipTries >= CLIP_MAX_TRIES || deviceKey.length() >= sizeof(clipJob.key)) return;
  clipTries = clipTries + 1;
  strlcpy(clipJob.requestId, requestId.c_str(), sizeof(clipJob.requestId));
  strlcpy(clipJob.key, deviceKey.c_str(), sizeof(clipJob.key));
  clipBusy = true;
  // Core 1, like loop(): the camera task fills core 0 while it records.
  if (xTaskCreatePinnedToCore(clipTask, "clip", 10240, nullptr, 1, nullptr, 1) != pdPASS) {
    clipBusy = false;
    Console.println("TT camera problem: not enough memory to record a clip");
  }
}

/**
 * Movement seen by the camera, reported as motion1 (readSensors). It posts at
 * once when it starts, like a door change, and stays true until nothing has
 * moved for MOTION_HOLD_MS. The reading goes first; then one picture, at most
 * every MOTION_PICTURE_GAP_MS. A picture that isn't accepted is dropped: the
 * server decides the limits (cameraLimits.ts).
 */
static const unsigned long MOTION_HOLD_MS = 60000UL;
static const unsigned long MOTION_MIN_GAP_MS = 5000UL;
static const unsigned long MOTION_PICTURE_GAP_MS = 5UL * 60UL * 1000UL;
int motionPosted = -1;  // the last value sent; -1 for none
unsigned long motionPictureAt = 0;

static void motionTick(unsigned long now) {
#ifdef PROBE_TEST_HOOKS
  if (testMotionLocal) {
    static bool was = false;
    static unsigned long told = 0;
    const bool is = cameraMoved(MOTION_HOLD_MS);
    if (is != was || now - told >= 5000UL) {
      cameraWatchStats();
      Console.printf("TT test: watching %d movement %d, free heap %u, free PSRAM %u\n", (int)cameraWatching(), (int)is,
                     (unsigned)ESP.getFreeHeap(), (unsigned)ESP.getFreePsram());
      was = is;
      told = now;
    }
    return;
  }
#endif
  if (!cameraWatching() && motionPosted != 1) return;
  if (motionPictureAt == 0 || now - motionPictureAt >= MOTION_PICTURE_GAP_MS) cameraKeepMotionPicture();
  if (cameraMoved(MOTION_HOLD_MS) && motionPosted != 1) {
    if (lastPost == 0 || now - lastPost >= MOTION_MIN_GAP_MS) {
      Console.println("TT camera: movement");
      postNow = true;
    }
    return;  // the picture waits for the reading
  }
  uint8_t* picture = nullptr;
  size_t length = 0;
  time_t takenAt = 0;
  if (!cameraTakeMotionPicture(&picture, &length, &takenAt)) return;
  if (WiFi.status() == WL_CONNECTED) {
    uploadPicture(picture, length, takenAt, "X-Capture-Reason", "motion");
    motionPictureAt = millis();
    if (motionPictureAt == 0) motionPictureAt = 1;
  }
  free(picture);
}

static String jsonField(const String& json, const char* key);  // defined with the OTA code below

static void cameraAccessTick(unsigned long now) {
#ifdef PROBE_TEST_HOOKS
  if (testClipSend) {
    testClipSend = false;
    startClip("00000000-0000-4000-8000-000000000000");
  }
  if (testCameraAllowed) return;
#endif
  if (cameraAllowed && now - cameraAnsweredAt >= CAMERA_ANSWER_MAX_MS) {
    setCameraAllowed(false, "off, the server hasn't confirmed the plan for a day");
    cameraAnswered = false;
  }
  if (WiFi.status() != WL_CONNECTED || deviceKey.isEmpty()) return;
  if (cameraLastTry != 0 && now - cameraLastTry < CAMERA_CHECK_MS) return;
  cameraLastTry = now == 0 ? 1 : now;
  esp_task_wdt_reset();

  WiFiClientSecure client;
  client.setCACert(CA_ROOTS_PEM);
  client.setHandshakeTimeout(20);
  HTTPClient http;
  http.setConnectTimeout(10000);
  http.setTimeout(15000);
  if (!http.begin(client, String("https://") + INGEST_HOST + "/api/camera/access")) return;
  http.addHeader("X-Ingest-Key", deviceKey);
  http.addHeader("X-Camera-Features", "clips");  // older firmware can't record them
  int code = http.GET();
  String response = code == 200 ? http.getString() : String();
  http.end();
  if (code == 200 && response.indexOf("\"allowed\":true") >= 0) {
    if (!cameraAnswered && !cameraHasPassword()) {
      Console.println("TT camera: live page off until you set a camera password");
    }
    setCameraAllowed(true, "included in this plan");
    String requestId = jsonField(response, "capture");
    cameraSetWatch(jsonField(response, "motion") == "true");
    if (requestId.length() == 36) sendStill(requestId);
    requestId = jsonField(response, "clip");
    if (requestId.length() == 36) startClip(requestId);
  } else if (code == 200 && response.indexOf("\"allowed\":false") >= 0) {
    setCameraAllowed(false, "off, it needs a Pro plan");
  } else if (code == 401) {
    setCameraAllowed(false, "off, the device key was rejected");
  } else {
    if (!cameraAnswered) Console.printf("TT camera: couldn't check the plan (%d), retrying\n", code);
    return;
  }
  // A camera with no sensors never posts readings, so this is its proof that
  // a new image works; without it every update would be rolled back.
  if (code == 200) otaConfirm();
}
#endif

static void reportKeyProblem(int code) {
  if (code == 401 || code == 403 || code == 404) {
    Console.println("TT key rejected: copy the device key again from Dashboard → Devices");
  }
}

/** The pre-1.3.0 request: one reading, stamped by the server. */
static void postPlain(const String& fields, int batteryPct, uint8_t sent) {
  int code = postBody("{" + fields + deviceFields(batteryPct) + "}");
  if (code == -1000) return;
  Console.printf("TT post %d probes=%u\n", code, (unsigned)sent);
  if (code >= 200 && code < 300) postAccepted();
  reportKeyProblem(code);
}

/**
 * Send buffered readings, oldest first, until the buffer is empty, a request
 * fails, or BATCHES_PER_SEND requests have gone. A reading leaves the buffer
 * only when the server has answered 2xx for it (or rejected it outright), so
 * a lost reply means a resend, which the server skips as a duplicate.
 * Returns false when the server refused batches (fall back to plain posts).
 */
static bool sendBuffer(int batteryPct, uint8_t sent) {
  for (uint8_t round = 0; round < BATCHES_PER_SEND && rb.count > 0; round++) {
    esp_task_wdt_reset();  // each request may take up to ~30 s
    uint16_t n = rb.count < BATCH_MAX ? rb.count : BATCH_MAX;
    String body = "{" + deviceFields(batteryPct) + ",\"readings\":[";
    body.reserve(n * (SLOT_BODY + 32) + 96);
    for (uint16_t i = 0; i < n; i++) {
      const BufferedReading& r = rb.slots[(rb.head + i) % BUFFER_SLOTS];
      if (i > 0) body += ",";
      body += "{";
      body += r.body;
      body += "\"recorded_at\":" + String(r.t) + "}";
    }
    body += "]}";

    String response;
    int code = postBody(body, &response);
    if (code == -1000) return true;
    if (code >= 200 && code < 300) {
      postAccepted();
      bufferDrop(n);
      Console.printf("TT post %d probes=%u buffered=%u\n", code, (unsigned)sent, (unsigned)rb.count);
      continue;
    }
    if (code == 400 && response.indexOf("\"rejected\":") >= 0) {
      // Values the server says can't be real: resending won't help.
      bufferDrop(n);
      Console.printf("TT post %d probes=%u buffered=%u\n", code, (unsigned)sent, (unsigned)rb.count);
      continue;
    }
    if (code == 400) {
      // A server from before 2026-11 doesn't read batches, and a clock the
      // server disagrees with is rejected too. Either way: plain readings.
      // (Not printed as "TT post 400": the flasher would call that a failure.)
      Console.println("TT server didn't take timed readings: sending plain readings until restart");
      bufferClear();
      return false;
    }
    if (code == 413) {
      bufferDrop(n);  // can't succeed however often it's sent
    }
    // Key problems, rate limits, server errors, no connection: keep the
    // readings and try again on the next send.
    Console.printf("TT post %d probes=%u buffered=%u\n", code, (unsigned)sent, (unsigned)rb.count);
    reportKeyProblem(code);
    return true;
  }
  return true;
}

/** A field of a flat JSON object: a string's contents or a number's text; "" if absent. */
static String jsonField(const String& json, const char* key) {
  String needle = String("\"") + key + "\"";
  int at = json.indexOf(needle);
  if (at < 0) return "";
  at = json.indexOf(':', at + needle.length());
  if (at < 0) return "";
  at++;
  while (at < (int)json.length() && isspace((unsigned char)json[at])) at++;
  if (at < (int)json.length() && json[at] == '"') {
    int end = json.indexOf('"', at + 1);
    return end < 0 ? "" : json.substring(at + 1, end);
  }
  int end = at;
  while (end < (int)json.length() && json[end] != ',' && json[end] != '}' && !isspace((unsigned char)json[end])) end++;
  return json.substring(at, end);
}

/** {"esp32s3": { ... }}: the object for one key (no nested objects inside). */
static String jsonObject(const String& json, const char* key) {
  String needle = String("\"") + key + "\"";
  int at = json.indexOf(needle);
  if (at < 0) return "";
  int open = json.indexOf('{', at + needle.length());
  int close = open < 0 ? -1 : json.indexOf('}', open);
  return close < 0 ? "" : json.substring(open, close + 1);
}

/** "1.4.0" vs "1.3.10": numeric per part, "-suffix" ignored (same as otaManifest.mjs). */
static int compareVersions(const char* a, const char* b) {
  for (int i = 0; i < 3; i++) {
    long x = strtol(a, (char**)&a, 10), y = strtol(b, (char**)&b, 10);
    if (x != y) return x < y ? -1 : 1;
    if (*a == '.') a++;
    if (*b == '.') b++;
  }
  return 0;
}

/** 0–99 from the device key, so a rollout takes the same probes each day. */
static uint8_t rolloutBucket() {
  uint32_t h = 2166136261u;  // FNV-1a
  for (size_t i = 0; i < deviceKey.length(); i++) h = (h ^ (uint8_t)deviceKey[i]) * 16777619u;
  return h % 100;
}

static void sha256Hex(const uint8_t digest[32], char out[65]) {
  for (int i = 0; i < 32; i++) snprintf(out + i * 2, 3, "%02x", digest[i]);
}

/** Does OTA_PUBLIC_KEY_PEM sign this message? */
static bool otaSignatureOk(const String& message, const String& sigB64) {
  uint8_t sig[80];
  size_t sigLen = 0;
  if (mbedtls_base64_decode(sig, sizeof(sig), &sigLen, (const uint8_t*)sigB64.c_str(), sigB64.length()) != 0) return false;
  uint8_t hash[32];
  mbedtls_sha256_ret((const uint8_t*)message.c_str(), message.length(), hash, 0);
  mbedtls_pk_context pk;
  mbedtls_pk_init(&pk);
  bool ok = mbedtls_pk_parse_public_key(&pk, (const uint8_t*)OTA_PUBLIC_KEY_PEM, sizeof(OTA_PUBLIC_KEY_PEM)) == 0 &&
            mbedtls_pk_verify(&pk, MBEDTLS_MD_SHA256, hash, sizeof(hash), sig, sigLen) == 0;
  mbedtls_pk_free(&pk);
  return ok;
}

/**
 * Download `size` bytes from `url`, skipping `offset`, into the inactive app
 * slot; keep it only if its SHA-256 is `sha256`. Returns true when it is
 * installed as the next boot image.
 */
static bool otaInstall(const String& url, size_t offset, size_t size, const String& sha256) {
  const esp_partition_t* next = esp_ota_get_next_update_partition(nullptr);
  if (next == nullptr || size > next->size) {
    Console.println("TT ota: image too big for this board, ignored");
    return false;
  }
  WiFiClientSecure client;
  client.setInsecure();  // integrity comes from the signed hash, not the connection
  client.setHandshakeTimeout(20);
  HTTPClient http;
  http.setConnectTimeout(10000);
  http.setTimeout(15000);
  if (!http.begin(client, String("https://") + INGEST_HOST + url)) return false;
  int code = http.GET();
  if (code != 200) {
    Console.printf("TT ota: download failed (%d)\n", code);
    http.end();
    return false;
  }
  WiFiClient* stream = http.getStreamPtr();
  if (!Update.begin(size)) {
    Console.printf("TT ota: can't start (%s)\n", Update.errorString());
    http.end();
    return false;
  }
  mbedtls_sha256_context ctx;
  mbedtls_sha256_init(&ctx);
  mbedtls_sha256_starts_ret(&ctx, 0);
  static uint8_t buf[1024];
  size_t skipped = 0, written = 0;
  unsigned long lastData = millis();
  bool ok = true;
  while (written < size) {
    esp_task_wdt_reset();
    int avail = stream->available();
    if (avail <= 0) {
      if (!http.connected() || millis() - lastData > 20000UL) {
        ok = false;
        break;
      }
      delay(5);
      continue;
    }
    size_t want = sizeof(buf);
    if (skipped < offset) {
      if (want > offset - skipped) want = offset - skipped;
    } else if (want > size - written) {
      want = size - written;
    }
    int got = stream->readBytes(buf, want);
    if (got <= 0) continue;
    lastData = millis();
    if (skipped < offset) {
      skipped += got;
      continue;
    }
    mbedtls_sha256_update_ret(&ctx, buf, got);
    if (Update.write(buf, got) != (size_t)got) {
      ok = false;
      break;
    }
    written += got;
  }
  http.end();
  uint8_t digest[32];
  mbedtls_sha256_finish_ret(&ctx, digest);
  mbedtls_sha256_free(&ctx);
  char hex[65];
  sha256Hex(digest, hex);
  if (!ok || written != size || !sha256.equalsIgnoreCase(hex)) {
    Update.abort();
    Console.println(ok && written == size ? "TT ota: download didn't match the signed hash, ignored"
                                          : "TT ota: download interrupted, will retry tomorrow");
    return false;
  }
  if (!Update.end()) {
    Console.printf("TT ota: image rejected (%s)\n", Update.errorString());
    return false;
  }
  return true;
}

/** Fetch the manifest; install and restart if there's a signed, newer image for this probe. */
static void otaCheck() {
  WiFiClientSecure client;
  client.setInsecure();  // the manifest is signed; see otaSignatureOk
  client.setHandshakeTimeout(20);
  HTTPClient http;
  http.setConnectTimeout(10000);
  http.setTimeout(15000);
  if (!http.begin(client, String("https://") + INGEST_HOST + otaManifestPath)) return;
  int code = http.GET();
  int length = http.getSize();
  String manifest = (code == 200 && length > 0 && length <= (int)OTA_MANIFEST_MAX) ? http.getString() : "";
  http.end();
  if (code == 404) return;  // nothing published yet
  if (manifest.isEmpty()) {
    Console.printf("TT ota: no manifest (%d)\n", code);
    return;
  }

  String version = jsonField(manifest, "version");
  if (version.isEmpty() || compareVersions(version.c_str(), FIRMWARE_VERSION) <= 0) return;  // up to date
  long rollout = jsonField(manifest, "rollout_pct").toInt();
  if (rolloutBucket() >= rollout) {
    Console.printf("TT ota: %s available, not yet for this probe (rollout %ld%%)\n", version.c_str(), rollout);
    return;
  }
  String build = jsonObject(manifest, OTA_BUILD);
  String url = jsonField(build, "url");
  size_t offset = jsonField(build, "offset").toInt();
  size_t size = jsonField(build, "size").toInt();
  String sha256 = jsonField(build, "sha256");
  String sig = jsonField(build, "sig");
  if (url.isEmpty() || !url.startsWith("/") || size == 0 || sha256.length() != 64) {
    Console.printf("TT ota: %s has no build for " OTA_BUILD "\n", version.c_str());
    return;
  }
  String message = "probeharbor-ota-v1\n" OTA_BUILD "\n" + version + "\n" + String((unsigned long)size) + "\n" + sha256 + "\n";
  if (!otaSignatureOk(message, sig)) {
    Console.printf("TT ota: %s is not signed by the ProbeHarbor key, ignored\n", version.c_str());
    return;
  }
  Console.printf("TT ota: downloading %s\n", version.c_str());
#ifdef PROBE_CAMERA
  cameraPause(true);
#endif
  const bool installed = otaInstall(url, offset, size, sha256);
#ifdef PROBE_CAMERA
  cameraPause(false);
#endif
  if (!installed) return;
  Console.printf("TT ota: installed %s, restarting\n", version.c_str());
  delay(500);
  ESP.restart();
}

/** In loop(): run otaCheck when due, and end a failed probation. */
static void otaTick(unsigned long now) {
  if (otaPending && now > OTA_PROBATION_MS) {
    Console.printf("TT ota: no successful post in %lu minutes, going back to the previous version\n",
                   (unsigned long)(OTA_PROBATION_MS / 60000UL));
    delay(200);
    esp_ota_mark_app_invalid_rollback_and_reboot();  // restarts
  }
  if (optNoUpdate || otaPending || WiFi.status() != WL_CONNECTED || deviceKey.isEmpty()) return;
  unsigned long due = otaCheckedOnce ? OTA_CHECK_EVERY_MS : OTA_FIRST_CHECK_MS;
  if (!otaCheckNow && now - lastOtaCheck < due) return;
  otaCheckNow = false;
  lastOtaCheck = now;
  otaCheckedOnce = true;
  otaCheck();
}

/**
 * Read every sensor into JSON fields ("\"temp1\":41.00," ...). Returns how
 * many sensors were read; the battery level (or -1) goes in batteryPct.
 */
uint8_t readSensors(String& body, int& batteryPct) {
  // Search the bus every time (a few ms) so a probe wired in, or added, after
  // boot is picked up without a reset -- unless a DHT is already answering.
  uint8_t found = 0;
  if (!dhtFound) {
    probes.begin();
    probes.requestTemperatures();
    found = probes.getDeviceCount();
    if (found > MAX_PROBES) found = MAX_PROBES;
  }

  body = "";
  batteryPct = -1;
  uint8_t sent = 0;
  for (uint8_t i = 0; i < found; i++) {
    float c = probes.getTempCByIndex(i);
    if (c == DEVICE_DISCONNECTED_C) continue;
    char field[32];
    snprintf(field, sizeof(field), "\"temp%u\":%.2f,", (unsigned)(i + 1), c * 9.0f / 5.0f + 32.0f);
    body += field;
    sent++;
  }
  // I2C air sensor first: it decides whether a DHT search is worth its delay.
  if (air == AIR_NONE) detectAir();
  float airC = NAN, airRh = NAN, airHpa = NAN;
  bool airOk = air != AIR_NONE && readAir(airC, airRh, airHpa);
  if (air != AIR_NONE && !airOk) {
    delay(100);  // one retry: a single bad read shouldn't drop a working sensor
    airOk = readAir(airC, airRh, airHpa);
  }
  const char* airNames[] = {"", "SHT31", "BME280", "AHT20"};
  const char* failedAir = (air != AIR_NONE && !airOk) ? airNames[air] : nullptr;
  bool airFailed = failedAir != nullptr;
  if (airFailed) {
    Console.printf("TT sensor problem: %s found but not reading: %s. Check its 3.3V, GND, SDA %d and SCL %d wires\n",
                   failedAir, airProblem[0] ? airProblem : "no reading", i2cSda, i2cScl);
    air = AIR_NONE;  // re-detect next time
  } else if (airOk && airProblem[0]) {
    Console.printf("TT sensor problem: reading sent, but %s\n", airProblem);
  }
  bool otherSensors = airOk || optLeak || optDoor;
#ifdef PROBE_CAMERA
  // Once more after watching stops, so movement isn't left "detected".
  bool motionKnown = cameraWatching() || motionPosted == 1;
#ifdef PROBE_TEST_HOOKS
  if (testMotionLocal) motionKnown = false;
#endif
  otherSensors = otherSensors || motionKnown;
#endif

  if (sent == 0) {
    // No DS18B20 on the pin: try a DHT22/DHT11 on the same data line.
    TempAndHumidity th;
    bool ok = false;
    if (dhtFound) {
      th = dht.getTempAndHumidity();
      ok = dhtReadingOk(th);
    } else if (!otherSensors || dhtRetryIn == 0) {
      ok = detectDht(th);
      dhtRetryIn = DHT_RETRY_EVERY;
    } else {
      dhtRetryIn--;
    }
    if (ok) {
      char field[64];
      snprintf(field, sizeof(field), "\"temp1\":%.2f,\"humidity1\":%.1f,",
               th.temperature * 9.0f / 5.0f + 32.0f, th.humidity);
      body += field;
      sent = 1;
      if (!dhtFound) {
        Console.printf("TT sensor: %s on GPIO %d\n", dht.getModel() == DHTesp::DHT11 ? "DHT11" : "DHT22", ONE_WIRE_PIN);
      }
      dhtFound = true;
    } else {
      // Scan for DS18B20s again next time, in case the sensor was swapped.
      dhtFound = false;
    }
  }
  if (airOk) {
    char field[96];
    snprintf(field, sizeof(field), "\"temp_air\":%.2f,\"humidity_air\":%.1f,", airC * 9.0f / 5.0f + 32.0f, airRh);
    body += field;
    if (!isnan(airHpa)) {
      snprintf(field, sizeof(field), "\"pressure_air\":%.1f,", airHpa);
      body += field;
    }
    sent++;
  }
  if (optLeak) {
    body += String("\"leak1\":") + (digitalRead(LEAK_PIN) == LOW ? "true" : "false") + ",";
    sent++;
  }
  if (optDoor) {
    // Reed switch closes (pulls low) when the magnet is next to it: door shut.
    int doorLevel = digitalRead(DOOR_PIN);
    doorPosted = doorLevel;
    body += String("\"door1\":") + (doorLevel == HIGH ? "true" : "false") + ",";
    sent++;
  }
#ifdef PROBE_CAMERA
  if (motionKnown) {
    motionPosted = cameraMoved(MOTION_HOLD_MS) ? 1 : 0;
    body += String("\"motion1\":") + (motionPosted == 1 ? "true" : "false") + ",";
    sent++;
  }
#endif
  if (optBattery) {
    // 1:1 divider, so the pin sees half the cell. Single-cell Li-ion: 3.3 V empty, 4.2 V full.
    int cellMv = (int)analogReadMilliVolts(BATTERY_PIN) * 2;
    batteryPct = constrain((cellMv - 3300) * 100 / (4200 - 3300), 0, 100);
  }

  if (sent == 0) {
    if (airFailed) {
      Console.printf("TT nothing sent: %s found but not reading\n", failedAir);
    } else {
      Console.println("TT no probe: check the wiring (DS18B20 or DHT22 data on GPIO " + String(ONE_WIRE_PIN) + ", 4.7k pull-up to 3.3V)");
    }
  }
  return sent;
}

/** Take a reading; send it, and anything buffered, when Wi-Fi is up. */
void sampleAndSend() {
  String fields;
  int batteryPct = -1;
  uint8_t sent = readSensors(fields, batteryPct);
  bool timed = !plainOnly && clockValid();
  if (sent > 0 && timed) bufferPush((uint32_t)time(nullptr), fields);

  if (WiFi.status() != WL_CONNECTED) {
    if (sent > 0) {
      if (timed) {
        Console.printf("TT offline: reading kept (%u buffered)\n", (unsigned)rb.count);
      } else {
        Console.println("TT waiting for wifi");
      }
    }
    return;
  }
  if (!plainOnly && rb.count > 0 && !sendBuffer(batteryPct, sent)) {
    plainOnly = true;
    timed = false;  // this reading went with the cleared buffer: send it plain
  }
  if (sent > 0 && !timed) postPlain(fields, batteryPct, sent);
}

void setup() {
  Console.begin(115200);
  pinMode(RESET_PIN, INPUT_PULLUP);
  probes.begin();
  prefs.begin("probeharbor", false);
  deviceKey = prefs.getString("key", "");
  pairCode = prefs.getString("pair", "");
  applyExtras(prefs.getString("extras", ""));
  extrasParam.setValue(extras.c_str(), MAX_EXTRAS_LEN);
#ifdef PROBE_CAMERA
  cameraBegin(Console);
  cameraSetPassword(prefs.getString("campass", ""));
#endif
  Wire.begin(I2C_SDA_PIN, I2C_SCL_PIN);
  detectAirAtBoot();
  bufferCheckAtBoot();

  Console.println();
  Console.println("TT firmware " FIRMWARE_VERSION);
  esp_reset_reason_t why = esp_reset_reason();
  if (why == ESP_RST_TASK_WDT || why == ESP_RST_INT_WDT || why == ESP_RST_WDT) {
    Console.println("TT restarted by watchdog: something stopped responding");
  } else if (why == ESP_RST_PANIC) {
    Console.println("TT restarted after a crash");
  }
  esp_ota_img_states_t otaState;
  if (esp_ota_get_state_partition(esp_ota_get_running_partition(), &otaState) == ESP_OK &&
      otaState == ESP_OTA_IMG_PENDING_VERIFY) {
    otaPending = true;
    Console.println("TT ota: running " FIRMWARE_VERSION " on probation until it posts");
  }
  loadCrashReport();

  wifiManager.addParameter(&setupHelp);
  wifiManager.addParameter(&keyParam);
  wifiManager.addParameter(&extrasParam);
#ifdef PROBE_CAMERA
  wifiManager.addParameter(&cameraParam);
#endif
  wifiManager.setSaveParamsCallback(onPortalParamsSaved);
  setupNoteHelp();
  wifiManager.setAPCallback([](WiFiManager* wm) {
    // Opened because the saved network failed (a changed router password,
    // say): say so on the page.
    String saved = wm->getWiFiSSID(true);
    if (!saved.isEmpty()) setupNoteFailed(saved);
#if CONFIG_IDF_TARGET_ESP32C3
    // Only the C3 lowers it (1.6.1 printed this line on every board).
    setupNetworkAtLowPower();
    Console.println("TT setup network: low transmit power");
#endif
  });
  wifiManager.setConfigPortalBlocking(false);
  wifiManager.setConfigPortalTimeout(PORTAL_TIMEOUT_S);
  // A board with the right password joins in a few seconds; a C3 SuperMini at
  // full power fails within a few. 15 s keeps the setup page's wait (this
  // plus the C3's 20 s low-power retry) near half a minute; it was 30.
  wifiManager.setConnectTimeout(15);
  // While it joins, the board can't serve the page: lock Save so a second tap
  // doesn't start the wait over, and say what's happening.
  wifiManager.setCustomHeadElement(
      "<script>document.addEventListener('submit',function(e){var b=e.target.querySelector("
      "'button[type=submit],button');if(b){setTimeout(function(){b.disabled=true;},0);"
      "b.textContent='Joining your Wi-Fi\u2026 up to a minute';}},true);"
      // WiFiManager's "Saving credentials" page never moves on: after the
      // join has had its time, go back to the form (which then says why it
      // failed); if it worked, the setup network is gone and nothing happens.
      "if(location.pathname.indexOf('wifisave')>=0)setTimeout(function(){location.replace('/wifi');},35000);"
      "</script>");
  logWifiDisconnects();
  wifiManager.setDebugOutput(false);
  bool online = false;
#ifdef PROBE_DIAG_WIFI
  {
    // Test builds only: what's saved, without the password itself.
    WiFi.mode(WIFI_STA);
    Console.printf("TT diag: saved network '%s', password %u characters\n",
                   wifiManager.getWiFiSSID(true).c_str(), (unsigned)wifiManager.getWiFiPass(true).length());
  }
#endif
#if CONFIG_IDF_TARGET_ESP32C3
  lowTxPower = prefs.getBool("lowtx", false);
  // Start the Wi-Fi driver before asking for the saved network: before that,
  // getWiFiIsSaved() reads an uninitialised config and usually says yes, so
  // 1.5.1 spent ~40 s joining nothing on a C3 with no saved network (a fresh
  // install, or after the BOOT reset) before reading settings or opening
  // the portal (found 2026-11-14, C3 SuperMini, phone portal test).
  WiFi.mode(WIFI_STA);
  applyTxPower();
  if (wifiManager.getWiFiIsSaved()) {
    // Join the saved network here first, so a failure can retry at low power
    // before WiFiManager gives up and opens the setup portal.
    WiFi.begin();
    online = waitForWifi() || joinAtLowPower(nullptr, nullptr);
  }
#endif
  if (online || wifiManager.autoConnect("ProbeHarbor-Setup")) {
    Console.println("TT wifi ok");
  } else {
    Console.println("TT setup: send settings over USB, or join the ProbeHarbor-Setup Wi-Fi network");
  }
  // After autoConnect, so the network stack is up. SNTP keeps retrying and
  // re-syncs on its own; readings are only stamped once the clock is set.
  configTime(0, 0, "pool.ntp.org", "time.cloudflare.com");

  // From here on, a loop() that stops coming round restarts the chip. Set up
  // after autoConnect, which may legitimately block for its own timeout.
  esp_task_wdt_init(WATCHDOG_S, true);
  enableLoopWDT();
}

/**
 * After the setup page is saved, WiFiManager joins the entered network in
 * the same process() call (blocking, up to 30 s), so this runs on the pass
 * right after it.
 *
 * C3 SuperMini boards only join at low transmit power: a board that has
 * never joined (no "lowtx" yet) retries at low power at once instead of
 * waiting out the portal (3 minutes) and a restart (found 2026-11-16).
 *
 * If the join still fails (a wrong password, say), stop the station
 * retrying: the Wi-Fi library reconnects every few seconds, and on the one
 * radio each attempt pulls the setup network off its channel, so the phone
 * stays connected but can't load the page to correct it (owner's test
 * 2026-11-16). The next Save turns reconnecting back on.
 */
static void afterPortalSave() {
  if (portalSavePasses == 0 || ++portalSavePasses < 2) return;
  portalSavePasses = 0;
  if (WiFi.status() == WL_CONNECTED) return;
#if CONFIG_IDF_TARGET_ESP32C3
  if (!lowTxPower) {
    // The network just entered, from the station config. Not WiFi.SSID():
    // that's the network joined, empty after a failed join.
    String ssid = wifiManager.getWiFiSSID(true);
    String pass = wifiManager.getWiFiPass(true);
    WiFi.persistent(true);
    if (!ssid.isEmpty() && joinAtLowPower(ssid.c_str(), pass.c_str())) {
      // The setup network stayed up during the retry; it closes only now.
      if (wifiManager.getConfigPortalActive()) wifiManager.stopConfigPortal();
      Console.println("TT wifi ok");
      postNow = true;
      return;
    }
  }
#endif
  if (!wifiManager.getConfigPortalActive()) return;
  Console.println("TT wifi failed: check the network name and password on the setup page");
  setupNoteFailed(wifiManager.getWiFiSSID(true));
  WiFi.setAutoReconnect(false);
  WiFi.disconnect();
  setupNetworkAtLowPower();
}

void loop() {
  wifiManager.process();
  afterPortalSave();
  readSerial();
  checkResetButton();

  unsigned long now = millis();
  checkDoorChange(now);
  // Checked every loop, not only when a reading is due, so the line comes
  // when NTP sets the clock.
  if (!clockAnnounced && clockValid()) {
    clockAnnounced = true;
    Console.println("TT clock set");
  }
#ifdef PROBE_CAMERA
  // An update pauses the camera and restarts: let a clip finish first.
  if (!clipBusy)
#endif
    otaTick(now);
  claimPairingCode(now);
#ifdef PROBE_CAMERA
  cameraAccessTick(now);
  motionTick(now);
#endif

  // A router that boots slower than this board (after a power cut) must not
  // leave the probe parked in the setup portal: once the portal has timed out
  // and Wi-Fi is still down, restart and try the saved network again.
  if (WiFi.status() == WL_CONNECTED || wifiManager.getConfigPortalActive()) {
    offlineSince = 0;
  } else if (offlineSince == 0) {
    offlineSince = now == 0 ? 1 : now;
  } else if (now - offlineSince >= OFFLINE_RESTART_MS) {
    Console.println("TT wifi lost: restarting to retry");
    delay(200);
    ESP.restart();
  }

  if (!postNow) {
    unsigned long interval = firstPostDone ? POST_INTERVAL_MS : FIRST_POST_RETRY_MS;
    if (lastPost != 0 && now - lastPost < interval) return;
  }
  postNow = false;
  lastPost = now == 0 ? 1 : now;

  if (deviceKey.isEmpty()) {
    Console.println(pairCode.isEmpty() ? "TT waiting for device key" : "TT waiting to pair");
    return;
  }
  if (WiFi.status() != WL_CONNECTED && !firstPostDone && !clockValid()) {
    // Nothing to keep a reading with yet: don't spend the fast first-post
    // retries measuring.
    Console.println("TT waiting for wifi");
    return;
  }
  sampleAndSend();
  firstPostDone = true;
}
