import type { ShareMessages } from "./en";

const fr: ShareMessages = {
  title: "Partager",
  scopes: {
    live: "en direct",
    history: "historique",
    metrics: "métriques",
  },
  notices: {
    created: "Lien de partage créé. Copiez-le ci-dessous pour l’envoyer à vos proches.",
    revoked: "Lien de partage révoqué.",
    regenerated:
      "Nouveau lien créé, copiez-le ci-dessous. L’ancien lien, et toute intégration ou collecte qui l’utilise, ne fonctionne plus.",
    apiKeyCreated: "Clé d’API créée. Copiez-la maintenant : elle ne sera plus affichée.",
    apiKeyRevoked: "Clé d’API révoquée.",
    statusCreated: "Page de statut créée. Copiez le lien ci-dessous.",
    statusRevoked: "Page de statut révoquée.",
    statusRegenerated:
      "Nouveau lien de statut créé, copiez-le ci-dessous. L’ancien lien et le badge ne fonctionnent plus.",
    familyLimit:
      "Vous avez déjà un lien familial en direct. Révoquez-le d’abord, ou passez à Pro pour en avoir plus.",
    proRequired:
      "Cette option nécessite Pro. Avec Free, vous pouvez toujours créer un lien familial en direct.",
    error: "Impossible de mettre à jour les liens de partage.",
  },
  links: {
    subtitle:
      "Vue en direct en un clic. Toute personne disposant du lien voit les capteurs en direct.",
    viewOnly: "Lecture seule : vous ne pouvez pas créer ni révoquer de liens de partage.",
    newTitle: "Nouveau lien de partage",
    newSubtitle:
      "Copiez et envoyez ce lien. Toute personne qui l’a peut voir les capteurs en direct.",
    copyLink: "Copier le lien",
    haTitle: "Utiliser ce lien dans Home Assistant ou Apple Home",
    haBodyHtml:
      'Installez l’<a class="text-link" href="/integrations/home-assistant">intégration HACS officielle</a> ou le <a class="text-link" href="/integrations/matter">pont Matter / Apple Home</a>, puis collez le jeton de votre URL de partage (<code>/share/YOUR_TOKEN</code>).',
    haGuide: "Guide d’installation HACS",
    matterGuide: "Guide du pont Matter",
    hacsRepo: "Dépôt HACS",
    familyDefaultLabel: "Vue familiale en direct",
    familyTitle: "Créer un lien familial",
    familyBody: "Capteurs en direct, expire dans 7 jours. Révocable à tout moment.",
    familyFreeNote:
      "Free inclut un lien familial en direct. Pro ajoute l’historique, les métriques et les liens sans expiration.",
    familySubmit: "Créer un lien familial en direct",
    moreOptions: "Plus d’options de partage (Pro)",
    label: "Libellé",
    scope: "Portée",
    scopeLive: "Capteurs en direct",
    scopeHistory: "Historique (graphique sur 7 jours)",
    scopeMetrics: "Métriques (Prometheus / Grafana)",
    expires: "Expiration",
    expiresNever: "Jamais (foyer)",
    expires2: "2 jours",
    expires7: "7 jours (invité / locataire)",
    expires14: "14 jours",
    expires30: "30 jours",
    create: "Créer",
    yourLinks: "Vos liens",
    noLinks: "Aucun lien de partage pour l’instant.",
    badgeNew: "Nouveau",
    badgeExpired: "Expiré",
    scopeLine: "Portée : {scope}",
    expiredOn: " · Expiré le {date}",
    expiresOn: " · Expire le {date}",
    noExpiry: " · Sans expiration",
    embed: "Intégration : {url}",
    scrape: "Scrape : {url}",
    confirmRevoke: "Révoquer ce lien de partage ?",
    linkHidden:
      "Par sécurité, le lien complet n’est affiché qu’à sa création. Régénérez-le si vous en avez de nouveau besoin.",
    regenerate: "Régénérer le lien",
    confirmRegenerate:
      "Créer un nouveau lien ? Le lien actuel, et toute intégration ou collecte qui l’utilise, ne fonctionnera plus.",
    revoke: "Révoquer",
    remove: "Supprimer",
    statusTitle: "Pages de statut publiques",
    statusBodyHtml:
      "Tableau de statut minimal, en lecture seule, sur <code>/status/&lt;token&gt;</code>, sans connexion. Intégrez un badge SVG en direct depuis <code>/badge/status/&lt;token&gt;.svg</code> sur des fiches de biens ou des portails locataires.",
    copyStatusUrl: "Copier l’URL de statut",
    statusDefaultLabel: "Statut du foyer",
    createStatus: "Créer une page de statut",
    noStatusPages: "Aucune page de statut pour l’instant.",
    statusUrlHidden:
      "Par sécurité, le lien n’est affiché qu’à sa création. Régénérez-le si vous en avez de nouveau besoin.",
    regenerateStatus: "Régénérer le lien",
    confirmRegenerateStatus:
      "Créer un nouveau lien ? Le lien et le badge actuels ne fonctionneront plus.",
    badgeLabel: "Badge :",
    preview: "aperçu",
  },
  api: {
    subtitle: "Clés d’API, webhooks entrants et statistiques d’ingestion.",
    firstTitle: "Premiers pas",
    firstBody:
      "La plupart des intégrateurs commencent par l’ingestion d’appareils (pas par Prometheus). Créez un appareil push, puis envoyez du JSON en POST avec la clé de l’appareil : l’exemple curl se trouve dans la documentation de l’API HTTP.",
    createPushDevice: "Créer un appareil push",
    apiDocsIngest: "Docs API : ingestion avec curl",
    copySample: "Copier un JSON d’exemple depuis le simulateur",
    keysTitle: "Clés d’API du tableau de bord",
    keysBodyHtml:
      "Récupérez les métriques Prometheus avec <code>Authorization: Bearer &lt;key&gt;</code> sur <code>/api/v1/metrics</code>.",
    copyKey: "Copier la clé",
    name: "Nom",
    keyDefaultName: "Clé de métriques",
    scopeLabel: "Accès",
    scopeRead:
      "Lecture seule : métriques et liste des appareils (recommandé pour Prometheus/Grafana)",
    scopeWrite:
      "Lecture et écriture : aussi créer des appareils, renommer ou masquer des capteurs, remplacer la configuration pull",
    scopeReadBadge: "Lecture seule",
    scopeWriteBadge: "Lecture et écriture",
    createKey: "Créer une clé d’API",
    noKeys: "Aucune clé d’API active.",
    revoke: "Révoquer",
    downloadGrafana: "Télécharger le JSON du tableau de bord Grafana",
    inboundTitle: "Webhooks entrants",
    inboundBodyHtml:
      'Permettez à Home Assistant ou Zapier d’envoyer des POST à ProbeHarbor. Actions : <code>snooze</code>, <code>vacation</code>, <code>clear_snooze</code>, <code>clear_vacation</code>, <code>status</code>. Exemple : <code>{"action":"snooze","hours":24}</code> vers <code>POST /api/inbound/&lt;token&gt;</code>. La pause et les vacances retiennent les alertes de routine de ce foyer pour tous ses membres (les alertes de gel, de fuite, de coupure de courant et de capteur hors ligne sont toujours envoyées), pas celles de leurs autres foyers.',
    inboundViewOnly: "Lecture seule : impossible de créer ou de révoquer des webhooks entrants.",
    newWebhookUrl: "URL du nouveau webhook (copiez-la maintenant) :",
    signingSecret: "Secret de signature (pour X-ProbeHarbor-Signature-V2, copiez-le maintenant) :",
    copyUrl: "Copier l’URL",
    inboundDefaultName: "Automatisation HA",
    createInbound: "Créer un webhook entrant",
    noInbound: "Aucun webhook entrant pour l’instant.",
    statsTitle: "Statistiques d’ingestion (7 jours)",
    statsBody: "Nombre quotidien de POST réussis et en erreur par appareil push.",
    statsEmpty:
      "Aucune activité d’ingestion enregistrée. Envoyez un POST depuis un appareil push pour la voir ici.",
    colDevice: "Appareil",
    colDay: "Jour",
    colOk: "OK",
    colErrors: "Erreurs",
  },
  integrations: {
    subtitle: "Grafana, Home Assistant, Zapier et livraison des webhooks.",
    activityTitle: "Activité récente",
    activityEmpty:
      "Les actions du foyer (liens de partage, réglages d’alertes enregistrés, transferts d’appareils, clés d’ingestion affichées) apparaîtront ici.",
    exportTitle: "Exporter vos données",
    exportBody:
      "Téléchargez en JSON vos préférences, vos réglages d’alertes, un extrait de l’historique et vos appareils.",
    exportButton: "Télécharger export.json",
  },
  grafana: {
    title: "Assistant de configuration Grafana",
    introHtml:
      "Prometheus collecte <code>probeharbor_sensor_value</code> depuis ProbeHarbor avec une clé d’API Pro, et Grafana le lit dans Prometheus. Importez ensuite le JSON du tableau de bord fourni.",
    step1: "Créez une clé d’API ci-dessus (préfixe {prefix}).",
    prefixPending: "affiché après la création",
    step2Lead:
      "Ajoutez la configuration de scrape ci-dessous à Prometheus (ou à un collecteur compatible comme VictoriaMetrics). Elle interroge",
    step2TailHtml: "avec votre clé comme jeton Bearer.",
    step3DataSourceHtml:
      "Dans Grafana → Connections → Data sources → Add Prometheus, indiquez comme URL celle de votre serveur Prometheus (par exemple <code>http://localhost:9090</code>), et non l’URL des métriques de ProbeHarbor.",
    step3Lead: "Téléchargez",
    step3Tail: "et importez-le via Dashboards → New → Import.",
    step4:
      "Facultatif : dupliquez les panneaux par libellé de sonde ou par nom d’appareil du foyer.",
    guideHtml:
      'Pas à pas : <a class="text-link" href="/integrations/grafana">guide Grafana</a> (en anglais).',
    snippetLabel: "Extrait de configuration de scrape",
    jsonUrlLabel: "URL du JSON du tableau de bord pour l’automatisation :",
  },
  webhookLog: {
    title: "Journal de livraison des webhooks",
    subtitle:
      "Tentatives POST récentes des webhooks sortants d’alertes et de mesures (hôte uniquement ; les URL ne sont pas conservées).",
    empty: "Aucune livraison de webhook enregistrée pour l’instant.",
    colWhen: "Quand",
    colType: "Type",
    colHost: "Hôte",
    colStatus: "Statut",
    colDuration: "Durée",
    typeReading: "Mesure",
    typeAlert: "Alerte",
    ok: "OK",
    failed: "Échec",
  },
  ha: {
    title: "Configuration de Home Assistant",
    introHtml:
      'Installez l’<a class="text-link" href="{integrationHref}">intégration HACS officielle</a> pour des capteurs automatiques, ou importez les blueprints YAML et les recettes de webhooks ci-dessous.',
    recommended: "Recommandé :",
    hacsCustom: "Intégration personnalisée HACS",
    hacsCustomTail:
      "collez un jeton de lien de partage ; webhook entrant et clé d’ingestion facultatifs pour les services",
    guide: "Guide de l’intégration Home Assistant",
    devDocs: "Documentation développeurs",
    downloadEntities: "Télécharger le YAML de nommage des entités",
    downloadBlueprint: "Télécharger le YAML d’automatisation par webhook",
    blueprintLead: "Import façon blueprint : copiez",
    blueprintTail: "dans HA → Paramètres → Automatisations → Créer → Importer depuis YAML.",
    inboundHtml:
      'Créez un webhook entrant dans Partager, puis envoyez <code>{"action":"status"}</code> en POST depuis un rest_command.',
    scrapeHtml:
      "Récupérez les métriques Prometheus sur <code>/api/v1/metrics</code> avec une clé d’API Pro.",
    prefillRest: "Modèle : rest_command",
    prefillPrometheus: "Modèle : scrape Prometheus",
    seeAlsoHtml:
      'Voir aussi la <a class="text-link" href="/docs/api">documentation de l’API</a> et l’assistant Grafana sur cette page.',
  },
  haDiag: {
    title: "Diagnostic Home Assistant",
    emptyHtml:
      'Aucun appareil n’a encore reçu de mesures de Home Assistant. Après avoir installé l’<a class="text-link" href="{hacsHref}" target="_blank" rel="noreferrer">intégration HACS</a>, ajoutez la clé d’ingestion d’un appareil dans les options de l’intégration et appelez le service <code>thermaltrace.push</code> depuis une automatisation ; l’appareil apparaît ici après son premier envoi. (La lecture de données dans Home Assistant via un lien de partage n’est pas suivie ici.)',
    subtitle:
      "Appareils alimentés par Home Assistant, du plus récent au plus ancien. « Inactif » signifie aucun envoi depuis plus de 2 heures.",
    caption: "Appareils recevant des mesures de Home Assistant",
    colDevice: "Appareil",
    colSensors: "Capteurs",
    colLastPush: "Dernier envoi",
    colHa: "Home Assistant",
    stale: "Inactif",
    versionUnknown: "version inconnue",
    staleHintHtml:
      "Un appareil inactif signifie généralement que l’automatisation qui appelle <code>thermaltrace.push</code> ne se déclenche plus, ou que Home Assistant lui-même est hors ligne. L’alerte de panne couvre le second cas.",
    age: {
      never: "jamais",
      justNow: "à l’instant",
      minutes: "il y a {count} min",
      hours: "il y a {count} h",
      days: "il y a {count} j",
    },
  },
  lan: {
    title: "ESPHome & Shelly",
    subtitle: "Envoyez les mesures de capteurs LAN du commerce sans écrire de firmware.",
    pushDeviceHtml:
      'Créez un <strong>appareil push</strong> dans <a class="text-link" href="/dashboard/devices">Appareils</a> et copiez l’URL d’ingestion.',
    recipesHtml:
      '<a class="text-link" href="/about/esphome-shelly-recipes">Recettes ESPHome et Shelly</a> : exemples de HTTP POST pour la température, l’humidité et les contacts de porte.',
    doorHtml:
      'Associez un capteur de porte à une règle de gel : <a class="text-link" href="/about/garage-door-cold-playbook">guide porte + froid</a>.',
    snippetHtml:
      '<a class="text-link" href="/esphome/probeharbor.yaml" download>Télécharger l’extrait ESPHome</a> à copier dans le YAML de votre appareil après avoir défini <code>probeharbor_ingest_url</code> dans les secrets.',
    haHtml:
      'Vous utilisez déjà Home Assistant ? Passez plutôt par l’<a class="text-link" href="/integrations/home-assistant">intégration HACS</a> ou le <a class="text-link" href="/about/adding-devices">pont MQTT</a>.',
  },
  nodeRed: {
    title: "Pont MQTT Node-RED",
    subtitle:
      "Importez un flux qui relaie les mesures Mosquitto (et, en option, l’état de la porte) vers ProbeHarbor en HTTPS.",
    step1Html:
      'Créez un appareil push dans <a class="text-link" href="/dashboard/devices">Appareils</a> et copiez la clé d’ingestion.',
    step2: "Dans Node-RED : Menu → Import → collez l’URL ou chargez le JSON.",
    step3Html:
      'Définissez la variable d’environnement <code class="text-xs">PROBEHARBOR_INGEST_KEY</code> (ou modifiez le nœud de fonction).',
    step4:
      "Pointez les nœuds MQTT vers votre broker, déployez et vérifiez que le nœud debug affiche HTTP 200.",
    downloadFlow: "Télécharger le JSON du flux",
    devDocs: "Documentation développeurs",
    fullGuide: "Guide complet Node-RED",
    footerHtml:
      'Comprend une limitation de débit (1 POST/min) et un onglet facultatif pour capteur de porte. À associer aux <a class="text-link" href="/about/garage-door-cold-playbook">alertes porte + froid</a>.',
  },
  zapier: {
    title: "Zapier / Make",
    subtitle:
      "Automatisez l’envoi des alertes de gel et de fuite, ou appelez ProbeHarbor depuis Zapier/Make via des webhooks entrants.",
    outboundHtml:
      'Sortant : configurez un canal webhook dans <a class="text-link" href="/dashboard/alerts">Alertes</a> pour que les événements de gel, de fuite et de seuil soient envoyés en POST à votre Zap ou scénario Make.',
    recipesHtml:
      'Recettes et conseils sur le payload : <a class="text-link" href="/about/zapier-make-recipes">recettes Zapier / Make</a>.',
    inboundHtml:
      'Entrant : créez un webhook sur cette page Partager, puis envoyez en POST <code>{"action":"snooze","hours":24}</code> (ou <code>status</code>, <code>vacation</code>).',
    urlLabel: "URL du webhook entrant",
    copyUrl: "Copier l’URL",
    tokenHint:
      "Les préfixes de jeton sont listés sous Webhooks entrants ; créez-en un nouveau pour afficher une URL complète une seule fois.",
    createHtml:
      '<a class="text-link" href="#inbound-webhooks">Créez un webhook entrant</a> sur cette page pour obtenir une URL prête à copier dans Zapier/Make.',
  },
};

export default fr;
