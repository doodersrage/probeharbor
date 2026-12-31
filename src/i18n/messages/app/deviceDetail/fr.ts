import type { DeviceDetailMessages } from "./en";

const fr: DeviceDetailMessages = {
  pushDevice: "Appareil push",
  pullFeed: "Flux interrogé",
  subtitleWithSpace: "{space} · {source}",
  allDevices: "← Tous les appareils",
  notices: {
    deviceSaved: "Appareil enregistré.",
    sensorsSaved: "Capteurs enregistrés.",
    sensorDeleted: "Capteur supprimé.",
    sensorAdded: "Capteur ajouté.",
    sensorReplaced: {
      one: "Capteur remplacé : {count} mesure déplacée.",
      other: "Capteur remplacé : {count} mesures déplacées.",
    },
    saveError: "Impossible d’enregistrer. Vérifiez le formulaire et réessayez.",
  },
  replaceErrors: {
    same_sensor: "Choisissez deux capteurs différents.",
    kind_mismatch: "Les deux capteurs doivent être du même type (température avec température).",
    sensor_not_found: "L’un de ces capteurs ne fait plus partie de ce bien.",
    failed: "Impossible de remplacer le capteur. Rien n’a été modifié.",
  },
  latestReadings: "Derniers relevés",
  status: {
    title: "État",
    health: "Santé",
    healthHowSummary: "Comment le score est calculé",
    healthHow:
      "Le score reflète le problème le plus grave trouvé, vérifié dans cet ordre : désactivé (25) ou jamais vu (30) ; un capteur de fuite mouillé (10–20) ; aucun envoi depuis un jour (20) ou 2 heures (45) ; mesures bloquées (40) ; batterie à 15 % ou moins (55) ou prévue pour 14 jours ou moins (60) ; Wi‑Fi à votre seuil de signal ou en dessous (65). Sans rien de tout cela, tout va bien (95).",
    batteryHow:
      "Les jours restants supposent que la batterie continue de baisser au rythme des 7 derniers jours. Ils n’apparaissent que si elle a perdu plus de 0,5 % par jour sur au moins une demi-journée.",
    lastSeen: "Dernier contact",
    never: "Jamais",
    battery: "Batterie",
    wifiSignal: "Signal Wi-Fi",
    firmware: "Firmware",
    updateTo: "Mettre à jour vers {version}",
    tlsUnverified:
      "Cette sonde ne peut pas vérifier le certificat de ProbeHarbor : sa connexion n’est donc pas protégée contre la falsification. Les relevés arrivent toujours. Le plus souvent, l’autorité de certification du site a changé ; une mise à jour du firmware règle le problème.",
    lastCrash: "Dernier plantage",
    crashWhen: "Signalé {age}",
    crashIn: "Arrêt dans {fn}",
    crashAt: "Arrêt à {addr}",
    crashCause: "Cause",
    crashTask: "Tâche",
    crashHelp:
      "La sonde a redémarré ensuite et a continué. Si cela se reproduit, signalez-le avec les détails ci-dessous.",
    crashDetails: "Détails pour un rapport de bug",
    crashBuild: "Version plantée : {version} ({elf})",
    crashBuildUnknown: "Version plantée {elf} : aucun nom de fonction",
    crashStackNote:
      "Sur l’ESP32-C3, ce sont des appelants probables trouvés sur la pile, pas une chaîne d’appels exacte.",
    crashWatchdog: "Redémarrée par le watchdog : la sonde ne répondait plus",
    crashWatchdogNote:
      "Le watchdog redémarre la sonde quand sa boucle principale s’arrête pendant une minute. Les adresses ci-dessous montrent où était la puce quand le watchdog s’est déclenché (en général la tâche inactive), pas le code qui s’est arrêté.",
    crashReport: "Le signaler sur GitHub",
    state: "État",
    disabled: "Désactivé : les mesures sont ignorées",
    noReadingsYet:
      "Aucune mesure pour l’instant. Configurez l’appareil avec son URL d’ingestion (voir Connexion ci-dessous) ; les capteurs apparaissent au premier envoi.",
  },
  chart: {
    title: "Dernières 24 heures",
    fullHistory: "Historique complet",
    empty: "Aucune mesure de température ou d’humidité ces dernières 24 heures.",
    error: "Impossible de charger le graphique. L’historique complet fonctionne peut-être.",
  },
  phoneSetup: {
    title: "Configurer depuis votre téléphone",
    intro:
      "Pour une sonde qui affiche son réseau ProbeHarbor-Setup (neuve, ou après un appui de 5 secondes sur BOOT). Scannez avec l’appareil photo du téléphone.",
    copyKey:
      "Ouvrez cette page sur votre téléphone, affichez la clé de l’appareil et touchez Copier.",
    joinNetworkCode:
      "Rejoignez le réseau {network} de la sonde. Sa page de configuration s’ouvre : choisissez votre Wi-Fi, saisissez le code d’appairage là où elle demande la clé d’appareil, Enregistrez.",
    joinNetwork:
      "Rejoignez le réseau {network} de la sonde. Sa page de configuration s’ouvre : choisissez votre Wi-Fi, collez la clé, Enregistrez.",
    hint: "Si la page ne s’ouvre pas, allez sur 192.168.4.1. La sonde ferme son réseau après 3 minutes sans activité ; redémarrez-la pour réessayer.",
  },
  pairing: {
    button: "Appairer une sonde",
    newCode: "Nouveau code",
    making: "Création d’un code…",
    hint: "Saisissez ce code là où la sonde demande sa clé d’appareil : sur sa page de configuration (téléphone) ou sur /flash. Il ne sert qu’une fois.",
    validUntil: "Valable jusqu’à {time}",
    expired: "Ce code a expiré. Créez-en un nouveau.",
    error: "Impossible de créer un code. Réessayez.",
    phoneStep: "Touchez Appairer une sonde ci-dessus et gardez le code sous les yeux.",
    waiting: "En attente de la sonde…",
    paired: "Appairée ✓ avec {chip} à {time}",
    pairedHint:
      "La sonde utilise désormais sa nouvelle clé ; sa prochaine mesure apparaîtra ici d’ici une minute.",
    replaced: "Un code plus récent a remplacé celui-ci.",
  },
  healthLabels: {
    healthy: "Bon",
    watch: "À surveiller",
    at_risk: "À risque",
    offline: "Hors ligne",
  },
  healthDetails: {
    disabled: "Appareil désactivé",
    waiting: "En attente de la première mesure",
    floodWet: "Contact inondation / fuite mouillé",
    noData: {
      one: "Aucune donnée depuis {count} jour, vérifiez l’alimentation/le Wi‑Fi",
      other: "Aucune donnée depuis {count} jours, vérifiez l’alimentation/le Wi‑Fi",
    },
    stale: "Données de la sonde périmées, vérifiez l’alimentation/le Wi‑Fi",
    batteryLow: "Batterie à {pct} % — à remplacer bientôt",
    batteryDays: "Batterie : environ {days} jours restants",
    weakRssi: "Signal faible ({rssi} dBm)",
    healthy: "Transmet, contacts inondation secs",
  },
  batteryEta: {
    replaceSoon: "À remplacer bientôt",
    days: "~{count} jours",
    weeks: "~{count} sem.",
  },
  sensors: {
    title: "Capteurs ({count})",
    noneYetPush:
      "Aucun pour l’instant : ils sont ajoutés automatiquement à partir des clés JSON du premier envoi.",
    noneYetPull: "Aucun pour l’instant : ils apparaissent après la prochaine récupération du flux.",
    intro:
      "Renommez-les d’après ce qu’ils mesurent. Un seul Enregistrer s’applique à tous les capteurs.",
    name: "Nom",
    latest: "Dernière",
    type: "Type",
    showOnHome: "Afficher sur l’accueil",
    moreJsonKey: "Plus : clé JSON",
    offsetSummary: " · décalage {offset}",
    jsonKey: "Clé JSON",
    unit: "Unité",
    unitPlaceholder: "Par défaut du type",
    offset: "Décalage d’étalonnage",
    offsetHint: "Ajouté à chaque mesure. Les mesures brutes restent inchangées.",
    offsetHintFahrenheit: "Les décalages de température sont en °F : 1 °C correspond à 1,8 °F.",
    deleteConfirm: "Supprimer le capteur « {name} » et son historique ?",
    deleteSensor: "Supprimer le capteur",
    saveSensors: "Enregistrer les capteurs",
    addByHand: "Ajouter un capteur manuellement",
    addHint:
      "Utile seulement pour définir un nom avant le premier envoi ; sinon, les clés sont ajoutées automatiquement.",
    addLabelPlaceholder: "Tuyau du garage",
    addSensor: "Ajouter le capteur",
  },
  kinds: {
    temperature: "Température",
    humidity: "Humidité",
    co2: "CO₂",
    pressure: "Pression atmosphérique",
    pm25: "PM2.5",
    voc: "COV",
    level: "Niveau d’eau / de puisard",
    energy: "Énergie",
    door: "Porte",
    power: "Alimentation",
    flood: "Inondation / fuite",
    motion: "Mouvement",
    generic: "Générique",
  },
  boolValues: {
    open: "Ouverte",
    closed: "Fermée",
    on: "Allumé",
    off: "Éteint",
    wet: "Mouillé",
    dry: "Sec",
    detected: "Détecté",
    clear: "Aucun",
  },
  settings: {
    title: "Paramètres",
    name: "Nom",
    pullFeedHtml:
      'Le nom et l’activation de ce flux se trouvent dans <a class="text-link" href="/dashboard/devices?view=setup&amp;tab=pull">Flux interrogés</a>.',
    space: "Espace",
    spacePlaceholder: "Garage, grenier, vide sanitaire…",
    spaceHint: "Où il se trouve. Sert à la couverture de protection et au texte des alertes.",
    enabled: "Activé (décoché : les envois sont ignorés et il ne déclenche pas d’alertes)",
    save: "Enregistrer",
  },
  connection: {
    title: "Connexion",
    sendsJsonHtml:
      "L’appareil envoie du JSON à <code>{url}</code>. Sa clé commence par <code>{prefix}</code>.",
    checkPayload: "Vérifier un payload",
    browserFlasher: "Flasheur dans le navigateur",
    ingestDocs: "Doc d’ingestion",
    accepted: {
      one: "7 derniers jours : {count} envoi accepté",
      other: "7 derniers jours : {count} envois acceptés",
    },
    rejected: ", {count} refusés",
    end: ".",
  },
  camera: {
    title: "Caméra",
    take: "Prendre une photo",
    waiting: "En attente de la caméra…",
    waitingHint:
      "La caméra se connecte environ une fois par minute : cela peut prendre une minute environ.",
    arrived: "Nouvelle photo reçue.",
    noAnswer:
      "La caméra n’a pas envoyé de photo. Vérifiez qu’elle est alimentée et connectée au Wi-Fi, puis réessayez.",
    limit:
      "Cette caméra a atteint la limite du jour de {count} photos. Elle est remise à zéro à minuit UTC.",
    failed: "Impossible de demander une photo. Réessayez.",
    none: "Aucune photo pour l’instant.",
    latest: "Dernière photo, prise le {time}. Pas en direct.",
    older: "Photo précédente, prise le {time}.",
    alt: "Photo de cette caméra, prise le {time}",
    loadError: "Impossible de charger cette photo.",
    earlier: "Photos précédentes",
    delete: "Supprimer la photo",
    deleteConfirm: "Supprimer cette photo ? Cette action est irréversible.",
    deleted: "Photo supprimée.",
    deleteFailed: "Impossible de supprimer la photo. Réessayez.",
    late: "La caméra s’est connectée pour la dernière fois le {time}. Elle est peut-être éteinte ou hors ligne.",
    motionToggle: "Surveiller les mouvements",
    motionHint:
      "La caméra compare les photos, en envoie une quand quelque chose bouge (au plus une toutes les 5 minutes, 30 par jour) et le signale comme un capteur de mouvement utilisable dans vos règles d’alerte. Les lampes, les ombres et les écrans peuvent la déclencher, et elle ne voit pas dans le noir.",
    motionOn: "Enregistré. La caméra commence à surveiller d’ici une minute environ.",
    motionOff: "Enregistré. La caméra arrête de surveiller d’ici une minute environ.",
    motionFailed: "Impossible d’enregistrer. Réessayez.",
    moved: "mouvement",
    movedCaption: "Prise parce que quelque chose a bougé.",
    needsPro: "Prendre des photos nécessite l’offre Pro.",
    plans: "Voir les offres",
    privacy:
      "Seuls les propriétaires, membres et observateurs de ce foyer peuvent voir ces photos. Elles sont supprimées après 30 jours.",
  },
  maintenance: {
    title: "Maintenance",
    downloadDiagnostics: "Télécharger le diagnostic",
    historyChart: "Graphique de l’historique",
    diagnosticsHint:
      "Le diagnostic est un fichier JSON expurgé que vous pouvez joindre à un rapport de bug ou à un e-mail au support.",
    moveTo: "Déplacer vers un autre bien",
    moveDevice: "Déplacer l’appareil",
  },
  danger: {
    title: "Clé et suppression",
    rotateTitle: "Renouveler la clé d’ingestion",
    rotateBody:
      "Génère une nouvelle clé. L’ancienne cesse de fonctionner immédiatement ; reflashez ou mettez à jour l’appareil.",
    rotateConfirm:
      "Renouveler cette clé d’ingestion ? L’ancienne clé cesse de fonctionner immédiatement.",
    rotateButton: "Renouveler la clé",
    deleteTitle: "Supprimer l’appareil",
    deleteBody: "Le supprime avec ses capteurs et leur historique. Action irréversible.",
    deleteConfirm: "Supprimer « {name} », ses capteurs et leur historique ?",
    deleteButton: "Supprimer l’appareil",
  },
  replace: {
    summary: "Remplacer un capteur…",
    title: "Remplacer un capteur",
    intro:
      "Vous avez changé une sonde défectueuse ou une carte entière ? Dès que le nouveau capteur a envoyé une mesure, transférez-lui l’historique de l’ancien pour que graphiques, rapports et alertes continuent comme pour un seul capteur.",
    confirm:
      "Transférer tout l’historique de l’ancien capteur vers le nouveau et supprimer l’ancien ? Action irréversible.",
    oldSensor: "Ancien capteur (retiré)",
    newSensor: "Nouveau capteur",
    choose: "Choisir…",
    bullets: [
      "Le nouveau capteur reprend le nom de l’ancien, donc les règles basées sur le nom continuent de fonctionner.",
      "Les seuils propres au capteur, la référence intérieure et l’historique de porte le suivent.",
      "Chaque sonde garde son propre décalage d’étalonnage ; les anciennes mesures sont ajustées pour que les graphiques passés restent identiques.",
      "L’ancien capteur est supprimé. S’il envoie de nouveau, il réapparaît comme un nouveau capteur vide.",
    ],
    button: "Remplacer le capteur",
  },
};

export default fr;
