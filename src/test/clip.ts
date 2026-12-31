import { testJpeg } from "./jpeg";

/** A clip laid out as the firmware's clip.h writes it (checked against it in clipFile.test.ts). */
export function testClip({
  frames = 3,
  width = 640,
  height = 480,
  gapUs = 200_000,
  dataBytes = 100,
} = {}): Uint8Array {
  const jpeg = testJpeg(width, height, dataBytes);
  const padded = jpeg.length + (jpeg.length & 1);
  const out = new Uint8Array(224 + frames * (8 + padded) + 8 + frames * 16);
  const view = new DataView(out.buffer);
  let at = 0;
  const put = (...values: Array<string | number>) => {
    for (const value of values) {
      if (typeof value === "string") out.set(new TextEncoder().encode(value), at);
      else view.setUint32(at, value, true);
      at += 4;
    }
  };
  const movi = 4 + frames * (8 + padded);
  put("RIFF", out.length - 8, "AVI ", "LIST", 192, "hdrl");
  put("avih", 56, gapUs, 0, 0, 0x10, frames, 0, 1, jpeg.length, width, height, 0, 0, 0, 0);
  put("LIST", 116, "strl", "strh", 56, "vids", "MJPG", 0, 0, 0, gapUs, 1_000_000, 0);
  put(frames, jpeg.length, 0xffffffff, 0, 0, width + height * 65536);
  put("strf", 40, 40, width, height, 1 + 24 * 65536, "MJPG", width * height * 3, 0, 0, 0, 0);
  put("LIST", movi, "movi");
  for (let i = 0; i < frames; i++) {
    put("00dc", jpeg.length);
    out.set(jpeg, at);
    at += padded;
  }
  put("idx1", 16 * frames);
  for (let i = 0; i < frames; i++) put("00dc", 0x10, 4 + i * (8 + padded), jpeg.length);
  return out;
}
