/**
 * Live camera page for camera boards (PROBE_CAMERA builds only).
 * Everything here runs in its own task, so a viewer can't hold up readings.
 *
 * Also takes a still when the server asks for one (main.cpp, cameraAccessTick).
 */
#pragma once
#ifdef PROBE_CAMERA
#include <Arduino.h>

static const uint16_t CAMERA_PORT = 8080;
static const size_t CAMERA_PASSWORD_MIN = 8;
static const size_t CAMERA_PASSWORD_MAX = 63;

/** Start the camera task; `log` gets its "TT camera" lines. The page stays off until cameraSetEnabled(true). */
void cameraBegin(Print& log);
/** The page's password; "" turns the page off. Too short or too long: refused (false). */
bool cameraSetPassword(const String& password);
/** Whether the server says this device's plan includes the camera. */
void cameraSetEnabled(bool enabled);
bool cameraHasPassword();
/**
 * Take one picture, waiting up to `timeoutMs`. On success `*data` is a copy
 * in PSRAM for the caller to free(). While someone is watching it's a frame
 * of their video (640x480); otherwise the camera starts for it (1024x768).
 */
bool cameraTakeStill(uint8_t** data, size_t* length, unsigned long timeoutMs);
#ifdef PROBE_TEST_HOOKS
/** Take pictures without Wi-Fi, print sizes and speed, and send the last one as base64. */
void cameraSelfTest();
/** Take five stills the way a dashboard request does, without uploading; print the last. */
void cameraStillTest();
#endif
#endif
