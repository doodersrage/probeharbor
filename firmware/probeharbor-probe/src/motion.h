/**
 * Movement between camera pictures: each picture is reduced to a 16x12 grid
 * of brightness, compared with a slowly updated background. Plain C++ with no
 * Arduino code, so it also runs on a PC (src/lib/firmwareMotion.test.ts).
 *
 * This is a change in the picture, not a motion sensor: a lamp lighting part
 * of the room, a moving shadow or a screen counts too. It can't see in the dark.
 */
#pragma once
#include <stdint.h>
#include <string.h>

class MotionDetector {
 public:
  static const int COLS = 16, ROWS = 12, CELLS = COLS * ROWS;
  // A cell changed when its brightness (0-255) moved this much more than the
  // whole picture did. A still room with a flickering lamp in view reached 22
  // (FORIOT board, OV3660, 2026-12-30).
  static const int CELL_CHANGE = 24;
  static const int MIN_CELLS = 3;
  // More than this at once is the light or the exposure, not something moving.
  static const int MAX_CELLS = CELLS * 7 / 10;

  int changed = 0;   // cells changed in the last picture
  int largest = 0;   // largest change of one cell, and which, for tuning
  int largestCell = 0;

  void reset() {
    have = false;
    streak = 0;
  }

  /** `cells`: average brightness per cell. True when two pictures in a row show movement. */
  bool update(const uint8_t* cells) {
    changed = largest = 0;
    if (!have) {
      for (int i = 0; i < CELLS; i++) background[i] = cells[i] * 16;
      have = true;
      streak = 0;
      return false;
    }
    // The median change is the whole picture getting lighter or darker.
    uint16_t counts[511];
    memset(counts, 0, sizeof(counts));
    for (int i = 0; i < CELLS; i++) counts[difference(cells, i) + 255]++;
    int shift = -255;
    for (int seen = counts[0]; seen <= CELLS / 2; seen += counts[shift + 255]) shift++;
    for (int i = 0; i < CELLS; i++) {
      int d = difference(cells, i) - shift;
      if (d < 0) d = -d;
      if (d > largest) {
        largest = d;
        largestCell = i;
      }
      if (d > CELL_CHANGE) changed++;
    }
    const bool everything = changed > MAX_CELLS;
    for (int i = 0; i < CELLS; i++) {
      const int target = cells[i] * 16;
      background[i] = everything ? target : background[i] + (target - background[i]) / 4;
    }
    streak = !everything && changed >= MIN_CELLS ? streak + 1 : 0;
    return streak >= 2;
  }

 private:
  int difference(const uint8_t* cells, int i) const { return cells[i] - (background[i] + 8) / 16; }
  int16_t background[CELLS];
  bool have = false;
  int streak = 0;
};
