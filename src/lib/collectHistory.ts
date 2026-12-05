import { getUserRecord } from "./userRecords";
import { localeFromMetadata } from "../i18n/userLocale";
import { fetchTemps } from "./FetchTemps";
import { getHouseholdDevicesAsTempConfig, getUserDevicesAsTempConfig } from "./devices";
import {
  listAllHouseholdOwnerUserIds,
  listHouseholdIdsForCron,
  listHouseholdMembers,
} from "./households";
import {
  fetchAlertSensorValues,
  maybeSendRateAndOutageAlerts,
  maybeSendQuietHoursSummary,
  maybeSendDeviceHealthAlerts,
  maybeSendThresholdAlerts,
} from "./alertNotifications";
import { getAlertSettingsForUser } from "./notify";
import { withHouseholdHold } from "./alertSnooze";
import { loadHouseholdAlertHold } from "./alertSnoozeTokens";
import { collectThermostatSnapshotsForAllHouseholds } from "./thermostatSnapshots";
import { findStuckSensors, type StuckSensor } from "./stuckSensors";
import type { Locale } from "../i18n/locales";

export type FeedHealthStatus = {
  feedId: string;
  feedName: string;
  url: string;
  ok: boolean;
  message: string;
  probeCount: number;
  checkedAt: string;
  userId?: string;
  userEmail?: string | null;
};

export async function checkFeedHealth(
  userId: string,
): Promise<{ statuses: FeedHealthStatus[]; error: string | null }> {
  const config = await getUserDevicesAsTempConfig(userId);

  if (config.error) {
    return { statuses: [], error: config.error };
  }

  const enabledFeeds = config.feeds.filter((feed) => feed.enabled);
  const results = await fetchTemps({
    feeds: enabledFeeds,
    probes: config.probes,
    devices: config.devices,
    householdId: config.householdId,
    saveToDatabase: false,
  });

  const checkedAt = new Date().toISOString();
  const statuses: FeedHealthStatus[] = enabledFeeds.map((feed) => {
    const result = results.find((item) => item.id === feed.id);

    if (!result || result.error) {
      return {
        feedId: feed.id,
        feedName: feed.name,
        url: feed.url,
        ok: false,
        message: result?.error ?? "Feed unreachable",
        probeCount: 0,
        checkedAt,
        userId,
      };
    }

    return {
      feedId: feed.id,
      feedName: feed.name,
      url: feed.url,
      ok: true,
      message: `${Object.keys(result.probes).length} probe(s) responding`,
      probeCount: Object.keys(result.probes).length,
      checkedAt,
      userId,
    };
  });

  return { statuses, error: null };
}

export async function collectAllUsersFeedHealth(): Promise<{
  statuses: FeedHealthStatus[];
  errors: string[];
}> {
  const errors: string[] = [];
  const statuses: FeedHealthStatus[] = [];
  const userIds = await listAllHouseholdOwnerUserIds();

  for (const userId of userIds) {
    const userData = { user: await getUserRecord(userId) };
    const userEmail = userData.user?.email ?? null;

    const health = await checkFeedHealth(userId);
    if (health.error) {
      errors.push(`${userEmail ?? userId}: ${health.error}`);
      continue;
    }

    statuses.push(
      ...health.statuses.map((status) => ({
        ...status,
        userEmail,
      })),
    );
  }

  return { statuses, errors };
}

