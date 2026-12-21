/**
 * Overview action strip, quick actions, flash messages and the "Sensor
 * extras" insight cards, plus wording built in src/lib/overviewExtras.ts,
 * src/lib/doorDuration.ts and src/lib/thermostatCorrelation.ts.
 */
const en = {
  attention: {
    title: "Attention needed",
    quietUntil: "Quiet until {date}",
    quieted: "Recommendations quieted. Critical alerts still show above.",
    endQuiet: "End quiet",
    hideTips: "Hide tips 7d",
    hideCompanionTips: "Hide companion tips",
  },
  quickActions: {
    actions: "Actions",
    calmSummary: " · alerts clear · mark space checked",
    title: "Quick actions",
    subtitle: "Acknowledge, snooze alerts, or mark that you checked a space.",
    snooze: "Snooze",
    hoursShort: "{hours}h",
    spaceChecked: "Space checked",
    wholeProperty: "Whole property",
    checkedSpace: "I checked the space",
    more: "More ▾",
    /** Strings the browser needs (status text, and the soft refresh that rebuilds the buttons). */
    client: {
      ackLatest: "Acknowledge latest",
      alertsClear: "Alerts clear",
      clearSnooze: "Clear snooze",
      snoozeMenu: "Snooze ▾",
      snooze1h: "1 hour",
      snooze4h: "4 hours",
      snooze24h: "24 hours",
      handleAll: "Handle all",
      confirmAll: "Mark all {count} unhandled alerts as handled?",
      checkedJustNow: "Checked just now",
      checkedMinutesAgo: "Checked {count}m ago",
      checkedHoursAgo: "Checked {count}h ago",
      requestFailed: "Request failed",
      alertsHandled: "Alerts handled.",
      alertAcknowledged: "Alert acknowledged.",
      snoozeUpdated: "Snooze updated.",
      markedChecked: "Marked as checked.",
      actionFailed: "Could not complete action.",
    },
  },
  flash: {
    passwordUpdated: "Password updated.",
    prefsSaved: "Display preferences saved.",
    openSettings: "Open settings",
    prefsError: "Could not save display preferences.",
    tryAgainInSettings: "Try again in settings",
    checkedSaved: "Marked this property as checked.",
    checkedError: "Could not save space-checked status. Try again.",
    alertHandled: "Alert marked as handled.",
    snoozed: "Alerts snoozed.",
    snoozedFor: "Alerts snoozed for {hours}h.",
    snoozeCleared: "Snooze cleared.",
    vacationSet: "Vacation mode set.",
    vacationCleared: "Vacation cleared.",
    vacationError: "Could not set vacation. Pick a future return date.",
  },
  extras: {
    summary: "Sensor extras",
    powerTitle: "Power vs temperature",
    powerSubtitle: "Circuit Off time correlated with cooling rate.",
    motionTitle: "Motion",
    motionSubtitle: "Activity in the last 24 hours.",
    openDevices: "Open Devices",
  },
  airQuality: {
    title: "Air quality",
    subtitle: "Latest CO₂, particles, VOC, and pressure readings.",
    pressureTitle: "Barometric pressure",
    pressureSubtitle:
      "Latest reading and the measured change over the last 3 hours. Not a forecast.",
    trend: {
      steady: "steady over 3 h",
      rising: "rising {delta} hPa in 3 h",
      falling: "falling {delta} hPa in 3 h",
      risingFast: "rising quickly: {delta} hPa in 3 h",
      fallingFast: "falling quickly: {delta} hPa in 3 h",
      pending: "trend after 3 h of readings",
    },
    watch: {
      one: "{count} reading above typical workshop comfort bands.",
      other: "{count} readings above typical workshop comfort bands.",
    },
    kinds: {
      co2: "CO₂",
      pm25: "PM2.5",
      voc: "VOC",
      pressure: "Barometric pressure",
    },
  },
  battery: {
    title: "Battery trend",
    subtitle:
      "Decline from recent device battery samples. Days left assume the drain rate of the last 7 days continues.",
    daysRemaining: {
      one: "~{count} days remaining at this rate",
      other: "~{count} days remaining at this rate",
    },
    chartTitle: "Battery % over recent samples",
    dropped: "Battery dropped {drop}% since {date} ({from}% → {to}%).",
    drainLast: "At this drain rate the pack may last {days}.",
    aboutOneDay: "~1 day",
    aboutDays: "~{count} days",
  },
  rssi: {
    title: "Signal strength",
    subtitle:
      "Wi-Fi signal each device last reported, in dBm (closer to 0 is stronger). Weak links drop readings first.",
    quality: {
      strong: "strong",
      good: "good",
      fair: "fair",
      weak: "weak",
    },
    samples: " · {count} samples",
    chartTitle: "RSSI over recent samples",
    trendHintHtml: "Trend appears after a few push/pull readings include <code>rssi</code>.",
  },
  energy: {
    title: "Power draw",
    subtitle: "{label}: heater / load proxy from energy sensor.",
    stats: "Avg {avg} W · ~{kwh} kWh over samples · {age}",
    coolingLowPower:
      "Space cooling ~{rate}{unit}/h while power is low. heater may be off or undersized.",
    loadActive: "Load active (~{watts} W) while space is warming.",
  },
  claimsPack: {
    title: "Winter documentation",
    body: "You have saved history: generate a verifiable claims pack with freeze hours, device tables, and alert timeline before you need it for insurance or a dispute.",
    generate: "Generate claims pack",
    included: "What's included",
  },
  door: {
    title: "Doors",
    subtitle: "Openings and how they affect the space's temperature.",
    recentTitle: "Recent openings",
    openNow: "open now",
    none: "No door openings recorded yet.",
    viewAll: "See all in History → Doors",
    /** {freezing} is "32°F" or "0°C"; the index is in degrees of the display unit. */
    coldAirHelp: "Cold-air index = minutes open × degrees below {freezing} outside.",
  },
  chart: {
    expand: "Expand",
    close: "Close",
    closeExpanded: "Close expanded chart",
    summaryItem: "{label}: now {value}{unit}, lowest {min}{unit}",
  },
  /** formatDurationMs in src/lib/doorDuration.ts */
  duration: {
    seconds: "{count} s",
    minutes: "{count} min",
    hoursMinutes: "{hours}h {minutes}m",
    hours: "{hours}h",
  },
  /** Short relative ages (same rules as src/lib/relativeTime.ts). */
  age: {
    never: "never",
    justNow: "just now",
    minutesAgo: "{count}m ago",
    hoursAgo: "{count}h ago",
    daysAgo: "{count}d ago",
  },
  /** Callouts built in src/lib/overviewExtras.ts ({unit}: display unit; rates are differences) */
  summaries: {
    doorOpenNow: "Door open now",
    doorOpenFalling: "{labels}: space falling ~{rate}{unit}/h while open.",
    doorStillOpen: "{labels} still open ({duration}).",
    doorVsTemp: "Door vs temperature",
    doorVsTempDetail: "Doors open ~{minutes} min in 24h; space cooled ~{rate}{unit}/h recently.",
    coldAir: "Cold air admitted",
    coldAirDetail:
      "Doors open ~{minutes} min with outdoor {outdoor}{unit} (cold-air index ~{index}).",
    doorActivity: "Door activity",
    doorActivityDetail: "About {minutes} minutes open in the last 24 hours.",
    powerOffNow: "Power off now",
    powerOffFalling: "{labels} Off: space falling ~{rate}{unit}/h.",
    powerOffCurrently: "{labels} currently Off.",
    powerOffVsTemp: "Power off vs temperature",
    powerOffVsTempDetail:
      "Circuits Off ~{minutes} min in 24h; space cooled ~{rate}{unit}/h (outdoor {outdoor}{unit}).",
    motionDetected: "Motion detected",
    motionActiveNow: "{labels} active now.",
    recentActivity: "Recent activity",
    recentActivityDetail:
      "Motion sensors active ~{minutes} min in the last 24 hours: useful when correlating door opens.",
    quietSpace: "Quiet space",
    quietSpaceDetail: "Little motion in the last 24 hours: empty garages stay colder overnight.",
    feedLastSeen: "Last seen {age}",
    feedSensors: { one: "{count} sensor(s)", other: "{count} sensor(s)" },
  },
  /** src/lib/thermostatCorrelation.ts */
  thermostat: {
    hints: {
      notConfigured:
        "Thermostat readings aren’t available on this site. Earlier readings stay in your history, and you can disconnect the thermostat under Dashboard → Devices.",
      nestNetwork: "Could not reach Google Nest, try again in a minute.",
      sdmDisabledUrl: "Enable the Smart Device Management API in Google Cloud, then refresh: {url}",
      sdmDisabled:
        "Enable the Smart Device Management API in the Google Cloud project that owns your Nest OAuth client.",
      nestAuth: "Nest authorization may have expired, try Disconnect, then Connect again.",
      nestError: "Nest returned an error, try again or reconnect.",
      noToken: "Reconnect your thermostat to restore access.",
      ecobeeNetwork: "Could not reach Ecobee, try again in a minute.",
      ecobeeError: "Could not reach Ecobee, try again or reconnect.",
    },
    /** HVAC modes by lowercase provider value; unknown modes are shown capitalized. */
    modes: {
      heat: "Heat",
      cool: "Cool",
      off: "Off",
      heatcool: "Heatcool",
      auto: "Auto",
      auxheatonly: "Auxheatonly",
      eco: "Eco",
    },
    setpoint: "set {temp}{unit}",
    annotation: {
      house: "House thermostat: {temp}°F",
      setTo: "set to {temp}°F",
      /** By lowercase provider mode. Mode only: never say the furnace or AC is running. */
      inMode: {
        heat: "in heat mode",
        cool: "in cool mode",
        off: "turned off",
        heatcool: "in heat/cool mode",
        auto: "in auto mode",
        auxheatonly: "in auxiliary heat mode",
        eco: "in eco mode",
      },
      sentence:
        "{parts} -- this alert is from an unconditioned space and is expected to run colder.",
      separator: ", ",
    },
  },
};

export type OverviewInsightsMessages = typeof en;
export default en;
