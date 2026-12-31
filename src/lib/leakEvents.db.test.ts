import { describe, expect, it, vi } from "vitest";
import { insertTestUser, useTestDatabase } from "../test/db";

vi.mock("./runtimeEnv", () => ({
  getRuntimeEnv: () => undefined,
  hasRuntimeEnv: () => false,
}));

import { insertLeakEvents, listLeakEvents } from "./db/leaks";
import { transferDeviceToHousehold, upsertDeviceSensor } from "./devices";
import { type LeakSensor, loadOngoingLeaks, recordLeaksIfJustDried } from "./leakEvents";

const db = useTestDatabase();
const sql = async <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
  (await db.client().query(text, params)).rows as T[];
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

async function home(email: string, sensorKey = "leak1") {
  const userId = await insertTestUser(db.client(), email);
  const [m] = await sql<{ household_id: string }>(
    "select household_id from public.household_members where user_id = $1",
    [userId],
  );
  const householdId = m!.household_id;
  const [d] = await sql<{ id: string }>(
    "insert into public.devices (household_id, name, source) values ($1, 'Basement', 'push') returning id",
    [householdId],
  );
  const leak = (await upsertDeviceSensor(householdId, d!.id, sensorKey, "Leak", "flood")).sensor!;
  const sensor: LeakSensor = { id: leak.id, label: leak.label, deviceName: "Basement" };
  return { householdId, deviceId: d!.id, sensor };
}
type Home = Awaited<ReturnType<typeof home>>;

async function reading(h: Home, at: string, wet: boolean) {
  await sql(
    "insert into public.sensor_readings (sensor_id, household_id, recorded_at, value_bool) values ($1, $2, $3, $4)",
    [h.sensor.id, h.householdId, at, wet],
  );
}
const dried = (h: Home, firstAt: string, sawWet = false) =>
  recordLeaksIfJustDried(h.householdId, [{ ...h.sensor, firstAt, sawWet }]);
const saved = (h: Home) => listLeakEvents(h.householdId, ago(60 * 24 * 365), ago(-1), 100);
const ms = (iso: string) => Date.parse(iso);

