/**
 * Camera pictures on Postgres, through the real routes: asking, uploading,
 * viewing, deleting and expiry; who may do each; other households; limits;
 * and storage failures.
 */
import { createHash } from "node:crypto";
import type { APIContext } from "astro";
import { env as workerEnv } from "cloudflare:workers";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { insertTestUser, useTestDatabase } from "../test/db";
import { testClip } from "../test/clip";
import { testJpeg } from "../test/jpeg";

vi.mock("./runtimeEnv", () => ({ getRuntimeEnv: () => undefined, hasRuntimeEnv: () => false }));
const pro = new Set<string>();
vi.mock("./adminAccess", () => ({
  MEMBER_GROUP_NAME: "member",
  isUserAdmin: async () => false,
  isUserInGroup: async (userId: string, group: string) => group === "pro" && pro.has(userId),
}));
let signedIn: string | null = null;
vi.mock("./auth", () => ({
  getAuthFromRequest: async () =>
    signedIn ? { session: {}, user: { id: signedIn } } : { session: null, user: null },
}));

import { GET as access } from "../pages/api/camera/access";
import { GET as status, POST as ask } from "../pages/api/camera/capture";
import { POST as uploadClip } from "../pages/api/camera/clip";
import { POST as setMotion } from "../pages/api/camera/motion";
import { POST as upload } from "../pages/api/camera/still";
import { DELETE as remove, GET as view } from "../pages/api/camera/stills/[id]";
import { cleanUpStills } from "./cameraStills";
import { resetIngestRateLimitStateForTests } from "./ingestLimits";

const files = new Map<string, Uint8Array>();
let failPut = false;
const bucket = {
  put: async (key: string, value: Uint8Array) => {
    if (failPut) throw new Error("storage down");
    files.set(key, value);
  },
  get: async (key: string) => {
    const file = files.get(key);
    return file ? { body: new Blob([file as BlobPart]).stream(), size: file.length } : null;
  },
  delete: async (keys: string | string[]) => {
    for (const key of [keys].flat()) files.delete(key);
  },
};
const bindings = workerEnv as unknown as Record<string, unknown>;
bindings.HISTORY_ARCHIVE = bucket;
afterAll(() => {
  delete bindings.HISTORY_ARCHIVE;
});

const db = useTestDatabase();
const sql = async <T = Record<string, unknown>>(text: string, params: unknown[] = []) =>
  (await db.client().query(text, params)).rows as T[];
const URL_ = "https://example.com/api/camera";

type Home = { userId: string; householdId: string; deviceId: string; key: string };
async function home(name: string, plan: "pro" | "free" = "pro"): Promise<Home> {
  const userId = await insertTestUser(db.client(), `${name}@example.com`);
  if (plan === "pro") pro.add(userId);
  const [m] = await sql<{ household_id: string }>(
    "select household_id from public.household_members where user_id = $1",
    [userId],
  );
  const key = `${name}-key-0123456789abcdef`;
  const [d] = await sql<{ id: string }>(
    `insert into public.devices (household_id, name, source, ingest_key_hash, ingest_key_prefix)
     values ($1, 'Camera', 'push', $2, 'cam') returning id`,
    [m!.household_id, createHash("sha256").update(key).digest("hex")],
  );
  return { userId, householdId: m!.household_id, deviceId: d!.id, key };
}
/** Someone whose current household is this one, with a role. */
async function person(h: Home, role: string) {
  const userId = await insertTestUser(db.client(), `${role}-${Math.random()}@example.com`);
  await sql(
    "delete from public.households where id in (select household_id from public.household_members where user_id = $1)",
    [userId],
  );
  await sql(
    "insert into public.household_members (household_id, user_id, role) values ($1, $2, $3)",
    [h.householdId, userId, role],
  );
  return userId;
}

const ctx = (request: Request, params = {}) =>
  ({ request, params, cookies: {}, url: new URL(request.url) }) as unknown as APIContext;
