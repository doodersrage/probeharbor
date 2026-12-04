export type CompareGuide = {
  slug: string;
  path: string;
  title: string;
  /** <title> tag, phrased the way people search ("<product> alternative"). Falls back to title. */
  seoTitle?: string;
  headline: string;
  description: string;
  competitor: string;
  summary: string;
  lede: string;
  /** Optional Creative Commons atmosphere photo. */
  photoId?: import("./aboutPhotos").AboutPhotoId;
  whenProbeHarbor: string[];
  /** Shown near the top as "Buy {competitor} instead if…": who should not build anything. */
  whenOther: string[];
  /** How to build the DIY version for this comparison's use case. */
  diySteps?: string[];
  /** Where ProbeHarbor is weaker than the competitor, stated plainly. */
  limitations?: string[];
  rows: Array<{ capability: string; probeharbor: string; other: string }>;
  faqs: Array<{ question: string; answer: string }>;
  /** Where competitor facts came from, and when they were last checked. */
  sources?: { checkedOn: string; links: Array<{ label: string; url: string }> };
};

export const compareGuides: CompareGuide[] = [
  {
    slug: "diy-mqtt",
    path: "/compare/diy-mqtt",
    title: "ProbeHarbor vs DIY MQTT",
    seoTitle: "MQTT freeze alerts: self-hosted Node-RED or a hosted layer",
    headline: "DIY MQTT freeze alerts: self-hosted Node-RED vs a hosted alert layer",
    description:
      "Running Mosquitto and Node-RED for freeze alerts? What a dependable self-hosted stack takes (auth, TLS, SMS) and how to forward MQTT to hosted alerts.",
    competitor: "DIY MQTT / Node-RED",
    summary:
      "A Mosquitto broker and Node-RED can freeze-alert a garage, and if you already run them securely they may be all you need. The work is at the edges: Mosquitto 2.0 auth and TLS, an email or Twilio node, and a box that stays up. ProbeHarbor can take the last mile: keep MQTT on your LAN and forward readings over HTTPS.",
    lede: "A DIY MQTT stack works: an ESP publishes to Mosquitto, Node-RED compares the reading with a threshold, and an email or SMS node sends the alert. Making it dependable is the hard part. Since Mosquitto 2.0 you must configure authentication before clients can connect, and Mosquitto warns that passwords travel in the clear without TLS. Node-RED's editor is unsecured by default. Email needs the node-red-node-email add-on, SMS means a Twilio account (about $0.0083 per US message plus $1.15 a month for a number, before carrier fees), and the box running it all has to stay up. ProbeHarbor can be the off-site alert layer: keep MQTT local, forward readings to /api/ingest/mqtt, and let it send email, chat, and SMS alerts, plus an outage alert when your box goes quiet.",
    photoId: "ethernet-cable",
    whenProbeHarbor: [
      "You want freeze and leak SMS/email/push without wiring Twilio yourself",
      "Household members need access without VPN to your Pi",
      "You still use ESP/Arduino. HTTPS ingest or MQTT→HTTP bridge",
    ],
    whenOther: [
      "You already run Mosquitto with authentication and TLS, and Node-RED with adminAuth, and enjoy maintaining them",
      "Every automation must stay on your LAN with no cloud dependency",
      "You only need email, or a few SMS a month through your own Twilio account",
      "You need custom industrial protocols ProbeHarbor does not speak",
    ],
    diySteps: [
      "Keep your broker and flows. Create a free ProbeHarbor account and a push device under Dashboard → Devices, and copy its device key.",
      'Import the ready-made <a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>Node-RED flow</a> or follow the <a class="text-link" href="/about/mqtt-bridge">MQTT bridge recipe</a>. It subscribes to a topic, sends at most one reading a minute, and posts it to <code>/api/ingest/mqtt</code> with your device key.',
      'If your sensors publish Celsius or their own field names, map them in a function node first; the <a class="text-link" href="/integrations/node-red#your-topics">Node-RED guide</a> shows how.',
      "Under Dashboard → Alerts, set the freeze threshold and turn on the outage alert. If the Pi, broker, or Node-RED stops forwarding, ProbeHarbor notices the silence and tells you, which a stack cannot do for itself when it is the thing that is down.",
      "Keep local automations in Node-RED or Home Assistant; ProbeHarbor only needs the readings you forward.",
    ],
    limitations: [
      "Alerts depend on your internet connection and ProbeHarbor's service; a fully local stack keeps working when the internet is down.",
      "Readings leave your network. If they never may, stay self-hosted.",
      "The MQTT endpoint reads only the payload and ignores the topic: the device key decides which device a reading belongs to.",
      "SMS and webhook alerts need Pro ($10 a month), instead of paying Twilio per message.",
    ],
    rows: [
      {
        capability: "Broker / server upkeep",
        probeharbor: "Hosted (no Mosquitto to patch)",
        other: "You configure auth, TLS, and updates",
      },
      {
        capability: "Freeze and leak alerts",
        probeharbor: "Built-in channels + remaining-hours freeze clock",
        other: "Node-RED flow + email node or Twilio",
      },
      {
        capability: "SMS cost",
        probeharbor: "Included on Pro ($10/mo)",
        other: "Twilio: ~$0.0083 per US SMS + $1.15/mo number, plus carrier fees",
      },
      {
        capability: "Alert when your own stack is down",
        probeharbor: "Yes, outage alert sent from the cloud",
        other: "Needs a separate, external monitor",
      },
      {
        capability: "ESP ingest",
        probeharbor: "HTTPS device key or MQTT bridge",
        other: "MQTT topic design",
      },
      {
        capability: "History & CSV",
        probeharbor: "On paid plans",
        other: "Influx/Postgres you manage",
      },
      {
        capability: "Share with family",
        probeharbor: "Household invites",
        other: "VPN or reverse proxy",
      },
    ],
    faqs: [
      {
        question: "Can I keep MQTT and still use ProbeHarbor?",
        answer:
          "Yes. Keep Mosquitto or Home Assistant on your LAN for local automations and bridge selected topics over HTTPS ingest. ProbeHarbor is the off-site freeze/leak alerts and history layer.",
      },
      {
        question: "Do I need to run Twilio myself?",
        answer:
          "No. Push and chat channels are hosted on every plan, and SMS on Pro. DIY MQTT usually means wiring Twilio or email yourself and keeping that stack online.",
      },
      {
        question: "Where is the MQTT bridge recipe?",
        answer:
          "probeharbor.dev/about/mqtt-bridge and the HACS integration at probeharbor.dev/integrations/home-assistant.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "Mosquitto: authentication methods",
          url: "https://mosquitto.org/documentation/authentication-methods/",
        },
        {
          label: "Mosquitto: mosquitto.conf (passwords need TLS)",
          url: "https://mosquitto.org/man/mosquitto-conf-5.html",
        },
        {
          label: "Mosquitto: TLS certificates",
          url: "https://mosquitto.org/man/mosquitto-tls-7.html",
        },
        {
          label: "Node-RED: securing the editor",
          url: "https://nodered.org/docs/user-guide/runtime/securing-node-red",
        },
        {
          label: "node-red-node-email",
          url: "https://flows.nodered.org/node/node-red-node-email",
        },
        {
          label: "Twilio US SMS pricing",
          url: "https://www.twilio.com/en-us/sms/pricing/us",
        },
      ],
    },
  },
  {
    slug: "govee",
    path: "/compare/govee",
    title: "ProbeHarbor vs Govee",
    seoTitle: "DIY Govee alternative for garage freeze alerts",
    headline: "A DIY alternative to Govee for garage freeze alerts",
    description:
      "Govee sensors are cheap, with app alerts and no subscription. A $25 ESP32 pipe probe adds email, SMS, and outage alerts. Costs, build steps, and limits.",
    competitor: "Govee",
    summary:
      "Govee sensors are the cheap, easy choice when an app notification is enough: the Bluetooth H5075 is $27.99, with no subscription. A DIY ESP32 probe makes sense when you need alerts beyond the app, an alert when the sensor goes quiet, or a leak contact on the same account.",
    lede: "Govee makes inexpensive thermo-hygrometers. The Bluetooth-only H5075 is $27.99, and Wi‑Fi models like the H5179, or the R1 with its gateway, report while you are away, all with no subscription and up to two years of exportable data on some models. Alerts are app notifications when a reading leaves your range; the Govee pages we checked list no email or SMS. The DIY route is an ESP32 with a waterproof probe, about $25 in parts, reporting to ProbeHarbor, which can send email, chat-app, and SMS (Pro) alerts, plus an alert when the probe goes quiet.",
    photoId: "garage-workbench",
    whenProbeHarbor: [
      "You need alerts beyond the app: email, chat apps, SMS, or webhooks",
      "You want an alert when the sensor goes quiet, not only when it reads out of range",
      "You want leak contacts and freeze alerts on one account, shared with your household",
      "You want ESP, Pico, or Arduino probes you control, or several probes on one board",
    ],
    whenOther: [
      "An app notification is all you need, and you want the cheapest finished sensor: the H5075 is $27.99",
      "You run Home Assistant with Bluetooth coverage: its official Govee Bluetooth integration reads many Govee sensors locally",
      "You want up to two years of exportable history with no subscription (R1, H5179)",
      "You would rather not build or flash anything",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts.',
      'Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta), which sends your Wi‑Fi and device key over USB and confirms the first reading.',
      "Strap the probe to the coldest pipe in the garage and power the board from a USB supply somewhere dry.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert, so a dead board or a Wi‑Fi drop is reported too.",
      'Already have Govee sensors in Home Assistant? Push their readings into ProbeHarbor with <code>thermaltrace.push</code> (see the <a class="text-link" href="/integrations/home-assistant#push">Home Assistant guide</a>) to get the same alerts for them.',
    ],
    limitations: [
      "The board needs USB power; Govee sensors run for months on AA or AAA batteries.",
      "For one heated room, a Govee sensor costs about the same as a board, probe, and power supply, and needs no building.",
      "SMS and webhook alerts need Pro ($10 a month).",
      "You build it: a board, a probe, and about ten minutes with the web flasher.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "BYO ESP / Pico / Arduino",
        other: "Finished Bluetooth or Wi‑Fi sensors",
      },
      {
        capability: "Away-from-home readings",
        probeharbor: "Wi‑Fi straight to the internet",
        other: "Wi‑Fi models (H5179) or a gateway (R1); H5075 is Bluetooth only",
      },
      {
        capability: "Alert channels",
        probeharbor: "Email, push, chat apps free; SMS, webhooks on Pro; time-to-freeze estimate",
        other: "App notifications when out of range",
      },
      {
        capability: "Alert when the sensor goes quiet",
        probeharbor: "Yes, outage alert",
        other: "Not listed",
      },
      {
        capability: "Price",
        probeharbor: "About $25 in parts per probe; Free plan, Member $4/mo, Pro $10/mo",
        other: "H5075 $27.99; R1 listed at $49.99; no subscription",
      },
      {
        capability: "Data export",
        probeharbor: "CSV (Member+) and API (Pro)",
        other: "Export from the app; 2 years of stored data on some models",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Official HACS integration + push from HA",
        other: "Official Govee Bluetooth integration (local)",
      },
    ],
    faqs: [
      {
        question: "Is a DIY probe worth it over a Govee sensor?",
        answer:
          "For one heated room, usually not: a Govee sensor is cheap and needs no building. A DIY probe pays off when you need alerts beyond the app, an alert when the sensor goes quiet, a leak contact on the same account, or several probes on one board.",
      },
      {
        question: "Do Govee sensors alert you away from home?",
        answer:
          "Yes with a Wi‑Fi model such as the H5179, or through a gateway like the R1's. The Bluetooth-only H5075 needs your phone in range. Alerts are app notifications; the Govee pages we checked list no email or SMS.",
      },
      {
        question: "Do Govee sensors work with Home Assistant?",
        answer:
          "Yes. Home Assistant's official Govee Bluetooth integration reads many models locally, including the H5075 and H5179. From there you can push readings into ProbeHarbor with the thermaltrace.push service if you want its alerts.",
      },
      {
        question: "Which has better freeze alert channels?",
        answer:
          "ProbeHarbor: email, push, and chat apps on every plan, SMS and webhooks on Pro, an outage alert, and a time-to-freeze estimate. Govee sends app notifications.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "GoveeLife Smart Thermometer R1 (gateway + sensor)",
          url: "https://us.govee.com/products/goveelife-smart-thermometer-r1",
        },
        {
          label: "Govee Wi‑Fi Thermo-Hygrometer (H5179)",
          url: "https://us.govee.com/products/wi-fi-temperature-humidity-sensor",
        },
        {
          label: "Govee Bluetooth Hygrometer Thermometer (H5075)",
          url: "https://us.govee.com/products/govee-bluetooth-hygrometer-thermometer-h5075",
        },
        {
          label: "Home Assistant: Govee Bluetooth integration",
          url: "https://www.home-assistant.io/integrations/govee_ble/",
        },
      ],
    },
  },
  {
    slug: "tempest",
    path: "/compare/tempest",
    title: "ProbeHarbor vs Tempest",
    seoTitle: "Tempest weather station vs a DIY pipe freeze probe",
    headline: "Tempest weather station vs a DIY indoor freeze probe",
    description:
      "A Tempest measures yard weather, not the garage where pipes freeze. Pair it with a $25 ESP32 pipe probe: what each sees, build steps, and limits.",
    competitor: "WeatherFlow Tempest",
    summary:
      "Tempest shines at yard weather: wind, rain, lightning, and outdoor temperature, with no subscription. Pipe freeze risk lives indoors. A $25 ESP32 probe in the garage, crawlspace, or shop watches the plumbing; use both.",
    lede: "A Tempest on a pole tells you outdoor air, wind, rain, and lightning, with no subscription and a local UDP feed that Home Assistant can read. Pipes freeze where the water is, usually a garage, crawlspace, or shop the station never sees: Tempest's data has one air temperature, and it is outdoors. The DIY answer is an ESP32 with a waterproof probe by the plumbing, about $25 in parts, reporting to ProbeHarbor. Keep the Tempest for the weather.",
    photoId: "cold-weather-road",
    whenProbeHarbor: [
      "You need indoor / unheated-space probe temps for pipe risk",
      "Alerts should fire on space temperature, not only outdoor air",
      "You already have or want DIY sensors on Wi-Fi",
    ],
    whenOther: [
      "You want a solar-powered outdoor weather station: wind, rain, lightning, and forecasts, with no subscription",
      "You want a local weather feed in Home Assistant (the Tempest hub broadcasts UDP on your network)",
      "You do not have pipes in an unheated space",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts.',
      'Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta), which sends your Wi‑Fi and device key over USB and confirms the first reading.',
      "Put the probe on the coldest pipe in the garage or crawlspace, not outside: the Tempest already covers the yard.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert. On Member and up, the forecast freeze warning uses the forecast for your area to warn you before the cold arrives.",
      'Running Home Assistant? Its WeatherFlow integration reads the Tempest locally; push the outdoor temperature into ProbeHarbor with <code>thermaltrace.push</code> (see the <a class="text-link" href="/integrations/home-assistant#push">Home Assistant guide</a>) to see it beside the probe.',
    ],
    limitations: [
      "A DIY probe is not a weather station: no wind, rain, or lightning.",
      "The board needs USB power; the Tempest is solar powered.",
      "SMS and webhook alerts need Pro ($10 a month).",
      "You build it: a board, a probe, and about ten minutes with the web flasher.",
    ],
    rows: [
      {
        capability: "Primary job",
        probeharbor: "Indoor freeze / space monitoring",
        other: "Outdoor weather",
      },
      {
        capability: "Probe location",
        probeharbor: "Garage, crawlspace, closet",
        other: "Roof / yard",
      },
      {
        capability: "Freeze alerts on pipes",
        probeharbor: "Direct + hours-until-freeze clock",
        other: "Infer from outdoor only",
      },
      { capability: "DIY ESP ingest", probeharbor: "Yes", other: "N/A" },
      {
        capability: "Complements the other?",
        probeharbor: "Yes, use both",
        other: "Yes: outdoor context",
      },
    ],
    faqs: [
      {
        question: "Does Tempest replace an indoor freeze probe?",
        answer:
          "No. Tempest measures outdoor yard weather. Pipe freeze risk lives indoors (garage, crawlspace, shop). Use Tempest for outdoor context and ProbeHarbor for the probe by the plumbing.",
      },
      {
        question: "Can I use both Tempest and ProbeHarbor?",
        answer:
          "Yes. Many households keep Tempest for weather and ProbeHarbor for space temperature alerts where water actually sits.",
      },
      {
        question: "Will outdoor air alone catch a garage freeze?",
        answer:
          "Not reliably. Garages lag outdoor air and can freeze while the yard looks milder, or stay warmer while outdoor air plummets. Probe the space.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "Tempest UDP API (data fields)",
          url: "https://weatherflow.github.io/Tempest/api/udp/v171",
        },
        {
          label: "Tempest FAQ (solar power, hub)",
          url: "https://tempest.earth/?p=8282",
        },
        {
          label: "Home Assistant: WeatherFlow integration",
          url: "https://www.home-assistant.io/integrations/weatherflow/",
        },
      ],
    },
  },
  {
    slug: "nest",
    path: "/compare/nest",
    title: "ProbeHarbor vs Nest Thermostat",
    seoTitle: "Nest thermostat freeze alerts vs a DIY garage probe",
    headline: "Nest Safety Temperature vs a DIY freeze probe in the garage",
    description:
      "Nest's Safety Temperature protects the heated house. For an unheated garage, build a $25 ESP32 probe. What each covers, setup steps, and limits.",
    competitor: "Nest Thermostat",
    summary:
      "Nest's heating Safety Temperature, on by default, turns the heat on and notifies your phone when the house gets too cold. It can't watch a garage that drops below freezing. A $25 ESP32 probe can, and if you run Home Assistant you can show your Nest reading beside it.",
    lede: "A Nest thermostat already guards the heated part of the house. Its heating Safety Temperature is on by default: when the house cools to it, Nest turns the heat on, even if the thermostat is set to Off, and sends a notification to your phone. What it can't watch is an unheated garage, crawlspace, or shop. Nest Temperature Sensors are rated 32°F to 104°F for indoor use only, and Google says the notification is not sent while your Wi‑Fi is down. The DIY answer is an ESP32 with a waterproof probe on the garage pipe, about $25 in parts, reporting to ProbeHarbor. Keep the Safety Temperature on either way: it is what turns the heat on.",
    photoId: "crawlspace",
    whenProbeHarbor: [
      "You have a garage, crawlspace, or shop outside the heated house, where Nest has no rated sensor",
      "You want an alert from the pipe itself, by email, chat apps, or SMS, not only a phone notification",
      "You want to hear about it when the probe goes quiet, even if your home Wi‑Fi is down",
      "You already have Nest in Home Assistant and want its reading beside the garage probe",
    ],
    whenOther: [
      "All your pipes are inside the heated house: the Safety Temperature already turns the heat on and notifies your phone, at no extra cost",
      "The room you want to watch stays above freezing and is within about 50 feet of the thermostat, so a Nest Temperature Sensor can cover it",
      "A phone notification is enough and you don't need email, chat, or SMS alerts",
      "You want something that turns the heat on, not just an alarm",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts. Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta).',
      "Strap the probe to the coldest pipe in the garage or crawlspace and power the board from a USB supply somewhere dry.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert. It is sent from ProbeHarbor's servers when the probe stops reporting, so it reaches your phone even when your home Wi‑Fi is down.",
      'To see the house beside the garage, add Nest to Home Assistant with its Nest integration (you register for Google Device Access yourself: a one-time US$5 fee). Then push the thermostat\'s temperature into ProbeHarbor with <code>thermaltrace.push</code> and pick it as the indoor reference under Dashboard → Devices → Thermostat; the <a class="text-link" href="/integrations/home-assistant#indoor-temperature">Home Assistant guide</a> has the YAML. It appears on Overview and History; freeze alerts don\'t include it.',
      "Leave Nest's heating Safety Temperature on. ProbeHarbor only alerts; Nest is what turns the heat on.",
    ],
    limitations: [
      "ProbeHarbor can't turn the heat on. It tells you; Nest acts.",
      "Seeing the Nest reading needs Home Assistant and your own Google Device Access registration (US$5, one time).",
      "SMS alerts are on Pro. Email and chat-app alerts for the probe are free.",
      "The board needs USB power. In a power cut it stops reporting; ProbeHarbor sends the outage alert, but readings stop until power returns unless you add a USB battery pack.",
      "You build and place the probe yourself; a Nest is installed once.",
    ],
    rows: [
      {
        capability: "Primary job",
        probeharbor: "Freeze and leak alerts for any space",
        other: "Heating and cooling control for the house",
      },
      {
        capability: "Low-temperature alert",
        probeharbor: "Your threshold, by email, push, or chat apps; SMS on Pro",
        other: "Safety Temperature: turns the heat on and notifies your phone; on by default",
      },
      {
        capability: "Unheated garage below freezing",
        probeharbor: "Waterproof probe rated −67°F to 257°F",
        other: "Nest Temperature Sensor rated 32–104°F, indoor use only",
      },
      {
        capability: "Alert while home Wi‑Fi is down",
        probeharbor: "Outage alert sent from the cloud when the probe goes quiet",
        other: "No; Google says the notification is not sent",
      },
      {
        capability: "Turns the heat on",
        probeharbor: "No",
        other: "Yes, even when set to Off",
      },
      {
        capability: "Leak sensing",
        probeharbor: "Yes, leak contacts",
        other: "Not listed",
      },
      {
        capability: "House reading beside the probe",
        probeharbor: "Via Home Assistant, on Overview and History",
        other: "N/A",
      },
      {
        capability: "Developer API",
        probeharbor: "HTTP ingest on every plan; API keys on Pro",
        other: "Device Access: US$5 one-time; sensors not exposed",
      },
    ],
    faqs: [
      {
        question: "Does a Nest thermostat send freeze alerts?",
        answer:
          "Yes, for the house. The heating Safety Temperature is on by default: when the house cools to it, Nest turns the heat on, even if set to Off, and sends a notification to your phone. It measures where the thermostat or a Nest Temperature Sensor is, not an unheated garage.",
      },
      {
        question: "Can I put a Nest Temperature Sensor in the garage?",
        answer:
          "Google rates it for 32°F to 104°F and indoor use only, with a Bluetooth range of about 50 feet, so a garage that freezes is outside its rating. And when a sensor is active, Nest heats the house according to that sensor's temperature, which is not what you want from a garage.",
      },
      {
        question: "Will Nest warn me if the Wi‑Fi goes out?",
        answer:
          "Google says that if your Wi‑Fi is down when the Safety Temperature is reached, you won't get the notification, though the thermostat keeps heating. ProbeHarbor's outage alert is sent from its servers when a probe stops reporting, so it reaches your phone over mobile data.",
      },
      {
        question: "Can ProbeHarbor show my Nest reading?",
        answer:
          "Through Home Assistant. Add Nest to Home Assistant (you register for Google Device Access yourself, US$5 once), push the thermostat's temperature with the thermaltrace.push service, and choose it as the indoor reference. It appears on Overview and History next to the garage probe; freeze alerts don't include it.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "Google Nest: Safety Temperatures",
          url: "https://support.google.com/googlenest/answer/9249790?hl=en",
        },
        {
          label: "Google Home: Nest notification settings",
          url: "https://support.google.com/googlehome/answer/9244826?hl=en",
        },
        {
          label: "Google Home: Nest Temperature Sensor",
          url: "https://support.google.com/googlehome/answer/9248154?hl=en",
        },
        {
          label: "Nest Temperature Sensor specifications",
          url: "https://store.google.com/us/product/nest_temperature_sensor_specs",
        },
        {
          label: "Device Access: supported devices",
          url: "https://developers.google.com/nest/device-access/supported-devices",
        },
        {
          label: "Device Access: registration fee",
          url: "https://developers.google.com/nest/device-access/get-started",
        },
      ],
    },
  },
  {
    slug: "ecobee",
    path: "/compare/ecobee",
    title: "ProbeHarbor vs Ecobee Thermostat",
    seoTitle: "Ecobee low-temp alerts vs a DIY garage freeze probe",
    headline: "Ecobee cold-temperature alerts vs a DIY freeze probe in the garage",
    description:
      "Ecobee alerts on cold in the house and its SmartSensor rooms. For an unheated garage, build a $25 ESP32 probe. What each covers, setup steps, and limits.",
    competitor: "Ecobee Thermostat",
    summary:
      "Ecobee thermostats have a cold temperature alert, and SmartSensors extend readings to other indoor rooms within 60 feet. Neither is meant for a garage that freezes. A $25 ESP32 probe is, and if you run Home Assistant you can show the ecobee's reading beside it.",
    lede: "An ecobee covers the house better than people expect. Its settings include a cold temperature alert at a threshold you choose, and ecobee says its app notifies you of sudden temperature drops that could freeze or burst pipes. SmartSensors add temperature and occupancy readings in other rooms, up to 60 feet away over 915 MHz radio. They are for indoor use only, though, and ecobee publishes no operating range for cold spaces. For a detached garage, crawlspace, or shop that drops below freezing, the DIY answer is an ESP32 with a waterproof probe on the pipe, about $25 in parts, reporting to ProbeHarbor.",
    photoId: "basement-pex-pipes",
    whenProbeHarbor: [
      "You have a detached garage, crawlspace, or shop that drops below freezing, where SmartSensors aren't rated to go",
      "You want the reading at the pipe, not the air in a room",
      "You want alerts by email, chat apps, or SMS, plus an alert when the probe goes quiet",
      "You want leak contacts and freeze alerts on the same account",
    ],
    whenOther: [
      "You want a low-temperature alert for the house itself: the ecobee's cold temperature alert covers that",
      "The rooms you worry about are heated and within 60 feet of the thermostat, so SmartSensors can cover them, with occupancy as a bonus",
      "You already use ecobee Smart Security with door sensors and want it all in one app (plans start at $5 a month)",
      "You want something that runs the heating, not just an alarm",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts. Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta).',
      "Mount the probe on the coldest pipe in the garage or crawlspace: the outdoor-side job that indoor-only SmartSensors can't do.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert, which ProbeHarbor's servers send when the probe stops reporting.",
      'To see the house beside the garage, add ecobee to Home Assistant; its ecobee integration signs in with your ecobee.com account, no developer key needed. Then push the thermostat\'s temperature with <code>thermaltrace.push</code> and pick it as the indoor reference under Dashboard → Devices → Thermostat; the <a class="text-link" href="/integrations/home-assistant#indoor-temperature">Home Assistant guide</a> has the YAML. It appears on Overview and History; freeze alerts don\'t include it.',
      "Keep the ecobee's own cold temperature alert on for the house.",
    ],
    limitations: [
      "ProbeHarbor can't run your heating; the ecobee does.",
      "Seeing the ecobee reading needs Home Assistant, and it shows on Overview and History, not in freeze alerts.",
      "ProbeHarbor shows one indoor reference reading, not every SmartSensor.",
      "The board needs USB power. In a power cut it stops reporting; ProbeHarbor sends the outage alert, but readings stop until power returns unless you add a USB battery pack.",
      "You build and place the probe yourself; SmartSensors pair with the thermostat out of the box.",
    ],
    rows: [
      {
        capability: "Primary job",
        probeharbor: "Freeze and leak alerts for any space",
        other: "Heating and cooling control for the house",
      },
      {
        capability: "Low-temperature alert",
        probeharbor: "Your threshold, by email, push, or chat apps; SMS on Pro",
        other: "Configurable cold temperature alert; app warns of sudden drops",
      },
      {
        capability: "Remote sensors",
        probeharbor: "Waterproof probes rated −67°F to 257°F, anywhere with Wi‑Fi",
        other: "SmartSensor: 915 MHz, up to 60 ft, indoor use only",
      },
      {
        capability: "Occupancy sensing",
        probeharbor: "No",
        other: "Yes, in SmartSensors",
      },
      {
        capability: "Runs the heating",
        probeharbor: "No",
        other: "Yes",
      },
      {
        capability: "Leak sensing",
        probeharbor: "Yes, leak contacts",
        other: "Not listed",
      },
      {
        capability: "House reading beside the probe",
        probeharbor: "Via Home Assistant, on Overview and History",
        other: "N/A",
      },
      {
        capability: "Developer API",
        probeharbor: "HTTP ingest on every plan; API keys on Pro",
        other: "Not accepting new developer registrations",
      },
    ],
    faqs: [
      {
        question: "Does an ecobee send freeze alerts?",
        answer:
          "For the house, yes. ecobee's settings include a cold temperature alert at a threshold you set, and ecobee says its app notifies you of sudden temperature drops that could freeze pipes. It does not see an unheated garage unless a sensor is there, and SmartSensors are for indoor use only.",
      },
      {
        question: "Can I put an ecobee SmartSensor in the garage?",
        answer:
          "ecobee says SmartSensors are for indoor use only and should be within 60 feet of the thermostat. It publishes a storage range (−31°F to 113°F) but no operating range, so a garage that freezes is outside what ecobee documents.",
      },
      {
        question: "Can ProbeHarbor show my ecobee reading?",
        answer:
          "Through Home Assistant. Its ecobee integration signs in with your ecobee.com account (no developer key since Home Assistant 2026.3); push the reading with the thermaltrace.push service and choose it as the indoor reference. It appears on Overview and History next to the garage probe; freeze alerts don't include it.",
      },
      {
        question: "Should I replace my ecobee with ProbeHarbor?",
        answer:
          "No. The ecobee runs your heating and watches the house; ProbeHarbor watches the unheated space. Use both.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "ecobee SmartSensor (range, radio, alerts)",
          url: "https://www.ecobee.com/en-us/sensors/smart-temperature-occupancy-sensor/",
        },
        {
          label: "ecobee API: thermostat Settings (cold temperature alert)",
          url: "https://www.ecobee.com/home/developer/api/documentation/v1/objects/Settings.shtml",
        },
        {
          label: "ecobee developers (registration status)",
          url: "https://www.ecobee.com/en-us/developers/",
        },
        {
          label: "ecobee Smart Security plans",
          url: "https://www.ecobee.com/en-us/smart-security/",
        },
        {
          label: "Home Assistant: ecobee integration",
          url: "https://www.home-assistant.io/integrations/ecobee/",
        },
      ],
    },
  },
  {
    slug: "tempstick",
    path: "/compare/tempstick",
    title: "ProbeHarbor vs TempStick",
    seoTitle: "DIY Temp Stick alternative: an ESP32 freeze alarm",
    headline: "A DIY alternative to Temp Stick: build an ESP32 freeze alarm",
    description:
      "Build a Temp Stick-style freeze alarm from a $25 ESP32 and pipe probe, or buy the $149 Temp Stick. Steps, costs, limits, and who should just buy.",
    competitor: "Temp Stick",
    summary:
      "If you can plug in a board and run a browser flasher, an ESP32 with a waterproof probe does the Temp Stick's job for about $25 in parts per spot. If you can't, or want free SMS with no setup, buy the Temp Stick.",
    lede: "Temp Stick sells finished Wi‑Fi sensors: $149 for the standard model or about $199 for the PRO with a pipe clamp probe, with free text, email, and app alerts and no subscription. The DIY route is an ESP32 and a waterproof DS18B20 (about $25 in parts) that you install from the browser and that reports to ProbeHarbor, which sends the alerts: email and chat apps on the free plan, SMS on Pro. It pays off when you want several probes, a leak contact, or readings in Home Assistant. For one sensor with free SMS, the Temp Stick is simpler.",
    photoId: "frozen-thermometer",
    whenProbeHarbor: [
      "You want probes in several spots (pipes, door side, crawlspace) without buying a $149+ sensor for each",
      "You want wet/dry leak contacts and freeze alerts on one account",
      "You already run Home Assistant, ESPHome, or MQTT and want readings to flow both ways",
      "You want forecast freeze warnings, a time-to-freeze estimate, or software whose source you can inspect",
    ],
    whenOther: [
      "You want a finished sensor with no wiring, flashing, or setup beyond Wi‑Fi",
      "There is no outlet where the sensor goes: Temp Stick runs a year or more on two AA lithium batteries",
      "You want free SMS alerts with no subscription",
      "You want Wi‑Fi-loss alerts, and power-outage alerts on the PRO, without setting anything up",
    ],
    diySteps: [
      'Buy an ESP32 board, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all. The <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> page lists exact parts.',
      "Wire the probe: power to 3.3V, ground to GND, data to GPIO 4, with the resistor between data and 3.3V.",
      'Create a free account and a push device under Dashboard → Devices. Then install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta), which sends your Wi‑Fi and device key over USB and confirms the first reading.',
      "Strap the probe tip to the coldest pipe run, under the insulation if there is any, and keep the board somewhere drier and warmer than the probe.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert, so a dead board or a Wi‑Fi drop is reported too.",
    ],
    limitations: [
      "You build it: a board, a probe, a USB power supply, and about ten minutes with the web flasher. A Temp Stick works out of the box.",
      "The board needs USB power. A Temp Stick runs on batteries where there is no outlet.",
      "SMS alerts need Pro ($10 a month); Temp Stick's are free.",
      "When the power goes out, a USB-powered board goes quiet with it. ProbeHarbor reports the silence, but you need a USB battery pack or UPS to keep readings coming.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 or DHT22",
        other: "Finished battery or AC sensor",
      },
      {
        capability: "Up-front cost",
        probeharbor: "About $25 in parts per probe",
        other: "$149 standard; about $199 PRO with pipe clamp",
      },
      {
        capability: "Ongoing cost",
        probeharbor: "Free plan; Member $4/mo; Pro $10/mo for SMS",
        other: "None",
      },
      {
        capability: "Pipe-mounted probe",
        probeharbor: "Yes (waterproof DS18B20 on the pipe)",
        other: "Yes on PRO (pipe clamp)",
      },
      {
        capability: "Leak / flood contacts",
        probeharbor: "Yes, alert automatically when wet",
        other: "Not listed on the pipe-clamp model",
      },
      {
        capability: "Alert channels",
        probeharbor: "Email, push, chat apps free; SMS, webhooks on Pro",
        other: "SMS, email, app, all free",
      },
      {
        capability: "Sharing and data",
        probeharbor: "Household invites, CSV (Member+), API (Pro)",
        other: "Up to 10 alert contacts, CSV export, public API",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Official HACS integration + push from HA",
        other: "Via their API",
      },
      {
        capability: "Forecast warnings",
        probeharbor: "Forecast freeze (Member+), NWS alerts (Pro)",
        other: "Not listed; threshold alerts",
      },
    ],
    faqs: [
      {
        question: "Is Temp Stick easier to set up than ProbeHarbor?",
        answer:
          "Yes. A Temp Stick joins Wi‑Fi and works through its app. ProbeHarbor needs an ESP32 or similar board flashed with a pre-filled sketch, or an existing Home Assistant, ESPHome, or MQTT setup.",
      },
      {
        question: "Which is cheaper?",
        answer:
          "For one sensor with SMS, Temp Stick: $149–209 once versus about $25 in parts plus $100/year for ProbeHarbor Pro. For several zones or email-only alerts, ProbeHarbor: three probes cost about $75 in parts and the Free plan includes email alerts, versus $447+ for three Temp Sticks.",
      },
      {
        question: "Does Temp Stick charge a subscription?",
        answer:
          "No. Temp Stick says monitoring, data logging, and text, email, and app alerts are free for the life of the sensor.",
      },
      {
        question: "Can ProbeHarbor watch an empty cabin like a Temp Stick?",
        answer:
          "Yes, if the cabin has Wi‑Fi and power for an ESP32. Put a waterproof probe on the coldest pipe, add a leak contact if you like, and choose email alerts (free) or SMS (Pro).",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "Temp Stick Wi‑Fi sensor ($149)",
          url: "https://tempstick.com/product/tempstick-wifi-temperature-humidity-sensor/",
        },
        {
          label: "Temp Stick PRO with pipe clamp",
          url: "https://tempstick.com/product/temp-stick-pro-for-frozen-pipe-prevention/",
        },
        {
          label: "Temp Stick common questions (fees, contacts, export, API)",
          url: "https://tempstick.com/common-questions/",
        },
      ],
    },
  },
  {
    slug: "yolink",
    path: "/compare/yolink",
    title: "ProbeHarbor vs YoLink",
    seoTitle: "DIY YoLink alternative for pipe freeze alerts",
    headline: "A DIY alternative to YoLink for pipe freeze alerts",
    description:
      "YoLink's $59.99 hub kit is cheap and finished, but its room sensor is rated only to 14°F. Compare a $25 ESP32 pipe probe: costs, build steps, limits.",
    competitor: "YoLink",
    summary:
      "YoLink is the cheaper, easier choice for finished sensors: a hub-and-sensor kit is $59.99, and the hub's radio reaches outbuildings. Its YS8003 room sensor is rated only down to 14°F, though, so for a pipe in a freezing space you want YoLink's YS8004 probe or a DIY ESP32 probe.",
    lede: "YoLink sells a starter kit, the YS1603 hub plus a YS8003 sensor, for $59.99, and the hub's radio reaches up to a quarter mile in the open, which suits detached garages and outbuildings. Mind the model, though: YoLink rates the YS8003 for 14°F to 122°F in indoor, dry locations. For freezing spaces it sells the YS8004, with a wired probe rated −40°F to 221°F, for $35.49. Push and email alerts are free; SMS is limited unless you add a paid plan. The DIY route is an ESP32 with a waterproof probe on the pipe, about $25 in parts, posting straight to ProbeHarbor with no hub.",
    whenProbeHarbor: [
      "You want a probe on the pipe and no proprietary hub: the board posts straight to the internet",
      "You already run Home Assistant, ESPHome, or MQTT and want one more destination, not another hub",
      "You want source-available software and an HTTP API any board can post to",
      "You want forecast freeze warnings and a time-to-freeze estimate alongside threshold alerts",
    ],
    whenOther: [
      "You want finished battery sensors with no wiring or flashing, and a hub is fine",
      "The space is far from your Wi‑Fi: the YoLink hub's radio reaches up to a quarter mile in the open",
      "You want YoLink's other devices (leak sensors, valves, sirens) in one app, with a built-in Home Assistant integration",
      "There is no outlet where the sensor goes",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts.',
      'Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta). The board joins your Wi‑Fi and reports to ProbeHarbor directly, with no hub.',
      "Strap the probe to the coldest pipe and power the board from a USB supply somewhere dry. One board can carry several probes on the same wire.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert, so a dead board or a Wi‑Fi drop is reported too.",
    ],
    limitations: [
      "YoLink sensors run on batteries, and its hub radio reaches outbuildings your Wi‑Fi may not. The ESP32 needs USB power and Wi‑Fi where it sits.",
      "A finished YoLink kit is quicker to set up than building a probe.",
      "For a cheap room sensor in a heated space, a $21.99 YS8003 costs less than building one.",
      "SMS and webhook alerts need Pro ($10 a month).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 or DHT22",
        other: "Finished battery sensors; YoLink hub required",
      },
      {
        capability: "Up-front cost",
        probeharbor: "About $25 in parts per probe",
        other: "$59.99 hub-and-sensor kit; YS8004 probe sensor $35.49",
      },
      {
        capability: "Ongoing cost",
        probeharbor: "Free plan; Member $4/mo; Pro $10/mo for SMS",
        other: "Push and email free; SMS limited without a paid plan",
      },
      {
        capability: "Rated temperature range",
        probeharbor: "DS18B20 probe: −67°F to 257°F",
        other: "YS8003: 14°F to 122°F, indoor; YS8004 probe: −40°F to 221°F",
      },
      {
        capability: "Pipe-mounted probe",
        probeharbor: "Yes (waterproof DS18B20 on the pipe)",
        other: "Yes, with the YS8004 (3.3 ft cable)",
      },
      {
        capability: "Distance from your router",
        probeharbor: "Needs Wi‑Fi or Ethernet at the board",
        other: "Hub radio up to ¼ mile in the open",
      },
      {
        capability: "Alert channels",
        probeharbor: "Email, push, chat apps free; SMS, webhooks on Pro",
        other: "Push and email; SMS limited or paid",
      },
      {
        capability: "Data export",
        probeharbor: "CSV (Member+), API (Pro)",
        other: "Export from the app",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Official HACS integration + push from HA",
        other: "Built-in integration (cloud push)",
      },
    ],
    faqs: [
      {
        question: "Is YoLink cheaper than ProbeHarbor?",
        answer:
          "For finished sensors, usually yes. The hub-and-sensor kit is $59.99 and extra YS8003 sensors are $21.99. A ProbeHarbor probe costs about $25 in parts and the Free plan includes email alerts, but you build it, and SMS needs Pro.",
      },
      {
        question: "Does YoLink need a hub?",
        answer:
          "Yes. YoLink sensors talk to a YoLink hub, which connects to your network. ProbeHarbor devices post straight to the internet over Wi‑Fi, Ethernet, or cellular with no hub.",
      },
      {
        question: "Can YoLink sensors work in an unheated garage?",
        answer:
          "Pick the model. YoLink rates the YS8003 for 14°F to 122°F in indoor, dry locations, so a garage that gets colder is outside its range. The YS8004 has a wired probe rated −40°F to 221°F and is the one YoLink points to for freezers.",
      },
      {
        question: "Why build a ProbeHarbor probe instead of buying YoLink?",
        answer:
          "For openness more than hardware: no proprietary hub, several probes on one board, leak contacts on the same account, and source-available software that takes readings from any device that can send an HTTPS request.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "YoLink temperature sensor guide (kit and model prices)",
          url: "https://shop.yosmart.com/pages/temperature-humidity-guide",
        },
        {
          label: "YoLink YS8003 product support (manuals)",
          url: "https://shop.yosmart.com/pages/product-support?q=YS8003",
        },
        {
          label: "YoLink and Home Assistant",
          url: "https://shop.yosmart.com/pages/home-assistant",
        },
      ],
    },
  },
  {
    slug: "sensorpush",
    path: "/compare/sensorpush",
    title: "ProbeHarbor vs SensorPush",
    seoTitle: "DIY SensorPush alternative: Wi‑Fi freeze probe, no gateway",
    headline: "A DIY alternative to SensorPush for remote freeze alerts",
    description:
      "SensorPush needs a $79.99 G2 gateway for alerts away from home. A $25 ESP32 probe reports over Wi‑Fi on its own. Costs, build steps, and limits.",
    competitor: "SensorPush",
    summary:
      "SensorPush makes small, accurate Bluetooth sensors with no monthly fee, but alerts away from home need the $79.99 G2 Wi‑Fi Gateway. A DIY ESP32 probe reports over Wi‑Fi by itself for about $25 in parts; you build it, and SMS needs ProbeHarbor Pro.",
    lede: "SensorPush sensors are compact and accurate: the HT1 is $54.95 and the water-resistant HT.w is $69.99, both rated −40°F to 140°F with a year or more on a coin cell. They talk Bluetooth, so you need your phone in range or the $79.99 G2 Wi‑Fi Gateway, which adds cloud access, email alerts, and an API with no monthly fee. The DIY route starts from the other end: an ESP32 with a waterproof probe, about $25 in parts, reports over Wi‑Fi on its own to ProbeHarbor, where email and chat alerts are free and SMS is on Pro.",
    whenProbeHarbor: [
      "You want remote alerts without buying a gateway",
      "You want a waterproof probe on the pipe, or several probes from one board",
      "You want SMS, chat-app, or webhook alerts, or a leak contact on the same account",
      "You run Home Assistant, ESPHome, or MQTT and want readings to flow into it",
    ],
    whenOther: [
      "You want a small finished sensor that runs a year or more on a coin cell, with no outlet needed",
      "You want very accurate air temperature and humidity (±0.5°F typical on the HT1) for a humidor, instruments, or wine",
      "You will have several sensors in one area and are happy to buy one $79.99 gateway, with no monthly fee",
      "You are usually home, so Bluetooth range to your phone is enough",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts. Add a DHT22 if you also want humidity.',
      'Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta). It sends your Wi‑Fi and device key over USB, so the board reports to the internet with no gateway.',
      "Strap the probe to the coldest pipe and power the board from a USB supply somewhere dry.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert, so a dead board or a Wi‑Fi drop is reported too.",
    ],
    limitations: [
      "A DS18B20 is accurate to about ±1°F; the HT1 is better for air temperature, and the probe reads no humidity unless you add a DHT22.",
      "The board needs USB power; SensorPush sensors run on a coin cell where there is no outlet.",
      "SMS and webhook alerts need Pro ($10 a month).",
      "You build it: a board, a probe, and about ten minutes with the web flasher.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 or DHT22",
        other: "Finished Bluetooth sensor",
      },
      {
        capability: "Up-front cost",
        probeharbor: "About $25 in parts per probe",
        other: "$54.95 (HT1) or $69.99 (HT.w) per sensor",
      },
      {
        capability: "Alerts away from home",
        probeharbor: "Yes, sensors report over Wi‑Fi",
        other: "Needs the G2 Wi‑Fi Gateway ($79.99)",
      },
      {
        capability: "Ongoing cost",
        probeharbor: "Free plan; Member $4/mo; Pro $10/mo for SMS",
        other: "None; gateway cloud has no monthly fee",
      },
      {
        capability: "Rated for freezing spaces",
        probeharbor: "Yes (DS18B20 probe: −67°F to 257°F)",
        other: "Yes (−40°F to 140°F)",
      },
      {
        capability: "Alert channels",
        probeharbor: "Email, push, chat apps free; SMS, webhooks on Pro",
        other: "In-app and email; SMS not listed",
      },
      {
        capability: "Power",
        probeharbor: "USB power at the board",
        other: "Battery: over 1 year (HT1), over 2 years (HT.w)",
      },
      {
        capability: "API",
        probeharbor: "HTTP ingest on every plan; API keys on Pro",
        other: "API for the gateway cloud",
      },
    ],
    faqs: [
      {
        question: "Does SensorPush work without the gateway?",
        answer:
          "Yes, over Bluetooth when your phone is in range (SensorPush lists 325 feet line of sight). To see readings or get alerts when you are away, you need the G2 Wi‑Fi Gateway.",
      },
      {
        question: "Does SensorPush charge a subscription?",
        answer:
          "No. SensorPush says the cloud service included with the G2 Wi‑Fi Gateway has no monthly fee.",
      },
      {
        question: "Which costs less for remote freeze alerts?",
        answer:
          "For one sensor with remote alerts, SensorPush is $134.94 (HT1 plus gateway) once. A ProbeHarbor probe is about $25 in parts with free email alerts, or $100 a year more if you want SMS on Pro. Extra SensorPush sensors add $54.95 each; extra ProbeHarbor probes add about $25, or less if they share a board.",
      },
      {
        question: "Is SensorPush more accurate?",
        answer:
          "For air temperature, yes: SensorPush lists ±0.5°F typical for the HT1 against about ±1°F for a DS18B20. For a freeze alarm either is ample, since the alert threshold should sit a few degrees above 32°F anyway.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "SensorPush HT1 sensor ($54.95)",
          url: "https://www.sensorpush.com/products/p/ht1",
        },
        {
          label: "SensorPush HT.w water-resistant sensor ($69.99)",
          url: "https://www.sensorpush.com/products/p/ht-w",
        },
        {
          label: "SensorPush G2 Wi‑Fi Gateway ($79.99; cloud, alerts, API)",
          url: "https://www.sensorpush.com/products/p/g2-wifi-gateway",
        },
      ],
    },
  },
  {
    slug: "shelly",
    path: "/compare/shelly",
    title: "ProbeHarbor vs Shelly H&T",
    seoTitle: "Shelly H&T in a freezing garage? Build a DIY pipe probe",
    headline: "Shelly H&T Gen3 vs a DIY freeze probe for unheated spaces",
    description:
      "Shelly rates the H&T Gen3 for 32–105°F, so it isn't built for a garage that freezes. A $25 ESP32 pipe probe is. What each covers, build steps, and limits.",
    competitor: "Shelly H&T",
    summary:
      "The Shelly H&T Gen3 is a tidy Wi‑Fi room sensor with an e-paper display, MQTT, and webhooks, but Shelly rates it for 32°F to 105°F, which rules it out for spaces that actually freeze. A DIY ESP32 with a probe rated far below freezing, on the pipe, is built for that job.",
    lede: "The Shelly H&T Gen3 runs about a year on four AA batteries or from USB‑C, shows temperature and humidity on an e-paper display, and speaks Wi‑Fi, MQTT, and webhooks; Shelly Cloud can send push and email notifications when it goes offline or its battery runs low. It is a good sensor for a heated room. Shelly lists its operating range as 0°C to 40°C (32°F to 105°F) and 30–70% humidity, though, so an unheated garage or crawlspace in a cold snap is outside what it is rated for. The DIY answer is an ESP32 with a waterproof DS18B20 probe, rated to −67°F, on the pipe, reporting to ProbeHarbor. Shelly sensors in heated rooms can still feed ProbeHarbor through Home Assistant.",
    whenProbeHarbor: [
      "The space can drop below 32°F, which is outside the Shelly H&T's rated range",
      "You want the reading at the pipe, under the insulation, not the air in the room",
      "You want freeze, leak, and sensor-offline alerts and a forecast warning without building automations",
      "You want household members to receive alerts through household invites",
    ],
    whenOther: [
      "You are monitoring a heated room: a basement, utility room, or living space",
      "You want a finished battery sensor with a display and no wiring",
      "You already use Home Assistant or MQTT and will write the temperature automation yourself",
      "Offline and low-battery notifications from Shelly Cloud are enough",
    ],
    diySteps: [
      'Buy an ESP32, a waterproof DS18B20 probe, and a 4.7 kΩ resistor, about $25 in all; the <a class="text-link" href="/about/esp32-freeze-kit">ESP32 freeze kit</a> lists exact parts.',
      'Install the firmware from Chrome or Edge with the <a class="text-link" href="/flash">web flasher</a> (beta), which sends your Wi‑Fi and device key over USB and confirms the first reading.',
      "Strap the probe to the coldest pipe, under the insulation if there is any, and keep the board somewhere drier and warmer than the probe.",
      "Under Dashboard → Alerts, set a freeze threshold between 34°F and 38°F and turn on the outage alert, so a dead board or a Wi‑Fi drop is reported too.",
      'Keep your Shelly H&Ts in heated rooms. Home Assistant\'s Shelly integration reads them locally, and <code>thermaltrace.push</code> can send those readings to ProbeHarbor too (see the <a class="text-link" href="/integrations/home-assistant#push">Home Assistant guide</a>).',
    ],
    limitations: [
      "No display at the sensor: you read the probe in the app or dashboard.",
      "The board needs USB power; the H&T runs about a year on AA batteries.",
      "No humidity unless you add a DHT22; the H&T measures both.",
      "SMS and webhook alerts need Pro ($10 a month).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 or DHT22",
        other: "Finished Wi‑Fi sensor with e-paper display",
      },
      {
        capability: "Rated working temperature",
        probeharbor: "DS18B20 probe: −67°F to 257°F",
        other: "32°F to 105°F (0°C to 40°C)",
      },
      {
        capability: "Pipe-mounted probe",
        probeharbor: "Yes (waterproof DS18B20 on the pipe)",
        other: "No; measures air at the device",
      },
      {
        capability: "Power",
        probeharbor: "USB power at the board",
        other: "4 AA batteries (about 1 year) or USB‑C",
      },
      {
        capability: "Alerts",
        probeharbor: "Freeze threshold by email, push, chat apps; SMS on Pro; outage alert",
        other:
          "Shelly Cloud: offline and low-battery push or email; temperature thresholds via Actions",
      },
      {
        capability: "Local integrations",
        probeharbor: "Home Assistant (HACS), ESPHome, MQTT bridge",
        other: "MQTT and webhooks (URL actions); Home Assistant integration",
      },
      {
        capability: "Leak / flood contacts",
        probeharbor: "Yes, alert automatically when wet",
        other: "Not on this device",
      },
    ],
    faqs: [
      {
        question: "Can a Shelly H&T be used in an unheated garage?",
        answer:
          "Shelly lists the H&T Gen3's operating temperature as 0°C to 40°C (32°F to 105°F). A garage that drops below freezing is outside that range, so it is the wrong tool for a freeze alarm there.",
      },
      {
        question: "Does the Shelly H&T send temperature alerts?",
        answer:
          "Shelly Cloud has push and email toggles for offline, low battery, and device problems. Over- or under-temperature is set up as an Action that calls a web address when a threshold is crossed, and Shelly notes that Actions need an internet connection.",
      },
      {
        question: "Can a Shelly device send readings to ProbeHarbor?",
        answer:
          "Yes. The simplest route for an H&T is through Home Assistant, whose Shelly integration reads it locally, then the thermaltrace.push service. The ESPHome and Shelly recipes guide at probeharbor.dev/about/esphome-shelly-recipes covers posting directly from Shelly Plus and Gen2 modules.",
      },
    ],
    sources: {
      checkedOn: "December 2026",
      links: [
        {
          label: "Shelly H&T Gen3 specifications (Shelly knowledge base)",
          url: "https://kb.shelly.cloud/knowledge-base/shelly-h-t-gen3",
        },
        {
          label: "Shelly H&T Gen3 notifications and actions",
          url: "https://kb.shelly.cloud/knowledge-base/shelly-h-t-gen3-device-smart-control",
        },
        {
          label: "Home Assistant: Shelly integration",
          url: "https://www.home-assistant.io/integrations/shelly/",
        },
        {
          label: "Waterproof DS18B20 technical specs (Adafruit)",
          url: "https://www.adafruit.com/product/381",
        },
      ],
    },
  },
];

export function getCompareGuide(slug: string): CompareGuide | undefined {
  return compareGuides.find((g) => g.slug === slug);
}
