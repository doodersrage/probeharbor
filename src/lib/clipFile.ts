/**
 * Reads the clips camera boards record: AVI files with Motion JPEG and no
 * sound, laid out exactly as the firmware's clip.h writes them. Used by the
 * server to check an upload and by the page to play it, so anything else,
 * including other AVI files, gives null.
 */
import { CAMERA_CLIP_MAX_FRAMES, CAMERA_CLIP_MAX_MS } from "./cameraLimits";
import { jpegSize } from "./jpegSize";

const HEADER = 224;

export type Clip = {
  width: number;
  height: number;
  durationMs: number;
  /** One complete JPEG each. */
  frames: Uint8Array[];
};

export function readClip(bytes: Uint8Array): Clip | null {
  if (bytes.length < HEADER + 8) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u32 = (at: number) => view.getUint32(at, true);
  const is = (at: number, tag: string) =>
    at + 4 <= bytes.length && [...tag].every((c, i) => bytes[at + i] === c.charCodeAt(0));
  if (!is(0, "RIFF") || u32(4) !== bytes.length - 8 || !is(8, "AVI ")) return null;
  if (!is(12, "LIST") || u32(16) !== 192 || !is(20, "hdrl") || !is(24, "avih")) return null;
  if (!is(108, "vids") || !is(112, "MJPG") || !is(212, "LIST") || !is(220, "movi")) return null;

  const gapUs = u32(32);
  const count = u32(48);
  const width = u32(64);
  const height = u32(68);
  const durationMs = Math.round((gapUs * count) / 1000);
  if (count < 2 || count > CAMERA_CLIP_MAX_FRAMES) return null;
  if (durationMs < 1 || durationMs > CAMERA_CLIP_MAX_MS) return null;

  const end = 220 + u32(216);
  if (end + 8 + 16 * count !== bytes.length || !is(end, "idx1")) return null;
  const frames: Uint8Array[] = [];
  let at = HEADER;
  while (at < end) {
    if (at + 8 > end || !is(at, "00dc")) return null;
    const length = u32(at + 4);
    if (at + 8 + length > end) return null;
    const frame = bytes.subarray(at + 8, at + 8 + length);
    const size = jpegSize(frame);
    if (size?.width !== width || size.height !== height) return null;
    frames.push(frame);
    at += 8 + length + (length & 1);
  }
  return at === end && frames.length === count ? { width, height, durationMs, frames } : null;
}