describe("leak history", () => {
  it("saves one row when a wet sensor dries, however often dry is repeated", async () => {
    const h = await home("a@example.com");
    const [wetAt, dryAt, later] = [ago(20), ago(10), ago(5)];
    await reading(h, ago(30), false);
    await reading(h, wetAt, true);
    await reading(h, ago(15), true);
    await reading(h, dryAt, false);
    await dried(h, dryAt);
    await reading(h, later, false);
    await dried(h, later);
    await dried(h, dryAt); // a retry of the same upload

    const rows = await saved(h);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ sensor_id: h.sensor.id, label: "Leak" });
    expect(ms(rows[0]!.started_at)).toBe(ms(wetAt));
    expect(ms(rows[0]!.ended_at)).toBe(ms(dryAt));
  });

  it("saves nothing for a sensor that has only ever been dry", async () => {
    const h = await home("a@example.com");
    const at = ago(1);
    await reading(h, at, false);
    await dried(h, at);
    await expect(saved(h)).resolves.toEqual([]);
  });

  it("keeps the true start of a leak that lasted days", async () => {
    const h = await home("a@example.com");
    const [start, end] = [ago(60 * 24 * 3), ago(2)];
    await reading(h, ago(60 * 24 * 3 + 5), false);
    await reading(h, start, true);
    for (let hours = 70; hours > 0; hours -= 5) await reading(h, ago(hours * 60), true);
    await reading(h, end, false);
    await dried(h, end);

    const [row] = await saved(h);
    expect(ms(row!.started_at)).toBe(ms(start));
    expect(ms(row!.ended_at)).toBe(ms(end));
  });

  it("finds leaks inside the readings a probe sends after being offline", async () => {
    const h = await home("a@example.com");
    const first = ago(60 * 30);
    await reading(h, ago(60 * 31), false);
    // The upload starts and ends dry, with two wet periods in between.
    await reading(h, first, false);
    for (const [m, wet] of [
      [60 * 29, true],
      [60 * 28, false],
      [60, true],
      [30, false],
      [10, false],
    ] as const)
      await reading(h, ago(m), wet);
    await dried(h, first, true);
    await expect(saved(h)).resolves.toHaveLength(2);
  });

  it("two sensors with the same name wet at the same moment are both kept", async () => {
    const h = await home("a@example.com");
    const other = (await upsertDeviceSensor(h.householdId, h.deviceId, "leak2", "Leak", "flood"))
      .sensor!;
    const row = {
      household_id: h.householdId,
      label: "Leak",
      started_at: ago(20),
      ended_at: ago(10),
    };
    await insertLeakEvents([
      { ...row, sensor_id: h.sensor.id },
      { ...row, sensor_id: other.id },
    ]);
    await expect(saved(h)).resolves.toHaveLength(2);
  });

  it("lists leaks that overlap the period, not only those that began in it", async () => {
    const h = await home("a@example.com");
    await insertLeakEvents([
      {
        household_id: h.householdId,
        sensor_id: h.sensor.id,
        label: "Leak",
        started_at: ago(300),
        ended_at: ago(100),
      },
    ]);
    await expect(listLeakEvents(h.householdId, ago(200), ago(0), 10)).resolves.toHaveLength(1);
    await expect(listLeakEvents(h.householdId, ago(90), ago(0), 10)).resolves.toEqual([]);
  });

  it("a sensor that is wet now is reported with its start and its last reading", async () => {
    const h = await home("a@example.com");
    const [start, last] = [ago(60 * 40), ago(3)];
    await reading(h, ago(60 * 41), false);
    await reading(h, start, true);
    await reading(h, last, true);
    const [leak] = await loadOngoingLeaks(h.householdId, [h.sensor]);
    expect(ms(leak!.startedAt)).toBe(ms(start));
    expect(ms(leak!.lastReadingAt)).toBe(ms(last));

    await reading(h, ago(1), false);
    await expect(loadOngoingLeaks(h.householdId, [h.sensor])).resolves.toEqual([]);
  });

  it("a first reading that is wet counts from that reading", async () => {
    const h = await home("a@example.com");
    const at = ago(1);
    await reading(h, at, true);
    const [leak] = await loadOngoingLeaks(h.householdId, [h.sensor]);
    expect(ms(leak!.startedAt)).toBe(ms(at));
  });

  it("never reads or writes another household's leaks", async () => {
    const a = await home("a@example.com");
    const b = await home("b@example.com");
    await reading(b, ago(20), true);
    await reading(b, ago(10), false);
    await recordLeaksIfJustDried(a.householdId, [{ ...b.sensor, firstAt: ago(10), sawWet: true }]);
    await insertLeakEvents([
      {
        household_id: a.householdId,
        sensor_id: b.sensor.id,
        label: "Leak",
        started_at: ago(20),
        ended_at: ago(10),
      },
    ]);
    await expect(sql("select 1 from public.leak_events")).resolves.toEqual([]);

    await dried(b, ago(10), true);
    await expect(saved(b)).resolves.toHaveLength(1);
    await expect(saved(a)).resolves.toEqual([]);
    await expect(listLeakEvents(a.householdId, ago(999), ago(0), 10, b.sensor.id)).resolves.toEqual(
      [],
    );
    await reading(b, ago(1), true);
    await expect(loadOngoingLeaks(a.householdId, [b.sensor])).resolves.toEqual([]);
  });

  it("goes with a device moved to another household, and to a replacement sensor", async () => {
    const a = await home("a@example.com");
    const b = await home("b@example.com");
    const event = (sensorId: string, start: string) => ({
      household_id: a.householdId,
      sensor_id: sensorId,
      label: "Leak",
      started_at: start,
      ended_at: ago(5),
    });
    const next = (await upsertDeviceSensor(a.householdId, a.deviceId, "leak2", "New", "flood"))
      .sensor!;
    const both = ago(50);
    await insertLeakEvents([
      event(a.sensor.id, ago(90)),
      event(a.sensor.id, both),
      event(next.id, both),
    ]);
    await sql("select public.replace_device_sensor($1, $2, $3)", [
      a.householdId,
      a.sensor.id,
      next.id,
    ]);
    // The duplicate start stays as history without a sensor; nothing fails or is lost.
    expect((await saved(a)).map((r) => r.sensor_id).sort()).toEqual(
      [next.id, next.id, null].sort(),
    );

    await expect(
      transferDeviceToHousehold(a.deviceId, a.householdId, b.householdId),
    ).resolves.toEqual({ error: null });
    await expect(saved(b)).resolves.toHaveLength(2);
  });

  it("keeps the history of a deleted sensor and removes a deleted household's", async () => {
    const h = await home("a@example.com");
    await insertLeakEvents([
      {
        household_id: h.householdId,
        sensor_id: h.sensor.id,
        label: "Leak",
        started_at: ago(20),
        ended_at: ago(10),
      },
    ]);
    await sql("delete from public.device_sensors where id = $1", [h.sensor.id]);
    await expect(saved(h)).resolves.toMatchObject([{ sensor_id: null, label: "Leak" }]);
    await sql("delete from public.households where id = $1", [h.householdId]);
    await expect(sql("select 1 from public.leak_events")).resolves.toEqual([]);
  });
});
