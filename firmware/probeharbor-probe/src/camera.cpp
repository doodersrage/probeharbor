#ifdef PROBE_CAMERA
/**
 * http://<probe>:8080/ on the local network: a page with live video, behind
 * a password the owner chose (HTTP Digest, so the password itself isn't
 * sent). The page is off until there is a password AND the server has said
 * the plan includes the camera (main.cpp, cameraAccessTick).
 *
 * The sensor only runs while someone is watching. One viewer at a time, and a
 * stream ends after STREAM_MAX_MS so a forgotten tab doesn't run it all day.
 * Nothing is recorded or uploaded. Traffic is plain HTTP: the video can be
 * read by others on the same network, so don't forward the port.
 */
#include "camera.h"

#include <WebServer.h>
#include <WiFi.h>
#include <esp_camera.h>

static const unsigned long STREAM_MAX_MS = 10UL * 60UL * 1000UL;
// At most ~10 frames a second, to leave Wi-Fi time for readings.
static const unsigned long FRAME_GAP_MS = 100UL;
static const char CAMERA_USER[] = "camera";

static WebServer server(CAMERA_PORT);
static Print* logTo = &Serial;
static SemaphoreHandle_t passwordLock = nullptr;
static char password[CAMERA_PASSWORD_MAX + 1] = "";
static volatile bool havePassword = false;
static volatile bool enabled = false;
static volatile uint32_t passwordChanges = 0;

static const char PAGE[] PROGMEM =
    "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\">"
    "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
    "<title>ProbeHarbor camera</title>"
    "<style>body{margin:0;padding:1rem;font:16px system-ui;background:#111;color:#eee}"
    "img{display:block;width:100%;max-width:960px;height:auto;background:#222}</style>"
    "<h1>ProbeHarbor camera</h1>"
    "<img src=\"/stream\" alt=\"Live view from this camera\" "
    "onerror=\"document.getElementById('s').textContent='No video. The camera may be starting or not responding.'\">"
    "<p id=\"s\" role=\"status\">Live. Nothing is recorded.</p>"
    "<p>One viewer at a time. Video stops after 10 minutes.</p>"
    "<button onclick=\"location.reload()\">Restart video</button></html>";

/** Pin map: Espressif's CAMERA_MODEL_ESP32S3_EYE (see platformio.ini). */
static bool sensorStart() {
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
  // 16 MHz: ChickenCam measured a 20 MHz camera clock disturbing Wi-Fi on this board.
  c.xclk_freq_hz = 16000000;
  c.ledc_timer = LEDC_TIMER_0;
  c.ledc_channel = LEDC_CHANNEL_0;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_VGA;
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

static void handlePage() {
  if (!signedIn()) return;
  server.sendHeader("Cache-Control", "no-store");
  server.sendHeader("X-Frame-Options", "DENY");
  server.send_P(200, "text/html; charset=utf-8", PAGE);
}

static void handleStream() {
  if (!signedIn()) return;
  if (!sensorStart()) {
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
    if (up) server.handleClient();
    delay(up ? 5 : 250);
  }
}

void cameraBegin(Print& log) {
  logTo = &log;
  passwordLock = xSemaphoreCreateMutex();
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
#endif
