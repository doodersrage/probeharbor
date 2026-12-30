#ifdef PROBE_CAMERA
/**
 * http://<probe>:8080/ on the local network: a page with live video, behind
 * a password the owner chose (HTTP Digest, so the password itself isn't
 * sent). The page is off until there is a password AND the server has said
 * the plan includes the camera (main.cpp, cameraAccessTick).
 *
 * The sensor only runs while someone is watching, or for a moment to take a
 * still that was asked for from the dashboard (cameraTakeStill). One viewer
 * at a time, and a stream ends after STREAM_MAX_MS so a forgotten tab doesn't
 * run it all day. The live video is never recorded or uploaded. The page is
 * plain HTTP: the video can be read by others on the same network, so don't
 * forward the port.
 */
#include "camera.h"

#include <WebServer.h>
#include <WiFi.h>
#include <errno.h>
#include <esp_camera.h>

#ifndef STREAM_MAX_MS
#define STREAM_MAX_MS (10UL * 60UL * 1000UL)
#endif
// At most ~10 frames a second, to leave Wi-Fi time for readings.
static const unsigned long FRAME_GAP_MS = 100UL;
// Camera clock. Measured on a FORIOT board, 640x480 over Wi-Fi (2026-12-30):
// 15 MHz gave a steady 10 frames a second; 10 and 20 MHz gave 0.4 to 2.8.
// Never exactly 16 MHz: the driver then writes straight to PSRAM, and no
// picture ever arrives with this core.
#ifndef CAMERA_XCLK_HZ
#define CAMERA_XCLK_HZ 15000000
#endif
static const char CAMERA_USER[] = "camera";

static WebServer server(CAMERA_PORT);
static Print* logTo = &Serial;
static SemaphoreHandle_t passwordLock = nullptr;
static char password[CAMERA_PASSWORD_MAX + 1] = "";
static volatile bool havePassword = false;
static volatile bool enabled = false;
static volatile uint32_t passwordChanges = 0;

// One still at a time, handed from the camera task to cameraTakeStill().
static SemaphoreHandle_t stillLock = nullptr;
static SemaphoreHandle_t stillDone = nullptr;
static bool stillWanted = false;
static uint8_t* stillData = nullptr;
static size_t stillLength = 0;
// Pictures thrown away first, while the sensor finds its brightness.
static const uint8_t STILL_WARMUP_FRAMES = 15;

static const char PAGE[] PROGMEM =
    "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\">"
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
    "<title>ProbeHarbor camera</title>"
    "<style>body{margin:0;padding:1rem;font:16px system-ui;background:#111;color:#eee}"
    "img{display:block;width:100%;max-width:960px;height:auto;background:#222}</style>"
    "<h1>ProbeHarbor camera</h1>"
    "<img src=\"/stream\" alt=\"Live view from this camera\" "
    "onerror=\"document.getElementById('s').textContent='No video. The camera may be starting or not responding.'\">"
    "<p id=\"s\" role=\"status\">Live. This video isn't recorded.</p>"
    "<p>One viewer at a time. Video stops after 10 minutes.</p>"
    "<button onclick=\"location.reload()\">Restart video</button></html>";

/** Pin map: Espressif's CAMERA_MODEL_ESP32S3_EYE (see platformio.ini). */
static bool sensorStart(framesize_t size) {
  if (!psramFound()) {
    logTo->println("TT camera problem: no PSRAM found, so there's no room for pictures");
    return false;
  }
  camera_config_t c = {};
  c.pin_pwdn = -1;
  c.pin_reset = -1;
  c.pin_xclk = 15;
  c.pin_sccb_sda = 4;
  c.pin_sccb_scl = 5;
  c.pin_d0 = 11;
  c.pin_d1 = 9;
  c.pin_d2 = 8;
  c.pin_d3 = 10;
  c.pin_d4 = 12;
  c.pin_d5 = 18;
  c.pin_d6 = 17;
  c.pin_d7 = 16;
  c.pin_vsync = 6;
  c.pin_href = 7;
  c.pin_pclk = 13;
  c.xclk_freq_hz = CAMERA_XCLK_HZ;
  c.ledc_timer = LEDC_TIMER_0;
  c.ledc_channel = LEDC_CHANNEL_0;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = size;
  c.jpeg_quality = 12;
  c.fb_count = 2;
  c.fb_location = CAMERA_FB_IN_PSRAM;
  c.grab_mode = CAMERA_GRAB_LATEST;
  esp_err_t err = esp_camera_init(&c);
  if (err != ESP_OK) {
    logTo->printf("TT camera problem: the camera didn't start (0x%x). Check its ribbon cable\n", (unsigned)err);
    return false;
  }
  return true;
}

static bool pageOn() { return enabled && havePassword && WiFi.status() == WL_CONNECTED; }

/** Checks the password; answers 401 (and slows down guessing) when it's wrong. */
static bool signedIn() {
  char expected[sizeof(password)];
  xSemaphoreTake(passwordLock, portMAX_DELAY);
  strlcpy(expected, password, sizeof(expected));
  xSemaphoreGive(passwordLock);
  if (expected[0] != '\0' && server.authenticate(CAMERA_USER, expected)) return true;
  if (server.hasHeader("Authorization")) delay(1000);
  server.requestAuthentication(DIGEST_AUTH, "ProbeHarbor camera", "Sign in to see this camera.");
  return false;
}

