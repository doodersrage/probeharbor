/**
 * A short clip as a standard AVI file (Motion JPEG, no sound), built in one
 * buffer from the camera's own JPEGs. Plain C++ with no Arduino code, so it
 * also runs on a PC (src/lib/clipFile.test.ts), where the server's reader
 * (src/lib/clipFile.ts) checks it. Little-endian machines only, like the ESP32.
 */
#pragma once
#include <stddef.h>
#include <stdint.h>
#include <string.h>

class ClipWriter {
 public:
  static const int MAX_FRAMES = 25;
  static const size_t HEADER = 224;

  void begin(uint8_t* buffer, size_t capacity) {
    out = buffer;
    room = capacity;
    at = HEADER;
    frames = 0;
  }

  /** Add one JPEG taken at `ms`. False when it doesn't fit: finish() what's there. */
  bool add(const uint8_t* jpeg, size_t length, uint16_t w, uint16_t h, unsigned long ms) {
    if (frames == MAX_FRAMES || (frames > 0 && (w != width || h != height))) return false;
    // Each frame needs its own header, an even length, and an index entry at the end.
    const size_t padded = length + (length & 1);
    if (at + 8 + padded + 8 + 16 * (size_t)(frames + 1) > room) return false;
    if (frames == 0) {
      width = w;
      height = h;
      firstMs = ms;
      largest = 0;
    }
    offsets[frames] = at - (HEADER - 4);
    lengths[frames] = length;
    tag("00dc");
    u32(length);
    memcpy(out + at, jpeg, length);
    at += length;
    if (length & 1) out[at++] = 0;
    if (length > largest) largest = length;
    lastMs = ms;
    frames++;
    return true;
  }

  /** Write the headers and index. Returns the file's size; 0 with fewer than two frames. */
  size_t finish() {
    if (frames < 2) return 0;
    const size_t moviEnd = at;
    tag("idx1");
    u32(16 * frames);
    for (int i = 0; i < frames; i++) {
      tag("00dc");
      u32(0x10);  // a whole picture
      u32(offsets[i]);
      u32(lengths[i]);
    }
    const size_t total = at;
    const uint32_t gapUs = (uint32_t)((lastMs - firstMs) * 1000UL / (frames - 1));
    at = 0;
    tag("RIFF"), u32(total - 8), tag("AVI ");
    tag("LIST"), u32(192), tag("hdrl");
    tag("avih"), u32(56), u32(gapUs), u32(0), u32(0), u32(0x10), u32(frames), u32(0), u32(1), u32(largest);
    u32(width), u32(height), u32(0), u32(0), u32(0), u32(0);
    tag("LIST"), u32(116), tag("strl");
    tag("strh"), u32(56), tag("vids"), tag("MJPG"), u32(0), u32(0), u32(0), u32(gapUs), u32(1000000), u32(0);
    u32(frames), u32(largest), u32(0xffffffff), u32(0), u32(0), u32(width | (uint32_t)height << 16);
    tag("strf"), u32(40), u32(40), u32(width), u32(height), u32(1 | 24UL << 16), tag("MJPG");
    u32((uint32_t)width * height * 3), u32(0), u32(0), u32(0), u32(0);
    tag("LIST"), u32(moviEnd - HEADER + 4), tag("movi");
    at = total;
    return total;
  }

  int count() const { return frames; }

 private:
  void tag(const char* name) {
    memcpy(out + at, name, 4);
    at += 4;
  }
  void u32(uint32_t value) {
    memcpy(out + at, &value, 4);
    at += 4;
  }
  uint8_t* out = nullptr;
  size_t room = 0, at = 0, largest = 0;
  uint16_t width = 0, height = 0;
  unsigned long firstMs = 0, lastMs = 0;
  uint32_t offsets[MAX_FRAMES], lengths[MAX_FRAMES];
  int frames = 0;
};
