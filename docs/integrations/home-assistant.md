---
description: "Install the official ProbeHarbor HACS integration to bring garage and crawlspace temperature, humidity, and leak sensors into Home Assistant."
---

# Home Assistant

ProbeHarbor ships an **official [HACS custom integration](https://github.com/doodersrage/probeharbor-home-assistant)**. Product landing page: [probeharbor.dev/integrations/home-assistant](https://probeharbor.dev/integrations/home-assistant).

## HACS (recommended)

1. In Home Assistant, open HACS and search for **ProbeHarbor** (it is in the default HACS store; repository: `https://github.com/doodersrage/probeharbor-home-assistant`)
2. Select **Download**, then restart Home Assistant
3. Create a **family live** share link under Dashboard → Share (Free includes one; Pro adds history/metrics scopes)
4. Add integration → paste share token from `/share/YOUR_TOKEN`

Creates sensors and binary sensors automatically. Optional inbound webhook token + secret enable `thermaltrace.snooze`, `vacation`, `status`, etc. Optional ingest key enables `thermaltrace.push`.

Manual recipes (REST sensor, MQTT bridge) remain in [ingest/home-assistant](/ingest/home-assistant).

## Outbound alerts (ProbeHarbor → HA)

ProbeHarbor does **not** run MQTT inside Cloudflare Workers. For **alerts into HA**, use the outbound HTTPS webhook (Pro). Alert `kind` may include `runway` when remaining-hours time-to-freeze fires before the probe crosses threshold.

1. Enable **outbound webhook** in Dashboard → Alerts / Share  
2. Point it at HA: `https://<ha-host>/api/webhook/<id>`  
3. Import the blueprint from the repo  

**Blueprint:** [`public/ha/probeharbor_webhook.yaml`](https://github.com/doodersrage/probeharbor/blob/main/public/ha/probeharbor_webhook.yaml)
Also: [probeharbor.dev/ha/probeharbor_webhook.yaml](https://probeharbor.dev/ha/probeharbor_webhook.yaml)
(Legacy URLs under `/ha/garage_temp_*.yaml` 301 to these paths.)

### What the blueprint does

- Triggers on HA webhook POST  
- Creates a persistent notification with title/body/`kind`  
- Optionally republishes the JSON to an MQTT topic for local automations  

### Signature check

If you set a webhook secret in ProbeHarbor, verify `X-Signature` (HMAC-SHA256 hex of the raw body) in a HA template or intermediate proxy before trusting the event.

## Inbound (HA → ProbeHarbor)

Pro inbound tokens can snooze alerts, toggle vacation, or report status for the token's household (snooze and vacation hold that household's routine alerts for all its members, not their other households; see [Inbound snooze](/integrations/automation#inbound-snooze)). The HACS integration wraps `POST /api/inbound/{token}` with signing. See also [HTTP API](/api/) and [ingest/home-assistant](/ingest/home-assistant).

## Indoor temperature (Ecobee / any thermostat)

Ecobee and some other brands do not offer new developer OAuth keys. You can still show **house vs garage** context on ProbeHarbor:

1. In Home Assistant, expose your thermostat's current temperature (e.g. `climate.living_room` attribute `current_temperature`).
2. On a schedule (every 15 minutes), POST it to ProbeHarbor ingest — HACS `thermaltrace.push` or a REST command — as a normal `temperature` sensor (e.g. key `house_indoor`, label `Hallway`).
3. In ProbeHarbor: **Dashboard → Devices → Indoor reference** — pick that sensor.

Overview, heating insights, and history charts overlay the dashed **House** line. This is the route for Nest and ecobee: probeharbor.dev doesn't offer a direct thermostat connection. A self-hosted deployment with its own Nest keys can enable one ([operator setup](https://probeharbor.dev/about/thermostat-oauth)).

Before you add the automation:

- Set the ingest key: create a push device under Dashboard → Devices, copy its ingest key, and paste it into the ProbeHarbor integration's options in Home Assistant, in the field "Push device ingest key". Without it, the push fails with "Ingest key is not configured".
- Match the unit to Home Assistant: the example sends `unit: F`. If your Home Assistant shows temperatures in °C, use `unit: C`; ProbeHarbor converts it.

Example automation (YAML):

```yaml
automation:
  - alias: Push house temp to ProbeHarbor
    triggers:
      - trigger: time_pattern
        minutes: "/15"
    actions:
      - action: thermaltrace.push
        data:
          payload:
            sensors:
              - key: house_indoor
                kind: temperature
                value: "{{ state_attr('climate.living_room', 'current_temperature') | float }}"
                unit: F
```

Product page: [probeharbor.dev/integrations/home-assistant#indoor-temperature](https://probeharbor.dev/integrations/home-assistant#indoor-temperature)

## MQTT bridge

Keep Mosquitto on your LAN — mirror readings with [MQTT bridge](/integrations/mqtt-bridge).

## Related

- [HACS repo](https://github.com/doodersrage/probeharbor-home-assistant)
- [Ingest HA guide](/ingest/home-assistant)
- [Alert webhooks](/integrations/webhooks)
- [vs DIY MQTT](https://probeharbor.dev/compare/diy-mqtt)