const checkIn = async (h: Home) =>
  (await (
    await access(ctx(new Request(`${URL_}/access`, { headers: { "X-Ingest-Key": h.key } })))
  ).json()) as {
    allowed: boolean;
    capture?: string;
    motion?: boolean;
  };
const press = (h: Home) =>
  ask(
    ctx(
      new Request(`${URL_}/capture`, {
        method: "POST",
        body: JSON.stringify({ device_id: h.deviceId }),
      }),
    ),
  );
const send = (
  h: Home,
  capture: string | undefined,
  body: Uint8Array = testJpeg(1024, 768),
  extra: Record<string, string> = {},
) =>
  upload(
    ctx(
      new Request(`${URL_}/still`, {
        method: "POST",
        headers: {
          "X-Ingest-Key": h.key,
          ...(capture ? { "X-Capture-Id": capture } : {}),
          ...extra,
        },
        body: body as BodyInit,
      }),
    ),
  );
const look = async (h: Home) =>
  (await (await status(ctx(new Request(`${URL_}/capture?device_id=${h.deviceId}`)))).json()) as {
    waiting: boolean;
    usedToday: number;
    motion: boolean;
    stills: Array<{ id: string; takenAt: string; source: string }>;
    error?: string;
  };
const watch = (h: Home, enabled: unknown) =>
  setMotion(
    ctx(
      new Request(`${URL_}/motion`, {
        method: "POST",
        body: JSON.stringify({ device_id: h.deviceId, enabled }),
      }),
    ),
  );
const moved = (h: Home) =>
  send(h, undefined, testJpeg(1024, 768), { "X-Capture-Reason": "motion" });
/** As if the last movement picture was long enough ago. */
const later = () =>
  sql("update public.camera_devices set last_motion_at = now() - interval '5 minutes'");
const open = (id: string) => view(ctx(new Request(`${URL_}/stills/${id}`), { id }));
const erase = (id: string) =>
  remove(ctx(new Request(`${URL_}/stills/${id}`, { method: "DELETE" }), { id }));
/** Clips: a camera whose firmware can record them. */
const checkInClips = async (h: Home) =>
  (await (
    await access(
      ctx(
        new Request(`${URL_}/access`, {
          headers: { "X-Ingest-Key": h.key, "X-Camera-Features": "clips" },
        }),
      ),
    )
  ).json()) as { allowed: boolean; capture?: string; clip?: string };
const pressClip = (h: Home) =>
  ask(
    ctx(
      new Request(`${URL_}/capture`, {
        method: "POST",
        body: JSON.stringify({ device_id: h.deviceId, kind: "clip" }),
      }),
    ),
  );
const sendClip = (h: Home, id: string | undefined, body: Uint8Array = testClip()) =>
  uploadClip(
    ctx(
      new Request(`${URL_}/clip`, {
        method: "POST",
        headers: { "X-Ingest-Key": h.key, ...(id ? { "X-Capture-Id": id } : {}) },
        body: body as BodyInit,
      }),
    ),
  );
async function withClip(name: string) {
  const h = await home(name);
  signedIn = h.userId;
  await checkInClips(h);
  expect((await pressClip(h)).status).toBe(202);
  const res = await sendClip(h, (await checkInClips(h)).clip);
  expect(res.status).toBe(201);
  return { ...h, id: ((await res.json()) as { id: string }).id };
}
/** A camera with one stored picture, its owner signed in. */
async function withPicture(name: string) {
  const h = await home(name);
  signedIn = h.userId;
  await checkIn(h);
  expect((await press(h)).status).toBe(202);
  const { id } = (await (await send(h, (await checkIn(h)).capture)).json()) as { id: string };
  return { ...h, id };
}

beforeEach(() => {
  files.clear();
  pro.clear();
  signedIn = null;
  failPut = false;
  resetIngestRateLimitStateForTests();
});

