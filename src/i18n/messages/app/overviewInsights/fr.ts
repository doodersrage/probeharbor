import type { OverviewInsightsMessages } from "./en";

const fr: OverviewInsightsMessages = {
  attention: {
    title: "À surveiller",
    quietUntil: "En pause jusqu’au {date}",
    quieted: "Recommandations mises en pause. Les alertes critiques restent affichées ci-dessus.",
    endQuiet: "Réactiver",
    hideTips: "Masquer les conseils 7 j",
    hideCompanionTips: "Masquer les conseils complémentaires",
  },
  quickActions: {
    actions: "Actions",
    calmSummary: " · aucune alerte en attente · marquer l’espace comme vérifié",
    title: "Actions rapides",
    subtitle:
      "Accusez réception, mettez les alertes en pause ou indiquez que vous avez vérifié un espace.",
    snooze: "Mettre en pause",
    hoursShort: "{hours} h",
    spaceChecked: "Espace vérifié",
    wholeProperty: "Tout le bien",
    checkedSpace: "J’ai vérifié l’espace",
    more: "Plus ▾",
    client: {
      ackLatest: "Accuser réception de la dernière",
      alertsClear: "Aucune alerte en attente",
      clearSnooze: "Annuler la pause",
      snoozeMenu: "Mettre en pause ▾",
      snooze1h: "1 heure",
      snooze4h: "4 heures",
      snooze24h: "24 heures",
      handleAll: "Tout traiter",
      confirmAll: "Marquer les {count} alertes non traitées comme traitées ?",
      checkedJustNow: "Vérifié à l’instant",
      checkedMinutesAgo: "Vérifié il y a {count} min",
      checkedHoursAgo: "Vérifié il y a {count} h",
      requestFailed: "La requête a échoué",
      alertsHandled: "Alertes traitées.",
      alertAcknowledged: "Réception de l’alerte confirmée.",
      snoozeUpdated: "Pause mise à jour.",
      markedChecked: "Marqué comme vérifié.",
      actionFailed: "Impossible d’effectuer l’action.",
    },
  },
  flash: {
    passwordUpdated: "Mot de passe mis à jour.",
    prefsSaved: "Préférences d’affichage enregistrées.",
    openSettings: "Ouvrir les paramètres",
    prefsError: "Impossible d’enregistrer les préférences d’affichage.",
    tryAgainInSettings: "Réessayer dans les paramètres",
    checkedSaved: "Ce bien est marqué comme vérifié.",
    checkedError: "Impossible d’enregistrer la vérification de l’espace. Réessayez.",
    alertHandled: "Alerte marquée comme traitée.",
    snoozed: "Alertes mises en pause.",
    snoozedFor: "Alertes mises en pause pendant {hours} h.",
    snoozeCleared: "Pause annulée.",
    vacationSet: "Mode vacances activé.",
    vacationCleared: "Mode vacances désactivé.",
    vacationError: "Impossible d’activer le mode vacances. Choisissez une date de retour future.",
  },
  extras: {
    summary: "Compléments capteurs",
    powerTitle: "Alimentation et température",
    powerSubtitle: "Durée de coupure des circuits comparée à la vitesse de refroidissement.",
    motionTitle: "Mouvement",
    motionSubtitle: "Activité des dernières 24 heures.",
    openDevices: "Ouvrir Appareils",
  },
  airQuality: {
    title: "Qualité de l’air",
    subtitle: "Dernières mesures de CO₂, particules, COV et pression.",
    pressureTitle: "Pression atmosphérique",
    pressureSubtitle:
      "Dernière mesure et variation mesurée sur les 3 dernières heures. Ce n’est pas une prévision.",
    trend: {
      steady: "stable sur 3 h",
      rising: "en hausse de {delta} hPa en 3 h",
      falling: "en baisse de {delta} hPa en 3 h",
      risingFast: "hausse rapide : {delta} hPa en 3 h",
      fallingFast: "baisse rapide : {delta} hPa en 3 h",
      pending: "tendance après 3 h de mesures",
    },
    watch: {
      one: "{count} mesure au-dessus des plages de confort habituelles d’un atelier.",
      other: "{count} mesures au-dessus des plages de confort habituelles d’un atelier.",
    },
    kinds: {
      co2: "CO₂",
      pm25: "PM2,5",
      voc: "COV",
      pressure: "Pression atmosphérique",
    },
  },
  battery: {
    title: "Tendance de la batterie",
    subtitle:
      "Baisse d’après les derniers relevés de batterie des appareils. Les jours restants supposent que le rythme de décharge des 7 derniers jours continue.",
    daysRemaining: {
      one: "~{count} jour restant à ce rythme",
      other: "~{count} jours restants à ce rythme",
    },
    chartTitle: "% de batterie sur les derniers relevés",
    dropped: "La batterie a perdu {drop} % depuis le {date} ({from} % → {to} %).",
    drainLast: "À ce rythme de décharge, elle pourrait tenir {days}.",
    aboutOneDay: "~1 jour",
    aboutDays: "~{count} jours",
  },
  rssi: {
    title: "Force du signal",
    subtitle:
      "Signal Wi-Fi indiqué en dernier par chaque appareil, en dBm (plus près de 0 = plus fort). Les liaisons faibles perdent des mesures en premier.",
    quality: {
      strong: "fort",
      good: "bon",
      fair: "moyen",
      weak: "faible",
    },
    samples: " · {count} relevés",
    chartTitle: "RSSI sur les derniers relevés",
    trendHintHtml:
      "La tendance apparaît dès que quelques mesures push/pull incluent <code>rssi</code>.",
  },
  energy: {
    title: "Consommation électrique",
    subtitle: "{label} : indicateur de chauffage / charge du capteur d’énergie.",
    stats: "Moy. {avg} W · ~{kwh} kWh sur les relevés · {age}",
    coolingLowPower:
      "L’espace refroidit de ~{rate}{unit}/h alors que la consommation est faible. Le chauffage est peut-être éteint ou sous-dimensionné.",
    loadActive: "Charge active (~{watts} W) pendant que l’espace se réchauffe.",
  },
  claimsPack: {
    title: "Documentation hivernale",
    body: "Vous avez un historique enregistré : générez un dossier de sinistre vérifiable avec les heures de gel, les tableaux d’appareils et la chronologie des alertes avant d’en avoir besoin pour l’assurance ou un litige.",
    generate: "Générer le dossier de sinistre",
    included: "Contenu du dossier",
  },
  door: {
    title: "Portes",
    subtitle: "Ouvertures et leur effet sur la température de l’espace.",
    recentTitle: "Ouvertures récentes",
    openNow: "ouverte maintenant",
    none: "Aucune ouverture de porte enregistrée pour l’instant.",
    viewAll: "Tout voir dans Historique → Portes",
    coldAirHelp: "Indice d’air froid = minutes d’ouverture × degrés sous {freezing} à l’extérieur.",
  },
  chart: {
    expand: "Agrandir",
    close: "Fermer",
    closeExpanded: "Fermer le graphique agrandi",
    summaryItem: "{label} : actuellement {value}{unit}, minimum {min}{unit}",
  },
  duration: {
    seconds: "{count} s",
    minutes: "{count} min",
    hoursMinutes: "{hours} h {minutes} min",
    hours: "{hours} h",
  },
  age: {
    never: "jamais",
    justNow: "à l’instant",
    minutesAgo: "il y a {count} min",
    hoursAgo: "il y a {count} h",
    daysAgo: "il y a {count} j",
  },
  summaries: {
    doorOpenNow: "Porte ouverte en ce moment",
    doorOpenFalling: "{labels} : l’espace perd ~{rate}{unit}/h pendant l’ouverture.",
    doorStillOpen: "{labels} toujours ouverte ({duration}).",
    doorVsTemp: "Porte et température",
    doorVsTempDetail:
      "Portes ouvertes ~{minutes} min en 24 h ; l’espace a refroidi de ~{rate}{unit}/h récemment.",
    coldAir: "Entrée d’air froid",
    coldAirDetail:
      "Portes ouvertes ~{minutes} min avec {outdoor}{unit} dehors (indice d’air froid ~{index}).",
    doorActivity: "Activité des portes",
    doorActivityDetail: "Environ {minutes} minutes d’ouverture ces dernières 24 heures.",
    powerOffNow: "Courant coupé en ce moment",
    powerOffFalling: "{labels} coupé : l’espace perd ~{rate}{unit}/h.",
    powerOffCurrently: "{labels} actuellement coupé.",
    powerOffVsTemp: "Coupure de courant et température",
    powerOffVsTempDetail:
      "Circuits coupés ~{minutes} min en 24 h ; l’espace a refroidi de ~{rate}{unit}/h (dehors {outdoor}{unit}).",
    motionDetected: "Mouvement détecté",
    motionActiveNow: "{labels} actif en ce moment.",
    recentActivity: "Activité récente",
    recentActivityDetail:
      "Détecteurs de mouvement actifs ~{minutes} min ces dernières 24 heures : utile pour recouper avec les ouvertures de porte.",
    quietSpace: "Espace calme",
    quietSpaceDetail:
      "Peu de mouvement ces dernières 24 heures : un garage vide reste plus froid la nuit.",
    feedLastSeen: "Vu pour la dernière fois {age}",
    feedSensors: { one: "{count} capteur", other: "{count} capteurs" },
  },
  thermostat: {
    hints: {
      notConfigured:
        "Les relevés du thermostat ne sont pas disponibles sur ce site. Les relevés précédents restent dans votre historique, et vous pouvez déconnecter le thermostat dans Dashboard → Devices.",
      nestNetwork: "Impossible de joindre Google Nest, réessayez dans une minute.",
      sdmDisabledUrl:
        "Activez la Smart Device Management API dans Google Cloud, puis actualisez : {url}",
      sdmDisabled:
        "Activez la Smart Device Management API dans le projet Google Cloud qui possède votre client OAuth Nest.",
      nestAuth:
        "L’autorisation Nest a peut-être expiré : essayez Déconnecter, puis Connecter à nouveau.",
      nestError: "Nest a renvoyé une erreur, réessayez ou reconnectez-vous.",
      noToken: "Reconnectez votre thermostat pour rétablir l’accès.",
      ecobeeNetwork: "Impossible de joindre Ecobee, réessayez dans une minute.",
      ecobeeError: "Impossible de joindre Ecobee, réessayez ou reconnectez-vous.",
    },
    modes: {
      heat: "Chauffage",
      cool: "Climatisation",
      off: "Arrêt",
      heatcool: "Chauffage/clim.",
      auto: "Auto",
      auxheatonly: "Chauffage d’appoint seul",
      eco: "Éco",
    },
    setpoint: "consigne {temp}{unit}",
    annotation: {
      house: "Thermostat de la maison : {temp}°F",
      setTo: "consigne {temp}°F",
      inMode: {
        heat: "en mode chauffage",
        cool: "en mode climatisation",
        off: "éteint",
        heatcool: "en mode chauffage/climatisation",
        auto: "en mode auto",
        auxheatonly: "en mode chauffage d’appoint",
        eco: "en mode éco",
      },
      sentence:
        "{parts}. Cette alerte provient d’un espace non chauffé, qui est normalement plus froid.",
      separator: ", ",
    },
  },
};

export default fr;
