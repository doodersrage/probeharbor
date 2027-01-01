import { describe, expect, it } from "vitest";
import { findWarmBoardSensors } from "./sensorPlacement";
import type { LatestSensorRow } from "./sensorReadings";

const now = Date.parse("2026-10-12T12:00:00Z");
const row = (
  device: string,
  kind: string,
  value: number,
  minutesAgo = 1,
  space: string | null = "House",
): LatestSensorRow =>
  ({
    sensor: {
      id: `${device}-${kind}`,
      device_id: device,
      key: kind,
      label: `${device} ${kind}`,
      kind,
    },
    deviceName: device,
    deviceSpace: space,
    value_num: value,
    value_bool: null,
    value_text: null,
    recorded_at: new Date(now - minutesAgo * 60_000).toISOString(),
  }) as unknown as LatestSensorRow;

describe("findWarmBoardSensors", () => {
  it("flags a DHT22 reading far above the house (the sensor-next-to-the-ESP32 case)", () => {
    const hints = findWarmBoardSensors(
      [
        row("ds18b20", "temperature", 65.6),
        row("dht22", "temperature", 83.3),
        row("dht22", "humidity", 48.8),
      ],
      now,
    );
    expect(hints).toEqual([
      { deviceName: "dht22", label: "dht22 temperature", space: "House", gapF: 18 },
    ]);
  });

  it("ignores a warm DS18B20 (no humidity on that board), small gaps, and stale readings", () => {
    expect(
      findWarmBoardSensors([row("a", "temperature", 60), row("b", "temperature", 85)], now),
    ).toEqual([]);
    expect(
      findWarmBoardSensors(
        [row("a", "temperature", 70), row("b", "temperature", 75), row("b", "humidity", 40)],
        now,
      ),
    ).toEqual([]);
    expect(
      findWarmBoardSensors(
        [
          row("a", "temperature", 60),
          row("b", "temperature", 85, 300),
          row("b", "humidity", 40, 300),
        ],
        now,
      ),
    ).toEqual([]);
  });

  it("never compares a heated house with an unheated garage", () => {
    expect(
      findWarmBoardSensors(
        [
          row("hallway", "temperature", 68, 1, "House"),
          row("hallway", "humidity", 40, 1, "House"),
          row("garage", "temperature", 43, 1, "Garage"),
          row("shed", "temperature", 41, 1, "Shed"),
        ],
        now,
      ),
    ).toEqual([]);
  });

  it("matches spaces whatever their case or spacing, and skips devices with none", () => {
    const pair = (a: string | null, b: string | null) =>
      findWarmBoardSensors(
        [
          row("a", "temperature", 50, 1, a),
          row("b", "temperature", 80, 1, b),
          row("b", "humidity", 40, 1, b),
        ],
        now,
      );
    expect(pair("garage ", "Garage")).toMatchObject([{ space: "Garage", gapF: 30 }]);
    expect(pair(null, null)).toEqual([]);
    expect(pair("", " ")).toEqual([]);
    expect(pair("Garage", null)).toEqual([]);
  });

  it("needs another probe to compare with", () => {
    expect(
      findWarmBoardSensors([row("b", "temperature", 85), row("b", "humidity", 40)], now),
    ).toEqual([]);
  });
});
