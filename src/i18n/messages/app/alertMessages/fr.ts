import type { AlertMessages } from "./en";

const fr: AlertMessages = {
  threshold: {
    freezeDetail:
      "{label} est à {temp} {unit} (au seuil de gel de {threshold} {unit} ou en dessous).",
    freezeDetailDwell:
      "{label} est à {temp} {unit} (au seuil de gel de {threshold} {unit} ou en dessous depuis {minutes}+ min).",
    /** Appended to a freeze line when the reading is a few minutes old or more. */
    readingAge: " Dernière mesure {age}.",
    humidityDetail:
      "L’humidité de {label} est de {humidity} % (au-dessus du seuil de {threshold} %).",
    titleFreeze: "Gel : {label} {temp} {unit}",
    titleMore: " (+{count} autres)",
    titleHumidityNote: ", humidité élevée",
    titleHumidity: "Humidité élevée : {label} {humidity} %",
    titleFallback: "Alerte température",
    escalated: "Escalade : {title}",
  },
  flood: {
    title: "Alerte inondation / fuite",
    detail: "Le capteur d’inondation / de fuite {label} est mouillé.",
  },
  power: {
    title: "Courant coupé",
    detail: "{label} signale une coupure de courant.",
    footer:
      "Les chauffages, câbles chauffants et pompes de relevage sur ce circuit sont peut-être coupés aussi.",
  },
  forecast: {
    title: "Risque de gel prévu",
    detail:
      "La prévision extérieure atteint {temp} {unit} d’ici {hours} h (seuil de gel {threshold} {unit}).",
  },
  rate: {
    title: "Variation rapide de température",
    detail:
      "{label} a varié de {delta} {unit} au cours de la dernière heure (seuil ±{threshold} {unit}).",
  },
  battery: {
    title: "Batterie d’appareil faible",
    detail: "La batterie de {device} est à {pct} % (seuil {threshold} %).",
    trendTitle: "Alerte tendance batterie",
    trendBody: "{device} : {trend}",
  },
  rssi: {
    title: "Signal d’appareil faible",
    detail: "Le signal de {device} est de {rssi} dBm (seuil {threshold} dBm).",
  },
  outage: {
    title: "Alerte panne d’appareil",
    never: "{device} n’a jamais envoyé de mesure.",
    silent: "{device} est silencieux depuis {hours} heures (seuil de panne {threshold} h).",
    probeSilent:
      "{device} envoie toujours des mesures, mais la mesure {sensor} s’est arrêtée : rien depuis {hours} heures (seuil de panne {threshold} h). Vérifiez cette sonde et son câblage, ou masquez le capteur dans Appareils si vous l’avez retiré.",
    stillOffline: {
      one: "{count} autre appareil est toujours hors ligne depuis des alertes précédentes.",
      other: "{count} autres appareils sont toujours hors ligne depuis des alertes précédentes.",
    },
    probesStillSilent: {
      one: "{count} autre sonde est toujours silencieuse depuis des alertes précédentes.",
      other: "{count} autres sondes sont toujours silencieuses depuis des alertes précédentes.",
    },
  },
  runway: {
    title: "Délai avant le gel",
  },
  nws: {
    title: "Alerte gel / froid du NWS (États-Unis)",
    fallback:
      "Un avis de gel / froid du National Weather Service (États-Unis) est en vigueur près de votre ville météo.",
  },
  rule: {
    title: "Règle d’alerte déclenchée",
  },
  stuck: {
    titleOne: "Vérifiez {label} : les mesures semblent bloquées",
    titleMany: "Vérifiez {count} sondes : les mesures semblent bloquées",
  },
  /** One recap after quiet hours end, listing the alerts they held. */
  quietSummary: {
    title: "Pendant les heures calmes",
    intro: "Ces alertes ont été retenues pendant les heures calmes :",
    more: "…et {count} de plus.",
  },
  recovery: {
    freezeTitle: "Rétabli : les températures sont revenues à la normale",
    freezeBodyEmpty: "Retour à la normale. L’alerte est close ; rien à faire.",
    freezeBody:
      "Retour à la normale : {temps} (seuil de gel {threshold} {unit}). L’alerte est close ; rien à faire.",
    freezeTemp: "{label} {temp} {unit}",
    floodTitle: "Rétabli : les capteurs de fuite sont secs",
    floodBody:
      "Plus aucun capteur de fuite n’est mouillé. L’alerte est close ; vérifiez l’endroit une fois pour en être sûr.",
    powerTitle: "Rétabli : le courant est revenu",
    powerBody:
      "Tous les capteurs de courant indiquent de nouveau « allumé ». L’alerte est close ; vérifiez que les chauffages et les pompes ont redémarré.",
    outageTitle: "Rétabli : les appareils envoient de nouveau des mesures",
    outageBody:
      "Tous les appareils et toutes les sondes envoient de nouveau des mesures. L’alerte de panne est close.",
    stuckTitle: "Rétabli : les mesures de la sonde varient de nouveau",
    stuckBody:
      "La sonde qui semblait bloquée envoie de nouveau des températures qui varient. L’alerte est close.",
    doorTitle: "Rétabli : alerte de porte levée",
    doorBody:
      "La règle de porte qui a déclenché l’alerte ne correspond plus (par exemple, la porte a été fermée). L’alerte est close.",
  },
  context: {
    doorOpen:
      "Un capteur de porte est ouvert. Attendez-vous à une perte de chaleur plus rapide jusqu’à sa fermeture.",
  },
  delivery: {
    smsLine: "{title} : {body}",
    snooze: "Mettre en pause 24 h : {url}",
    ack: "Marquer comme traité : {url}",
    openDashboard: "Ouvrir le tableau de bord",
    alertSettings: "Réglages des alertes",
    footerNote: "Vous recevez ce message parce que les alertes sont activées sur votre compte.",
    eyebrow: {
      flood: "Alerte fuite",
      power: "Courant coupé",
      outage: "Panne",
      forecast: "Prévision",
      battery: "Batterie",
      runway: "Délai avant le gel",
      rate: "Vitesse de variation",
      rssi: "Signal",
      stuck: "Vérification du capteur",
      rule: "Règle",
      threshold: "Gel / seuil",
      recovery: "Fin d’alerte",
      default: "Alerte",
    },
  },
  kindLabels: {
    threshold: "Gel ou humidité",
    freeze: "Gel",
    flood: "Fuite",
    power: "Courant coupé",
    runway: "Délai avant le gel",
    forecast: "Gel prévu",
    nws: "Avertissement du service météo",
    rate: "Chute rapide de température",
    outage: "Capteur silencieux",
    stuck: "Sonde bloquée",
    rule: "Votre règle",
    battery: "Batterie faible",
    rssi: "Wi-Fi faible",
    recovery: "Rétabli",
    test: "Test",
    generic: "Message",
    weekly_digest: "Résumé hebdomadaire",
    monthly_report: "Rapport mensuel",
    freeze_drill: "Exercice gel",
  },
  kindFallback: "Alerte",
  channelLabels: {
    email: "e-mail",
    discord: "Discord",
    telegram: "Telegram",
    slack: "Slack",
    teams: "Teams",
    sms: "SMS",
    whatsapp: "WhatsApp",
    push: "notification du navigateur",
    pushover: "Pushover",
    ntfy: "ntfy",
    webhook: "webhook",
    quiet_hours: "heures calmes",
    snoozed: "en pause",
    vacation: "mode vacances",
    disabled: "alertes désactivées",
    incomplete: "destination manquante",
    not_entitled: "passage à une offre supérieure requis",
    push_not_configured: "push (clés VAPID absentes sur le serveur)",
    push_no_subscription: "push (abonnez d’abord ce navigateur)",
    push_delivery_failed: "push (échec de distribution : réabonnez-vous)",
    push_load_failed: "push (impossible de charger les abonnements)",
    push_send_failed: "push (erreur d’envoi)",
    sms_not_configured: "SMS (Twilio non configuré sur le serveur)",
    channel_filter: "filtré par les règles de routage",
    severity_filter: "filtré par le routage par gravité",
  },
  channelErrors: {
    smsNoPhone: "Aucun numéro SMS dans les réglages des alertes ni dans le champ de remplacement.",
    smsSendFailed:
      "L’envoi du SMS Twilio a échoué. Vérifiez les identifiants Twilio et le numéro de destination.",
    unknownKind: "Type de test de canal inconnu.",
  },
};

export default fr;
