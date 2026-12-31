import type { APIRoute } from "astro";
import { getAuthFromCookies } from "../../../lib/auth";
import { getUserEntitlements } from "../../../lib/entitlements";
import { getOrCreateHouseholdForUser } from "../../../lib/households";
import { listHouseholdDevices } from "../../../lib/devices";
import { doorReportRange } from "../../../lib/doorEventReport";
import {
  buildLeakEventsCsv,
  LEAK_CSV_LIMIT,
  leakSensors,
  loadLeakPeriods,
  validLeakFilter,
} from "../../../lib/leakEvents";
import { timeZoneFromCookie, zonedDayEndIso, zonedDayStartIso } from "../../../lib/zonedDay";
import { apiCommonMessages, apiLocale } from "../../../i18n/messages/app/api/common";
import { apiUserMessages } from "../../../i18n/messages/app/api/user";

/** Finished wet periods of the household's leak sensors, as CSV (times in UTC). */
export const GET: APIRoute = async ({ cookies, url, locals }) => {
  const locale = apiLocale({ locals });
  const tc = apiCommonMessages(locale);
  const { session, user } = await getAuthFromCookies(cookies);
  if (!session || !user) {
    return new Response(tc.unauthorized, { status: 401 });
  }

  const entitlements = await getUserEntitlements(user.id);
  if (!entitlements.canDownloadCsv) {
    return new Response(apiUserMessages(locale).csvRequiresPlan, { status: 403 });
  }

  const household = await getOrCreateHouseholdForUser(user.id, user.email);
  const filename = `probeharbor-leaks-${new Date().toISOString().slice(0, 10)}.csv`;
  const headers = {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "no-store",
  };
  if (!household.householdId) {
    return new Response(buildLeakEventsCsv([]), { status: 200, headers });
  }

  const timeZone = timeZoneFromCookie(cookies);
  const daysRaw = Number(url.searchParams.get("days") ?? "7");
  const range = doorReportRange(
    { from: url.searchParams.get("from"), to: url.searchParams.get("to"), days: daysRaw },
    entitlements.historyDays,
    (day) => zonedDayStartIso(day, timeZone),
    (day) => zonedDayEndIso(day, timeZone),
  );

  const { devices } = await listHouseholdDevices(household.householdId);
  const sensors = leakSensors(devices);
  try {
    const { periods, truncated } = await loadLeakPeriods(
      household.householdId,
      sensors,
      range,
      LEAK_CSV_LIMIT,
      validLeakFilter(url.searchParams.get("sensor"), sensors),
    );
    // Never hand over a silently partial file.
    if (truncated) return new Response(apiUserMessages(locale).leakCsvTooMany, { status: 422 });
    return new Response(buildLeakEventsCsv(periods), { status: 200, headers });
  } catch (error) {
    console.error("Leak history CSV failed:", error);
    return new Response(apiUserMessages(locale).leakCsvFailed, { status: 500 });
  }
};