describe("taking a picture", () => {
  it("goes from the button to the camera to the page", async () => {
    const h = await home("a");
    signedIn = h.userId;
    expect(await checkIn(h)).toEqual({ allowed: true });
    expect((await press(h)).status).toBe(202);
    expect((await look(h)).waiting).toBe(true);

    const { capture } = await checkIn(h);
    const taken = Math.floor(Date.now() / 1000) - 5;
    const res = await send(h, capture, testJpeg(1024, 768), { "X-Taken-At": String(taken) });
    expect(res.status).toBe(201);

    const after = await look(h);
    expect(after).toMatchObject({ waiting: false, usedToday: 1 });
    expect(after.stills[0]!.takenAt).toBe(new Date(taken * 1000).toISOString());
    expect([...files.keys()]).toEqual([
      `camera-stills/${h.householdId}/${after.stills[0]!.id}.jpg`,
    ]);

    const picture = await open(after.stills[0]!.id);
    expect(picture.status).toBe(200);
    expect(picture.headers.get("Content-Type")).toBe("image/jpeg");
    expect(picture.headers.get("Cache-Control")).toBe("private, no-store");
    expect(new Uint8Array(await picture.arrayBuffer())).toEqual(testJpeg(1024, 768));
    expect(await checkIn(h)).toEqual({ allowed: true });
  });

  it("takes one picture when the button is pressed twice", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkIn(h);
    await press(h);
    const first = (await checkIn(h)).capture;
    await press(h);
    expect((await checkIn(h)).capture).toBe(first);
  });

  it("uses a believable camera time only", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkIn(h);
    await press(h);
    await send(h, (await checkIn(h)).capture, testJpeg(640, 480), { "X-Taken-At": "86400" });
    expect(Date.now() - Date.parse((await look(h)).stills[0]!.takenAt)).toBeLessThan(10_000);
  });

  it("a request works once, only while fresh, and only for its own camera", async () => {
    const a = await home("a");
    const b = await home("b");
    signedIn = a.userId;
    await checkIn(a);
    await checkIn(b);
    await press(a);
    const { capture } = await checkIn(a);
    expect((await send(b, capture)).status).toBe(409);
    expect((await send(a, crypto.randomUUID())).status).toBe(409);
    expect((await send(a, undefined)).status).toBe(400);
    const both = await Promise.all([send(a, capture), send(a, capture)]);
    expect(both.map((r) => r.status).sort()).toEqual([201, 409]);

    await press(a);
    const late = (await checkIn(a)).capture;
    await sql(
      "update public.camera_devices set requested_at = now() - interval '11 minutes' where request_id is not null",
    );
    expect(await checkIn(a)).toEqual({ allowed: true });
    expect((await send(a, late)).status).toBe(409);
    expect((await look(a)).waiting).toBe(false);
    expect(files.size).toBe(1);
  });

  it("stops at the daily limit, and starts again the next day", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkIn(h);
    await press(h);
    const { capture } = await checkIn(h);
    const today = "(now() at time zone 'utc')::date";
    await sql(`update public.camera_devices set used_count = 50, used_on = ${today}`);
    expect((await send(h, capture)).status).toBe(409);
    const res = await press(h);
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: "limit", limit: 50 });
    await sql(`update public.camera_devices set used_on = ${today} - 1`);
    expect((await press(h)).status).toBe(202);
    expect((await send(h, (await checkIn(h)).capture)).status).toBe(201);
    expect((await look(h)).usedToday).toBe(1);
  });

  it("refuses what isn't a small, complete JPEG, and keeps the request", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkIn(h);
    await press(h);
    const { capture } = await checkIn(h);
    expect((await send(h, capture, new TextEncoder().encode("<svg/>".padEnd(99)))).status).toBe(
      400,
    );
    expect((await send(h, capture, testJpeg(4096, 3072))).status).toBe(400);
    expect((await send(h, capture, testJpeg(640, 480, 500_000))).status).toBe(413);
    expect(files.size).toBe(0);
    expect((await send(h, capture)).status).toBe(201);
  });

  it("puts the request back when storing fails, without using up the limit", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkIn(h);
    await press(h);
    const { capture } = await checkIn(h);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const asked = () => sql("select requested_at from public.camera_devices");
    const original = await asked();
    failPut = true;
    expect((await send(h, capture)).status).toBe(503);
    failPut = false;
    vi.restoreAllMocks();
    expect(await asked()).toEqual(original);
    expect(await look(h)).toMatchObject({ waiting: true, usedToday: 0, stills: [] });
    expect((await checkIn(h)).capture).toBe(capture);
    expect((await send(h, capture)).status).toBe(201);
  });
});

