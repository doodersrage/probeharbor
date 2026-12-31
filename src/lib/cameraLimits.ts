/** Limits on camera pictures. The copy (device page, privacy, pricing) states these numbers. */
export const CAMERA_DAILY_STILLS = 50;
export const CAMERA_STILL_DAYS = 30;
/** Most of the day's pictures movement may use, so the button always has some left. */
export const CAMERA_DAILY_MOTION_STILLS = 30;
/** At most one movement picture in this time. The firmware waits as long (MOTION_PICTURE_GAP_MS). */
export const CAMERA_MOTION_GAP_MIN = 5;
/** A request the camera hasn't answered by then is dropped. */
export const CAMERA_REQUEST_TTL_MIN = 10;
/** 1024x768 from the board is about 20 to 100 KB. */
export const CAMERA_STILL_MAX_BYTES = 400 * 1024;
export const CAMERA_STILL_MAX_SIDE = 2048;
/** Clips have their own daily count, apart from the pictures. */
export const CAMERA_DAILY_CLIPS = 10;
/** 5 s at 640x480 is about 320 KB; the firmware stops at 600 KB (CLIP_MAX_BYTES). */
export const CAMERA_CLIP_MAX_BYTES = 640 * 1024;
export const CAMERA_CLIP_MAX_FRAMES = 25;
export const CAMERA_CLIP_MAX_MS = 10_000;
