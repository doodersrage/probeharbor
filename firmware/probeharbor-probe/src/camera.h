/**
 * Live camera page for camera boards (PROBE_CAMERA builds only).
 * Everything here runs in its own task, so a viewer can't hold up readings.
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
#ifdef PROBE_TEST_HOOKS
/** Take pictures without Wi-Fi, print sizes and speed, and send the last one as base64. */
void cameraSelfTest();
#endif
#endif