static bool stillPending() {
  xSemaphoreTake(stillLock, portMAX_DELAY);
  const bool wanted = stillWanted;
  xSemaphoreGive(stillLock);
  return wanted;
}

/** Answer the waiting request: a copy of `fb`, or nothing (the camera failed). */
static void answerStill(const camera_fb_t* fb) {
  uint8_t* copy = fb != nullptr ? (uint8_t*)ps_malloc(fb->len) : nullptr;
  if (copy != nullptr) memcpy(copy, fb->buf, fb->len);
  xSemaphoreTake(stillLock, portMAX_DELAY);
  if (stillWanted) {
    stillWanted = false;
    stillData = copy;
    stillLength = copy != nullptr ? fb->len : 0;
    copy = nullptr;
    xSemaphoreGive(stillDone);
  }
  xSemaphoreGive(stillLock);
  free(copy);  // given up waiting in the meantime
}

/** Nobody is watching: start the camera just for this. */
static void takeStill() {
  camera_fb_t* fb = nullptr;
  const bool started = sensorStart(FRAMESIZE_XGA);
  if (started) {
    for (uint8_t i = 0; i <= STILL_WARMUP_FRAMES; i++) {
      if (fb != nullptr) esp_camera_fb_return(fb);
      fb = esp_camera_fb_get();
      if (fb == nullptr) break;
    }
  }
  answerStill(fb);
  if (fb != nullptr) esp_camera_fb_return(fb);
  if (started) esp_camera_deinit();
}

static void handlePage() {
  if (!signedIn()) return;
  server.sendHeader("Cache-Control", "no-store");
  server.sendHeader("X-Frame-Options", "DENY");
  server.send_P(200, "text/html; charset=utf-8", PAGE);
}

static void handleStream() {
  if (!signedIn()) return;
  if (!sensorStart(FRAMESIZE_VGA)) {
    server.send(503, "text/plain", "The camera didn't start.");
    return;
  }
  WiFiClient client = server.client();
  client.print(
      "HTTP/1.1 200 OK\r\n"
      "Content-Type: multipart/x-mixed-replace; boundary=frame\r\n"
      "Cache-Control: no-store\r\n"
      "Connection: close\r\n\r\n");
  logTo->println("TT camera: someone is watching");
  const unsigned long started = millis();
  const uint32_t passwordAtStart = passwordChanges;
  uint32_t frames = 0;
  // Ends at once if the plan or password changes, not only when the viewer leaves.
  while (client.connected() && pageOn() && passwordChanges == passwordAtStart &&
         millis() - started < STREAM_MAX_MS) {
    const unsigned long frameAt = millis();
    camera_fb_t* fb = esp_camera_fb_get();
    if (fb == nullptr) {
      logTo->println("TT camera problem: no picture from the camera");
      break;
    }
    if (stillPending()) answerStill(fb);
    char head[80];
    int n = snprintf(head, sizeof(head), "--frame\r\nContent-Type: image/jpeg\r\nContent-Length: %u\r\n\r\n",
                     (unsigned)fb->len);
    bool sent = client.write((const uint8_t*)head, n) == (size_t)n && client.write(fb->buf, fb->len) == fb->len &&
                client.write((const uint8_t*)"\r\n", 2) == 2;
    esp_camera_fb_return(fb);
    if (!sent) break;
    frames++;
    const unsigned long took = millis() - frameAt;
    delay(took < FRAME_GAP_MS ? FRAME_GAP_MS - took : 1);
  }
  client.stop();
  esp_camera_deinit();
  logTo->printf("TT camera: viewer gone, %u frames in %lu s\n", (unsigned)frames, (millis() - started) / 1000UL);
}

static void cameraTask(void*) {
  bool up = false;
  for (;;) {
    const bool want = pageOn();
    if (want && !up) {
      server.begin();
      up = true;
      logTo->printf("TT camera: http://%s:%u/ (user name \"%s\")\n", WiFi.localIP().toString().c_str(),
                    (unsigned)CAMERA_PORT, CAMERA_USER);
    } else if (!want && up) {
      server.stop();
      up = false;
      logTo->println("TT camera: page off");
    }
    if (stillPending()) takeStill();
    if (up) {
      // WiFiClient::connected() (core 2.0.17) trusts errno even when nothing
      // set it. Left at ECONNRESET by a viewer who closed the page, it dropped
      // the next visitor: every second quick reload failed (2026-12-30).
      errno = 0;
      server.handleClient();
    }
    delay(up ? 5 : 250);
  }
}

void cameraBegin(Print& log) {
  logTo = &log;
  passwordLock = xSemaphoreCreateMutex();
  stillLock = xSemaphoreCreateMutex();
  stillDone = xSemaphoreCreateBinary();
  server.on("/", HTTP_GET, handlePage);
  server.on("/stream", HTTP_GET, handleStream);
  // Core 0: loop() (readings, uploads, updates) runs on core 1.
  if (xTaskCreatePinnedToCore(cameraTask, "camera", 8192, nullptr, 1, nullptr, 0) != pdPASS) {
    logTo->println("TT camera problem: could not start the camera task");
  }
}