export async function collectHistoryForAllUsers(): Promise<{
  usersProcessed: number;
  householdsProcessed: number;
  errors: string[];
  warnings: string[];
}> {
  const errors: string[] = [];
  const warnings: string[] = [];
  let usersProcessed = 0;
  let householdsProcessed = 0;

  const households = await listHouseholdIdsForCron();

  for (const { householdId, ownerUserId } of households) {
    try {
      const userData = { user: await getUserRecord(ownerUserId) };
      const authUser = userData.user;
      // Account deleted after the household list was read: nothing to collect,
      // and looking it up would try to recreate a household for a missing user.
      if (!authUser) continue;
      // This household's devices. (Going through the owner, as before, used
      // their *preferred* household: an owner who was also in another
      // household got that one checked twice and their own never.)
      const config = await getHouseholdDevicesAsTempConfig(householdId);

      if (config.error) {
        errors.push(`${ownerUserId}: ${config.error}`);
        continue;
      }

      const visibleProbes = config.probes.filter((probe) => probe.visible);
      const results = await fetchTemps({
        feeds: config.feeds,
        probes: visibleProbes,
        devices: config.devices,
        householdId: householdId,
        saveToDatabase: true,
        userId: ownerUserId,
        userEmail: authUser?.email,
        sendAlerts: false,
      });

      // Once per household and language, not per member: it's a handful of
      // queries per probe, and the alert text follows each member's language.
      const stuckNowMs = Date.now();
      const stuckByLocale = new Map<Locale, Promise<StuckSensor[] | undefined>>();
      const stuckFor = (locale: Locale) => {
        let pending = stuckByLocale.get(locale);
        if (!pending) {
          pending = findStuckSensors(config.devices, stuckNowMs, locale).catch(() => undefined);
          stuckByLocale.set(locale, pending);
        }
        return pending;
      };

      // Each sensor's latest reading, for probes gone silent on a device that
      // still reports. Read once per household, after this run's pull readings
      // were saved, and only if a member gets that far. null: the read failed.
      let latestSensorsPending: Promise<Awaited<
        ReturnType<typeof fetchAlertSensorValues>
      > | null> | null = null;
      const latestSensorsFor = () => {
        latestSensorsPending ??= fetchAlertSensorValues(householdId).catch((error: unknown) => {
          console.error(`collect-history: latest sensor values failed for ${householdId}:`, error);
          return null;
        });
        return latestSensorsPending;
      };

      const alertHouseholdId = householdId;
      // This household's own snooze / vacation (inbound webhook), read once
      // for all its members. It holds alerts for this household only.
      const householdHold = alertHouseholdId
        ? await loadHouseholdAlertHold(alertHouseholdId)
        : null;

      const members = await listHouseholdMembers(alertHouseholdId);
      for (const member of members.members) {
        // Isolate each member so one failure can't skip the rest of the household.
        try {
          const memberData = { user: await getUserRecord(member.user_id) };
          const memberUser = memberData.user;
          // Alerts go out in each member's account language.
          const memberLocale = localeFromMetadata(
            memberUser?.user_metadata as Record<string, unknown> | undefined,
          );
          await maybeSendThresholdAlerts(
            member.user_id,
            memberUser?.email,
            memberUser?.user_metadata as Record<string, unknown> | undefined,
            config.feeds,
            config.probes,
            results,
            householdId,
            config.devices,
            memberLocale,
            householdHold,
          );

          const settings = await getAlertSettingsForUser(
            member.user_id,
            memberUser?.user_metadata as Record<string, unknown> | undefined,
          );
          // For this household's alerts only; never saved (see withHouseholdHold).
          const householdSettings = withHouseholdHold(settings, householdHold);
          await maybeSendRateAndOutageAlerts(
            member.user_id,
            memberUser?.email,
            config.devices,
            householdSettings,
            householdId,
            undefined,
            memberLocale,
            { useCelsius: memberUser?.user_metadata?.use_celsius === true },
            householdSettings.enabled && householdSettings.outageHours > 0
              ? await latestSensorsFor()
              : undefined,
          );
          // One recap of what quiet hours held, right after they end. It covers
          // the member's alerts from every household, so only their own
          // snooze / vacation applies to it, not this household's hold.
          await maybeSendQuietHoursSummary(
            member.user_id,
            memberUser?.email,
            settings,
            memberLocale,
          );
          await maybeSendDeviceHealthAlerts(
            member.user_id,
            memberUser?.email,
            config.devices,
            householdSettings,
            undefined,
            await stuckFor(memberLocale),
            memberLocale,
          );
          usersProcessed += 1;
        } catch (memberError) {
          errors.push(
            `${member.user_id}: ${memberError instanceof Error ? memberError.message : "Unknown error"}`,
          );
        }
      }

      householdsProcessed += 1;
    } catch (e) {
      errors.push(`${ownerUserId}: ${e instanceof Error ? e.message : "Unknown error"}`);
    }
  }

  const thermostatResult = await collectThermostatSnapshotsForAllHouseholds();
  for (const message of thermostatResult.errors) {
    errors.push(`thermostat: ${message}`);
  }
  for (const message of thermostatResult.warnings) {
    warnings.push(`thermostat: ${message}`);
  }

  return { usersProcessed, householdsProcessed, errors, warnings };
}