describe("who may do what", () => {
  it("needs Pro to ask and to upload; pictures already taken can still be seen and deleted", async () => {
    const h = await withPicture("a");
    await press(h);
    const { capture } = await checkIn(h);
    pro.clear();
    expect(await checkIn(h)).toEqual({ allowed: false });
    expect((await send(h, capture)).status).toBe(403);
    expect((await press(h)).status).toBe(403);
    expect((await open(h.id)).status).toBe(200);
    expect((await erase(h.id)).status).toBe(200);
    expect(files.size).toBe(0);
  });

  it.each([
    ["member", 200, 202, 200],
    ["viewer", 200, 403, 403],
    ["alert_only", 403, 403, 403],
    ["property_manager", 403, 403, 403],
  ])("%s: view %i, take %i, delete %i", async (role, see, take, del) => {
    const h = await withPicture("a");
    signedIn = await person(h, role);
    expect((await open(h.id)).status).toBe(see);
    expect((await status(ctx(new Request(`${URL_}/capture?device_id=${h.deviceId}`)))).status).toBe(
      see,
    );
    expect((await press(h)).status).toBe(take);
    expect((await erase(h.id)).status).toBe(del);
    expect(files.size).toBe(del === 200 ? 0 : 1);
  });

  it("signed out: nothing", async () => {
    const h = await withPicture("a");
    signedIn = null;
    for (const res of [await open(h.id), await press(h), await erase(h.id)]) {
      expect(res.status).toBe(401);
    }
  });

  it("another household can't see, take or delete", async () => {
    const h = await withPicture("a");
    const other = await home("b");
    signedIn = other.userId;
    for (const res of [await open(h.id), await press(h), await erase(h.id)]) {
      expect(res.status).toBe(404);
    }
    expect((await look(h)).error).toBe("not_found");
    expect(files.size).toBe(1);
  });

  it("a camera moved to another household leaves its pictures and requests behind", async () => {
    const h = await withPicture("a");
    const other = await home("b");
    await press(h);
    await sql("update public.devices set household_id = $1 where id = $2", [
      other.householdId,
      h.deviceId,
    ]);
    expect(await checkIn(h)).toEqual({ allowed: true });
    signedIn = other.userId;
    expect((await look(h)).stills).toEqual([]);
    expect((await open(h.id)).status).toBe(404);
  });
});

describe("removal", () => {
  it("deletes file and row on request", async () => {
    const h = await withPicture("a");
    expect((await erase(h.id)).status).toBe(200);
    expect(files.size).toBe(0);
    expect((await open(h.id)).status).toBe(404);
    expect(await sql("select 1 from public.camera_stills")).toEqual([]);
  });

  it("hides pictures after 30 days and the hourly job deletes them, and only them", async () => {
    const old = await withPicture("a");
    const fresh = await withPicture("b");
    await sql(
      "update public.camera_stills set created_at = now() - interval '31 days' where id = $1",
      [old.id],
    );
    signedIn = old.userId;
    expect((await open(old.id)).status).toBe(404);
    expect(await cleanUpStills()).toEqual({ deleted: 1 });
    expect([...files.keys()]).toEqual([`camera-stills/${fresh.householdId}/${fresh.id}.jpg`]);
    expect(await cleanUpStills()).toEqual({ deleted: 0 });
  });

  it("a deleted device's pictures are hidden at once and deleted by the job", async () => {
    const h = await withPicture("a");
    await sql("delete from public.devices where id = $1", [h.deviceId]);
    expect((await open(h.id)).status).toBe(404);
    expect(await cleanUpStills()).toEqual({ deleted: 1 });
    expect(files.size).toBe(0);
  });
});