bool cameraSetPassword(const String& next) {
  if (!next.isEmpty() && (next.length() < CAMERA_PASSWORD_MIN || next.length() > CAMERA_PASSWORD_MAX)) return false;
  xSemaphoreTake(passwordLock, portMAX_DELAY);
  strlcpy(password, next.c_str(), sizeof(password));
  havePassword = !next.isEmpty();
  passwordChanges = passwordChanges + 1;
  xSemaphoreGive(passwordLock);
  return true;
}

void cameraSetEnabled(bool next) { enabled = next; }

bool cameraHasPassword() { return havePassword; }

bool cameraTakeStill(uint8_t** data, size_t* length, unsigned long timeoutMs) {
  xSemaphoreTake(stillDone, 0);
  xSemaphoreTake(stillLock, portMAX_DELAY);
  stillWanted = true;
  xSemaphoreGive(stillLock);
  xSemaphoreTake(stillDone, pdMS_TO_TICKS(timeoutMs));
  xSemaphoreTake(stillLock, portMAX_DELAY);
  stillWanted = false;  // timed out: a late answer is thrown away
  *data = stillData;
  *length = stillLength;
  stillData = nullptr;
  stillLength = 0;
  xSemaphoreGive(stillLock);
  return *data != nullptr;
}

#ifdef PROBE_TEST_HOOKS
#include <mbedtls/base64.h>

static void printPicture(const uint8_t* data, size_t length) {
  for (size_t at = 0; at < length; at += 57) {
    unsigned char line[80];
    size_t n = 0;
    mbedtls_base64_encode(line, sizeof(line), &n, data + at, length - at < 57 ? length - at : 57);
    logTo->printf("TJ %s\n", (const char*)line);
    delay(2);
  }
  logTo->println("TT test: picture end");
}

void cameraStillTest() {
  for (int i = 1; i <= 5; i++) {
    uint8_t* data = nullptr;
    size_t length = 0;
    const unsigned long started = millis();
    const bool ok = cameraTakeStill(&data, &length, 15000);
    logTo->printf("TT test: still %d %s, %u bytes, %lu ms, free heap %u, free PSRAM %u\n", i, ok ? "taken" : "FAILED",
                  (unsigned)length, millis() - started, (unsigned)ESP.getFreeHeap(), (unsigned)ESP.getFreePsram());
    if (ok && i == 5) printPicture(data, length);
    free(data);
    delay(500);
  }
}

void cameraSelfTest() {
  logTo->printf("TT test: PSRAM %u bytes, free heap %u\n", (unsigned)ESP.getPsramSize(), (unsigned)ESP.getFreeHeap());
  if (!sensorStart(FRAMESIZE_VGA)) return;
  sensor_t* s = esp_camera_sensor_get();
  logTo->printf("TT test: sensor id 0x%x, free heap %u\n", (unsigned)s->id.PID, (unsigned)ESP.getFreeHeap());
  // Do the sync lines move? Counts level changes over half a second.
  const int lines[] = {6, 7, 13};
  const char* names[] = {"VSYNC", "HREF", "PCLK"};
  for (int i = 0; i < 3; i++) {
    unsigned changes = 0;
    int last = digitalRead(lines[i]);
    const unsigned long from = millis();
    while (millis() - from < 500) {
      const int level = digitalRead(lines[i]);
      if (level != last) changes++;
      last = level;
    }
    logTo->printf("TT test: %s (GPIO %d) changed %u times in 0.5 s\n", names[i], lines[i], changes);
  }
  const unsigned FRAMES = 60;
  unsigned got = 0, bad = 0;
  uint32_t bytes = 0;
  camera_fb_t* fb = nullptr;
  const unsigned long started = millis();
  for (unsigned i = 0; i < FRAMES; i++) {
    if (fb != nullptr) esp_camera_fb_return(fb);
    fb = esp_camera_fb_get();
    if (fb == nullptr) {
      bad++;
      logTo->printf("TT test: picture %u didn't arrive (%lu ms)\n", i + 1, millis() - started);
      if (bad >= 3) break;
      continue;
    }
    got++;
    bytes += fb->len;
    if (fb->len < 4 || fb->buf[0] != 0xff || fb->buf[1] != 0xd8) bad++;
  }
  const unsigned long took = millis() - started;
  logTo->printf("TT test: %u of %u pictures, %u bad, %lu ms, average %u bytes\n", got, FRAMES, bad, took,
                (unsigned)(got ? bytes / got : 0));
  if (fb != nullptr) {
    logTo->printf("TT test: picture %ux%u %u bytes\n", (unsigned)fb->width, (unsigned)fb->height, (unsigned)fb->len);
    printPicture(fb->buf, fb->len);
    esp_camera_fb_return(fb);
  }
  esp_camera_deinit();
  logTo->printf("TT test: camera stopped, free heap %u\n", (unsigned)ESP.getFreeHeap());
}
#endif
#endif
