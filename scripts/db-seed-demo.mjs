#!/usr/bin/env node
/**
 * Seed a LOCAL development database with one demo household: a sign-in
 * account, two push devices with five sensors, and 48 hours of synthetic
 * readings every 5 minutes. No production data is read or copied (issue #18).
 *
 * Usage: pnpm db:seed [--env-file .env] [--url-env DATABASE_URL]
 *
 * - Refuses any database that isn't on this machine (localhost, loopback or a
 *   Unix socket); there is no override.
 * - Run `pnpm db:migrate` first: it needs the schema, including the built-in
 *   groups and the signup triggers that create the household.
 * - Runs once: if the seed account already exists it changes nothing. To
 *   start over, drop and recreate the local database, then migrate and seed.
 * - The readings are simulated (sine curves, not measurements); the devices
 *   carry meta.seed = true and "(seed)" in their names.
 * - Prints the account's password once; it is random per seed.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { hashPassword } from "better-auth/crypto";
import pg from "pg";
import { isLocalDatabaseUrl } from "./lib/localDb.mjs";
import { parseEnvFile } from "./parseEnvFile.mjs";

export const SEED_EMAIL = "demo@probeharbor.test";
const HOURS = 48;
const STEP_MINUTES = 5;

const args = process.argv.slice(2);
const argValue = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};
const envPath = resolve(argValue("--env-file", ".env"));
const urlEnv = argValue("--url-env", "DATABASE_URL");
const env = existsSync(envPath) ? parseEnvFile(readFileSync(envPath, "utf8")) : {};
const url = (env[urlEnv] ?? process.env[urlEnv])?.trim();

if (!url) {
  console.error(`${urlEnv} is not set in ${envPath} or the environment.`);
  process.exit(1);
}
if (!isLocalDatabaseUrl(url)) {
  console.error(
    `Refusing: ${urlEnv} is not a database on this machine. The seed only runs against a local Postgres (docs/guide/local-dev.md).`,
  );
  process.exit(1);
}

/** Sensors per device; keys and units match what push ingest creates (src/lib/ingestInterpret.ts). */
const DEVICES = [
  {
    name: "Garage (seed)",
    space: "Garage",
    sensors: [
      // Daily swing that dips just below freezing before dawn.
      {
        key: "1",
        label: "Garage air",
        kind: "temperature",
        unit: "F",
        base: 38,
        swing: 7,
        phase: 0,
      },
      {
        key: "2",
        label: "Water heater pipe",
        kind: "temperature",
        unit: "F",
        base: 46,
        swing: 4,
        phase: 0.6,
      },
      { key: "door", label: "Garage door", kind: "door", unit: null },
    ],
  },
  {
    name: "Crawlspace (seed)",
    space: "Crawlspace",
    sensors: [
      {
        key: "1",
        label: "Crawlspace air",
        kind: "temperature",
        unit: "F",
        base: 51,
        swing: 2.5,
        phase: 1.2,
      },
      {
        key: "1",
        label: "Crawlspace humidity",
        kind: "humidity",
        unit: "%",
        base: 63,
        swing: 5,
        phase: 2.4,
      },
    ],
  },
];

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const existing = await client.query(
    "select id from public.auth_users where lower(email) = lower($1)",
    [SEED_EMAIL],
  );
  if (existing.rowCount > 0) {
    console.log(`Already seeded: ${SEED_EMAIL} exists. Nothing changed.`);
    process.exit(0);
  }

  const password = randomBytes(12).toString("base64url");
  await client.query("begin");

  // The signup triggers add the "user" group membership and an owned household.
  const {
    rows: [user],
  } = await client.query(
    `insert into public.auth_users (name, email, "emailVerified") values ('Demo user', $1, true) returning id`,
    [SEED_EMAIL],
  );
  await client.query(
    `insert into public.auth_accounts ("accountId", "providerId", "userId", password, "updatedAt")
     values ($1, 'credential', $2, $3, now())`,
    // accountId is text and userId uuid: one parameter can't be both types.
    [String(user.id), user.id, await hashPassword(password)],
  );
  const {
    rows: [member],
  } = await client.query(
    `select household_id from public.household_members where user_id = $1 and role = 'owner'`,
    [user.id],
  );
  if (!member)
    throw new Error("The signup trigger didn't create a household (is the schema migrated?).");
  const householdId = member.household_id;
  await client.query(`update public.households set name = 'Demo household (seed)' where id = $1`, [
    householdId,
  ]);

  // Readings end at the last whole 5 minutes, oldest first.
  const end = `date_trunc('hour', now()) + floor(extract(minute from now()) / ${STEP_MINUTES}) * interval '${STEP_MINUTES} minutes'`;
  const series = `generate_series(${end} - interval '${HOURS} hours', ${end}, interval '${STEP_MINUTES} minutes') as t`;
  // Fraction of the day for the sine curve (0 at midnight UTC).
  const dayAngle = "(2 * pi() * extract(epoch from t) / 86400)";

  let sensorCount = 0;
  let readingCount = 0;
  for (const [deviceIndex, device] of DEVICES.entries()) {
    const {
      rows: [row],
    } = await client.query(
      `insert into public.devices (household_id, name, source, space, sort_order, meta)
       values ($1, $2, 'push', $3, $4, '{"seed": true}'::jsonb) returning id`,
      [householdId, device.name, device.space, deviceIndex],
    );
    for (const [sensorIndex, sensor] of device.sensors.entries()) {
      const {
        rows: [created],
      } = await client.query(
        `insert into public.device_sensors (device_id, key, label, kind, unit, sort_order)
         values ($1, $2, $3, $4, $5, $6) returning id`,
        [row.id, sensor.key, sensor.label, sensor.kind, sensor.unit, sensorIndex],
      );
      sensorCount += 1;
      let result;
      if (sensor.kind === "door") {
        // Closed, except open for 15 minutes at 08:00 and 17:30 UTC each day.
        result = await client.query(
          `insert into public.sensor_readings (sensor_id, household_id, recorded_at, value_bool, meta)
           select $1, $2, t,
                  ((extract(hour from t) = 8 and extract(minute from t) < 15)
                   or (extract(hour from t) = 17 and extract(minute from t) between 30 and 44)),
                  '{}'::jsonb
           from ${series}`,
          [created.id, householdId],
        );
      } else {
        const value = `round((${sensor.base} - ${sensor.swing} * cos(${dayAngle} - ${sensor.phase}))::numeric, 1)::double precision`;
        const meta =
          sensor.kind === "temperature"
            ? `jsonb_build_object('tempf', v, 'tempc', round(((v - 32) * 5 / 9)::numeric, 2))`
            : `jsonb_build_object('humidity', v)`;
        result = await client.query(
          `insert into public.sensor_readings (sensor_id, household_id, recorded_at, value_num, meta)
           select $1, $2, t, v, ${meta}
           from (select t, ${value} as v from ${series}) s`,
          [created.id, householdId],
        );
      }
      readingCount += result.rowCount;
    }
    await client.query(
      `update public.devices set last_seen_at = (
         select max(r.recorded_at) from public.sensor_readings r
         join public.device_sensors s on s.id = r.sensor_id where s.device_id = $1)
       where id = $1`,
      [row.id],
    );
  }

  await client.query("commit");
  console.log(
    `Seeded ${DEVICES.length} devices, ${sensorCount} sensors and ${readingCount} simulated readings (${HOURS} h, every ${STEP_MINUTES} min).`,
  );
  console.log(`Sign in locally as ${SEED_EMAIL} with password: ${password}`);
} catch (error) {
  await client.query("rollback").catch(() => {});
  console.error("Seed failed; nothing was written:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