describe("watching for movement", () => {
  async function watching(name = "a") {
    const h = await home(name);
    signedIn = h.userId;
    await checkIn(h);
    expect((await watch(h, true)).status).toBe(200);
    return h;
  }

  it("is off until someone turns it on, and pictures are refused until then", async () => {
    const h = await home("a");
    signedIn = h.userId;
    expect(await checkIn(h)).toEqual({ allowed: true });
    expect((await moved(h)).status).toBe(409);
    expect((await watch(h, true)).status).toBe(200);
    expect(await checkIn(h)).toEqual({ allowed: true, motion: true });
    expect((await moved(h)).status).toBe(201);
    expect(await look(h)).toMatchObject({
      motion: true,
      usedToday: 1,
      stills: [{ source: "motion" }],
    });

    expect((await watch(h, false)).status).toBe(200);
    await later();
    expect(await checkIn(h)).toEqual({ allowed: true });
    expect((await moved(h)).status).toBe(409);
    expect(files.size).toBe(1);
  });

  it("takes one picture every 5 minutes at most, also when two arrive at once", async () => {
    const h = await watching();
    const both = await Promise.all([moved(h), moved(h)]);
    expect(both.map((r) => r.status).sort()).toEqual([201, 409]);
    expect((await moved(h)).status).toBe(409);
    await later();
    expect((await moved(h)).status).toBe(201);
  });

  it("uses at most 30 of the 50 a day, and leaves the rest for the button", async () => {
    const h = await watching();
    expect((await moved(h)).status).toBe(201);
    await sql("update public.camera_devices set used_count = 30, motion_used_count = 30");
    await later();
    expect((await moved(h)).status).toBe(409);
    await press(h);
    expect((await send(h, (await checkIn(h)).capture)).status).toBe(201);
    expect((await look(h)).stills.map((s) => s.source)).toEqual(["request", "motion"]);

    await sql("update public.camera_devices set used_on = used_on - 1");
    expect((await moved(h)).status).toBe(201);
    expect((await look(h)).usedToday).toBe(1);
  });

  it("a button picture on a new day doesn't carry over yesterday's movement count", async () => {
    const h = await watching();
    await moved(h);
    await sql(
      "update public.camera_devices set used_count = 30, motion_used_count = 30, used_on = used_on - 1",
    );
    await later();
    await press(h);
    expect((await send(h, (await checkIn(h)).capture)).status).toBe(201);
    expect((await moved(h)).status).toBe(201);
  });

  it("stops at 50 in total", async () => {
    const h = await watching();
    await moved(h);
    await later();
    await sql("update public.camera_devices set used_count = 50");
    expect((await moved(h)).status).toBe(409);
  });

  it("a failed save doesn't count", async () => {
    const h = await watching();
    vi.spyOn(console, "error").mockImplementation(() => {});
    failPut = true;
    expect((await moved(h)).status).toBe(503);
    failPut = false;
    vi.restoreAllMocks();
    expect(await look(h)).toMatchObject({ usedToday: 0, stills: [] });
  });

  it("needs Pro to turn on and to send, but not to turn off", async () => {
    const h = await watching();
    pro.clear();
    expect(await checkIn(h)).toEqual({ allowed: false });
    expect((await moved(h)).status).toBe(403);
    expect((await watch(h, true)).status).toBe(403);
    expect((await watch(h, false)).status).toBe(200);
    expect((await look(h)).motion).toBe(false);
  });

  it("is for owners and members of this household", async () => {
    const h = await watching();
    for (const role of ["viewer", "alert_only", "property_manager"]) {
      signedIn = await person(h, role);
      expect((await watch(h, false)).status).toBe(403);
    }
    signedIn = await person(h, "member");
    expect((await watch(h, "no")).status).toBe(400);
    expect((await watch(h, true)).status).toBe(200);
    signedIn = (await home("b")).userId;
    expect((await watch(h, false)).status).toBe(404);
    signedIn = null;
    expect((await watch(h, false)).status).toBe(401);
    expect(await checkIn(h)).toEqual({ allowed: true, motion: true });
  });

  it("turns off when the camera moves to another household", async () => {
    const h = await watching();
    const other = await home("b");
    await sql("update public.devices set household_id = $1 where id = $2", [
      other.householdId,
      h.deviceId,
    ]);
    expect(await checkIn(h)).toEqual({ allowed: true });
    expect((await moved(h)).status).toBe(409);
  });
});

