/**
 * Live camera page for camera boards (PROBE_CAMERA builds only).
 * Everything here runs in its own task, so a viewer can't hold up readings.
 *
 * Also takes a still or a short clip when the server asks for one, and watches for movement
 * when the household turned that on (main.cpp, cameraAccessTick).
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
 * Watch for movement (motion.h). Keeps the camera running, also while someone
 * watches the live page.
 */
void cameraSetWatch(bool on);
/** Stop using the camera for a while, e.g. during an update. */
void cameraPause(bool paused);
/** Watching, and the camera is delivering pictures: "no movement" means something. */
bool cameraWatching();
/** Whether something moved in the last `withinMs`. */
bool cameraMoved(unsigned long withinMs);
/** Keep the next picture that shows movement for cameraTakeMotionPicture(). */
void cameraKeepMotionPicture();
/** The kept picture, if there is one yet: a copy for the caller to free(), and when it was taken. */
bool cameraTakeMotionPicture(uint8_t** data, size_t* length, time_t* takenAt);
/**
 * Take one picture, waiting up to `timeoutMs`. On success `*data` is a copy
 * in PSRAM for the caller to free(). While someone is watching it's a frame
 * of their video (640x480); otherwise the camera starts for it (1024x768).
 */
bool cameraTakeStill(uint8_t** data, size_t* length, unsigned long timeoutMs);
/**
 * Record about 5 s (640x480, 5 frames a second) as an AVI file (clip.h),
 * waiting up to `timeoutMs`: call it from a task of its own. On success
 * `*data` is in PSRAM for the caller to free(). Works while someone is watching.
 */
bool cameraRecordClip(uint8_t** data, size_t* length, time_t* takenAt, unsigned long timeoutMs);
#ifdef PROBE_TEST_HOOKS
/** Take pictures without Wi-Fi, print sizes and speed, and send the last one as base64. */
void cameraSelfTest();
/** Watch for movement for 40 s and print every score. */
void cameraWatchTest();
/** Highest movement scores since the last call, and how much stack the camera task never used. */
void cameraWatchStats();
/** Take five stills the way a dashboard request does, without uploading; print the last. */
void cameraStillTest();
/** Record three clips the way a dashboard request does, without uploading; `print` sends the last as base64. */
void cameraClipTest(bool print);
#endif
#endif
