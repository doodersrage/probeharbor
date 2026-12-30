import { describe, expect, it } from "vitest";
import { testJpeg } from "../test/jpeg";
import { jpegSize } from "./jpegSize";

describe("jpegSize", () => {
  it("reads the size of a complete JPEG, also with padding after the end", () => {
    expect(jpegSize(testJpeg(1024, 768))).toEqual({ width: 1024, height: 768 });
    expect(jpegSize(new Uint8Array([...testJpeg(640, 480), 0, 0, 0]))).toEqual({
      width: 640,
      height: 480,
    });
  });

  it("refuses anything else: cut off, another type, no size, empty", () => {
    const whole = testJpeg(640, 480);
    expect(jpegSize(whole.slice(0, -2))).toBeNull();
    expect(jpegSize(new TextEncoder().encode("<svg onload=alert(1)>".padEnd(200)))).toBeNull();
    expect(jpegSize(testJpeg(0, 480))).toBeNull();
    expect(jpegSize(new Uint8Array())).toBeNull();
    const noFrame = whole.slice();
    noFrame[21] = 0xda;
    expect(jpegSize(noFrame)).toBeNull();
  });
});