describe("clips", () => {
  it("go from the button to the camera to the page", async () => {
    const h = await withClip("a");
    expect([...files.keys()]).toEqual([`camera-stills/${h.householdId}/${h.id}.avi`]);
    expect(await look(h)).toMatchObject({
      waiting: false,
      clips: true,
      usedToday: 0,
      stills: [{ id: h.id, kind: "clip", source: "request" }],
    });
    expect(
      await sql(
        "select frame_count, duration_ms, clip_used_count from public.camera_stills, public.camera_devices",
      ),
    ).toEqual([{ frame_count: 3, duration_ms: 600, clip_used_count: 1 }]);
    const file = await open(h.id);
    expect(file.headers.get("Content-Type")).toBe("video/x-msvideo");
    expect(file.headers.get("Content-Disposition")).toContain("attachment");
    expect(file.headers.get("Cache-Control")).toBe("private, no-store");
    expect(new Uint8Array(await file.arrayBuffer())).toEqual(testClip());
  });

  it("are only offered when the camera's firmware can record them", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkIn(h);
    expect(await look(h)).toMatchObject({ clips: false });
    const res = await pressClip(h);
    expect([res.status, await res.json()]).toEqual([409, { error: "unsupported" }]);
    await checkInClips(h);
    expect((await pressClip(h)).status).toBe(202);
  });

  it("a request is for a picture or a clip, not either", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkInClips(h);
    await pressClip(h);
    const asked = await checkInClips(h);
    expect(asked.capture).toBeUndefined();
    const res = await press(h);
    expect([res.status, await res.json()]).toEqual([409, { error: "busy" }]);
    expect((await send(h, asked.clip)).status).toBe(409);
    expect((await sendClip(h, asked.clip)).status).toBe(201);
    expect((await sendClip(h, asked.clip)).status).toBe(409);

    await press(h);
    const picture = await checkInClips(h);
    expect(picture.clip).toBeUndefined();
    expect((await sendClip(h, picture.capture)).status).toBe(409);
    expect((await send(h, picture.capture)).status).toBe(201);
  });

  it("a lapsed clip request doesn't block a picture", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkInClips(h);
    await pressClip(h);
    await sql("update public.camera_devices set requested_at = now() - interval '11 minutes'");
    expect((await press(h)).status).toBe(202);
    expect((await checkInClips(h)).capture).toBeDefined();
  });

  it("movement never sends one", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkInClips(h);
    await watch(h, true);
    expect((await sendClip(h, undefined)).status).toBe(400);
    expect(files.size).toBe(0);
  });

  it("stop at 10 a day, apart from pictures, and start again the next day", async () => {
    const h = await withClip("a");
    await sql("update public.camera_devices set clip_used_count = 9");
    await pressClip(h);
    const { clip } = await checkInClips(h);
    await sql("update public.camera_devices set clip_used_count = 10");
    expect((await sendClip(h, clip)).status).toBe(409);
    await sql("update public.camera_devices set request_id = null, requested_at = null");
    const res = await pressClip(h);
    expect([res.status, await res.json()]).toEqual([429, { error: "limit", limit: 10 }]);

    await press(h);
    expect((await send(h, (await checkInClips(h)).capture)).status).toBe(201);
    expect((await pressClip(h)).status).toBe(429);
    // A picture, or movement, on a new day must not carry yesterday's count over.
    await sql("update public.camera_devices set used_on = used_on - 1");
    await watch(h, true);
    expect((await moved(h)).status).toBe(201);
    expect((await pressClip(h)).status).toBe(202);
  });

  it("refuse what isn't a complete clip of a sensible size, and keep the request", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkInClips(h);
    await pressClip(h);
    const { clip } = await checkInClips(h);
    expect((await sendClip(h, clip, testJpeg(640, 480))).status).toBe(400);
    expect((await sendClip(h, clip, testClip().subarray(0, 400))).status).toBe(400);
    expect((await sendClip(h, clip, testClip({ width: 4096 }))).status).toBe(400);
    expect((await sendClip(h, clip, testClip({ dataBytes: 300_000 }))).status).toBe(413);
    expect(files.size).toBe(0);
    expect((await sendClip(h, clip)).status).toBe(201);
  });

  it("put the request back when storing fails, still as a clip, without counting it", async () => {
    const h = await home("a");
    signedIn = h.userId;
    await checkInClips(h);
    await pressClip(h);
    const { clip } = await checkInClips(h);
    vi.spyOn(console, "error").mockImplementation(() => {});
    failPut = true;
    expect((await sendClip(h, clip)).status).toBe(503);
    failPut = false;
    vi.restoreAllMocks();
    expect(await look(h)).toMatchObject({ waiting: true, waitingFor: "clip", usedToday: 0 });
    expect(await sql("select clip_used_count from public.camera_devices")).toEqual([
      { clip_used_count: 0 },
    ]);
    expect((await sendClip(h, clip)).status).toBe(201);
  });

  it("need Pro to ask and send, and the right role and household", async () => {
    const h = await withClip("a");
    for (const [role, see, change] of [
      ["member", 200, 202],
      ["viewer", 200, 403],
      ["alert_only", 403, 403],
      ["property_manager", 403, 403],
    ] as const) {
      signedIn = await person(h, role);
      expect((await open(h.id)).status).toBe(see);
      expect((await pressClip(h)).status).toBe(change);
    }
    signedIn = (await home("b")).userId;
    expect((await open(h.id)).status).toBe(404);
    expect((await pressClip(h)).status).toBe(404);
    expect((await erase(h.id)).status).toBe(404);
    signedIn = null;
    expect((await open(h.id)).status).toBe(401);
    signedIn = h.userId;
    const { clip } = await checkInClips(h);
    pro.clear();
    expect((await sendClip(h, clip)).status).toBe(403);
    expect((await pressClip(h)).status).toBe(403);
    expect((await open(h.id)).status).toBe(200);
  });

  it("are deleted with their file: on request, after 30 days, and with the device", async () => {
    const a = await withClip("a");
    expect((await erase(a.id)).status).toBe(200);
    expect(files.size).toBe(0);
    const b = await withClip("b");
    await sql("update public.camera_stills set created_at = now() - interval '31 days'");
    expect((await open(b.id)).status).toBe(404);
    expect(await cleanUpStills()).toEqual({ deleted: 1 });
    expect(files.size).toBe(0);
    const c = await withClip("c");
    await sql("delete from public.devices where id = $1", [c.deviceId]);
    expect((await open(c.id)).status).toBe(404);
    expect(await cleanUpStills()).toEqual({ deleted: 1 });
    expect(files.size).toBe(0);
  });
});
