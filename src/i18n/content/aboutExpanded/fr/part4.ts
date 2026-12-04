import type { AboutExpandedOverlay } from "../index";

export default {
  "lcd-i2c-alternative": [
    {
      html: `Le mode parallèle utilise six lignes GPIO plus la commande du rétroéclairage : c’est serré sur un Uno surmonté d’un W5100. Les modules I²C (généralement à PCF8574) n’ont besoin que de SDA/SCL, ce qui libère des broches pour des sondes supplémentaires ou le <a class="text-link" href="/about/backlight-pwm-options">rétroéclairage en PWM</a>. La contrepartie : une bibliothèque de plus, des cavaliers d’adresse et un timing de bus partagé avec d’éventuels futurs capteurs I²C.`,
    },
    {
      alt: `Comparaison du nombre de broches d’un LCD parallèle et d’un module I²C sur Arduino Uno`,
      caption: `Les modules I²C réduisent l’usage des GPIO à deux lignes de données plus l’alimentation : utile quand les broches SPI sont réservées.`,
    },
    { text: `Le calcul du budget de broches` },
    {
      html: `Consultez les <a class="text-link" href="/about/spi-pins-ethernet-reserved">broches SPI réservées</a> et le <a class="text-link" href="/about/liquid-crystal-gpio-map">plan du mode parallèle</a> : deux lignes DHT22 plus six lignes LCD laissent peu de marge. L’I²C récupère quatre à six broches selon le câblage.`,
    },
    { text: `Notes de migration` },
    {
      items: [
        `Installez la bibliothèque **LiquidCrystal I²C** et réglez l’adresse du module (souvent 0x27).`,
        `Recâblez **SDA/SCL**. A4/A5 sur les Uno classiques.`,
        `Mettez à jour les chaînes affichées dans <a class="text-link" href="/about/lcd-local-display-format">format du LCD</a> : la largeur en caractères ne change pas.`,
      ],
    },
    { text: `Quand rester en parallèle` },
    {
      html: `Si votre empilement de shields fonctionne déjà et que les broches suffisent, le mode parallèle reste plus simple : <a class="text-link" href="/about/arduino-dht22-lcd">présentation du DHT22 et du LCD</a>. Envisagez l’I²C pour ajouter une troisième sonde ou un <a class="text-link" href="/about/backlight-pwm-options">rétroéclairage en PWM</a> sur un plan de broches encombré.`,
    },
  ],

  "weather-api-parallel-path": [
    {
      html: `Les sondes du garage vous disent ce qui s’est passé à l’intérieur. Un appel parallèle à une API météo vous dit ce que l’atmosphère a apporté : utile pour rapprocher les <a class="text-link" href="/about/infiltration-wind-drafts">infiltrations dues au vent</a>, les minimales prévues et les jointures en tableur décrites dans <a class="text-link" href="/about/charting-with-spreadsheets">graphiques en tableur</a>. Cet appel ne doit pas bloquer le rendu SSR des sondes si le fournisseur météo est lent.`,
    },
    {
      alt: `Flèches de requêtes parallèles du serveur vers le JSON des sondes et l’API météo, fusionnées au rendu SSR`,
      caption: `Le serveur récupère en même temps les flux des sondes et l’API météo, pour que des prévisions lentes ne bloquent pas les températures en direct.`,
    },
    { text: `Stratégie de récupération` },
    {
      html: `Utilisez <code>Promise.allSettled</code> ou un équivalent : un échec de récupération des sondes doit tout de même renvoyer la page en 200 avec une carte d’erreur ; un échec météo supprime simplement la prévision de la barre latérale. Les délais d’attente suivent les modèles de la <a class="text-link" href="/about/home-page-probe-fetch">récupération des sondes sur la page d’accueil</a>.`,
    },
    { text: `Usage des données` },
    {
      items: [
        `**Affichage uniquement** : contexte de température/humidité extérieure sur le tableau de bord.`,
        `**Enrichissement des CSV** : jointure par tranche horaire lors de l’analyse des exports.`,
        `**Pas pour le pilotage** : ne déclenchez pas d’alerte de gel sur la seule base des prévisions.`,
      ],
    },
    { text: `Secrets et cache` },
    {
      html: `Les clés d’API météo sont stockées dans les <a class="text-link" href="/about/env-secrets-cloudflare">secrets Cloudflare</a>. Mettez les réponses en cache plus longtemps que le TTL des sondes : la page sur la <a class="text-link" href="/about/caching-feed-responses">mise en cache des flux</a> compare les besoins de fraîcheur.`,
    },
  ],

  "group-membership-model": [
    {
      html: `Les utilisateurs appartiennent à un ou plusieurs groupes enregistrés dans la base Postgres : en général les utilisateurs inscrits par défaut, les membres payants avec accès CSV et les administrateurs qui traitent les messages de contact. Les routes serveur vérifient l’appartenance aux groupes avant de débloquer l’<a class="text-link" href="/about/stripe-csv-subscription">export CSV</a> ou les outils du <a class="text-link" href="/about/admin-dashboard-features">tableau de bord d’administration</a>, plutôt que d’éparpiller des listes d’e-mails autorisés dans le code.`,
    },
    {
      alt: `Compte utilisateur relié aux groupes membre et administrateur, avec des indicateurs de fonctionnalités`,
      caption: `Les lignes de groupe dans la base Postgres déterminent l’export CSV, les fonctions de facturation et l’accès aux routes d’administration.`,
    },
    { text: `Groupes courants` },
    {
      items: [
        `**default** : flux et historique pour les utilisateurs connectés.`,
        `**member** : abonnement Stripe actif pour le CSV.`,
        `**admin** : recherche d’utilisateurs et <a class="text-link" href="/about/contact-form-admin-review">traitement des messages de contact</a>.`,
      ],
    },
    { text: `Points de contrôle` },
    {
      html: `Vérifiez les groupes dans le middleware Astro et les gestionnaires d’API : <a class="text-link" href="/about/middleware-auth-patterns">modèles de middleware</a>. Les webhooks ajoutent le groupe member après un paiement réussi ; une résiliation le retire. Ne faites jamais confiance à une appartenance déclarée côté client.`,
    },
    { text: `Socle d’authentification` },
    {
      html: `Le parcours d’inscription décrit dans <a class="text-link" href="/about/sign-in-flow">le parcours de connexion</a> attribue le groupe par défaut. La session web repose sur un cookie HttpOnly signé, émis par Better Auth au sein de l’application et vérifié côté serveur tout au long du <a class="text-link" href="/about/cookie-session-lifecycle">cycle de vie de la session</a>.`,
    },
  ],

  "display-preferences-deep-dive": [
    {
      html: `Les préférences d’affichage, une fois connecté, déterminent les panneaux visibles sur l’accueil, l’usage ou non des degrés Celsius et la ville qui fournit le contexte météo extérieur. Elles sont enregistrées sur le compte, de sorte que chaque navigateur que vous utilisez affiche les mêmes réglages par défaut.`,
    },
    { text: `Ce que vous pouvez modifier` },
    {
      items: [
        `**Afficher les panneaux des sondes** sur l’accueil public lorsque vous êtes connecté.`,
        `**Afficher la météo** à côté des relevés intérieurs pour le contexte extérieur.`,
        `**Préférer les Celsius** pour les graphiques et les cartes.`,
        `**Thème** clair, sombre ou système.`,
      ],
    },
    { text: `Où les modifier` },
    {
      html: `Ouvrez <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a>. Les changements s’appliquent au prochain chargement de l’accueil. Les libellés des clés de sonde et les URL de flux se trouvent dans Devices : voir <a class="text-link" href="/about/configuring-temperature-feeds">configurer les flux de température</a>.`,
    },
  ],

  "cold-snap-playbook": [
    {
      html: `Une alerte de gel n’est utile que si quelqu’un sait quoi faire ensuite. Ce guide d’intervention couvre la veille d’une vague de froid, le moment où l’alerte se déclenche et le lendemain matin, pour que ProbeHarbor devienne une boucle de réaction, pas seulement un graphique.`,
    },
    { text: `Avant la vague de froid` },
    {
      items: [
        `Vérifiez que le <a class="text-link" href="/about/freeze-protection-thresholds">seuil de gel</a> correspond à votre zone la plus froide (souvent quelques degrés au-dessus du gel franc).`,
        `Activez l’e-mail dans <a class="text-link" href="/dashboard/alerts?tab=settings#alert-section-essentials">Alerts → When to alert</a> (ainsi que les notifications push, et les SMS avec Pro), voir le <a class="text-link" href="/about/alert-channel-cookbook">guide des canaux d’alerte</a>.`,
        `Activez les entrées de prévision / gel NWS (US) pour être prévenu avant que l’air intérieur ne chute.`,
        `Envoyez une <strong>alerte de test</strong> depuis Alerts ou Devices pendant que vous êtes réveillé.`,
      ],
    },
    { text: `Quand une alerte se déclenche` },
    {
      items: [
        `**Accusez-en réception** (« I’m on it ») : les rappels s’arrêtent jusqu’à ce que l’espace repasse au-dessus de votre seuil, et les escalades sont suspendues si vous utilisez des playbooks.`,
        `Vérifiez la sonde la plus froide et si une porte est restée ouverte.`,
        `Si vous ne pouvez pas intervenir, passez le relais par SMS aux membres du foyer.`,
        `Laissez le contournement des heures calmes activé pour le gel et les prévisions, afin que les alertes nocturnes arrivent quand même.`,
      ],
    },
    { text: `Après la vague de froid` },
    {
      html: `Examinez l’historique des minimales nocturnes, ajustez le seuil si vous avez été prévenu trop tard ou trop souvent, et lisez l’<a class="text-link" href="/about/temperature-probe-case-study">étude de cas sur les sondes</a> pour les leçons de placement. Invitez votre famille grâce au <a class="text-link" href="/about/household-sharing-walkthrough">guide du partage avec le foyer</a> pour qu’une seule personne ne soit pas la seule à intervenir. Surveillez les risques de fonte et de fuite avec le <a class="text-link" href="/about/freeze-thaw-flood-playbook">guide gel → dégel et inondation</a>.`,
    },
    { text: `Liste de contrôle du produit` },
    {
      items: [
        `Dashboard → Alerts → When to alert (gel en °F + e-mail)`,
        `Dashboard → Alerts → Send a test now`,
        `Facultatif : étapes de playbook si pas d’accusé de réception après N minutes`,
        `Facultatif : invitations du foyer + lien de partage familial en direct gratuit`,
        `Facultatif : activez le <a class="text-link" href="/about/time-to-freeze">temps avant le gel</a> avant de dormir ou de partir en voyage`,
      ],
    },
  ],

  "alert-channel-cookbook": [
    {
      html: `ProbeHarbor peut vous joindre par e-mail, messageries, SMS, notifications push du navigateur et webhooks. Le bon mélange dépend du niveau sonore nécessaire pour un gel à 2 h du matin, pas du nombre de cases cochées.`,
    },
    { text: `Canaux Free et Pro` },
    {
      items: [
        `**Free :** e-mail, push navigateur et Android, Discord, Telegram, Slack, Teams, ntfy, Pushover.`,
        `**Pro :** SMS, WhatsApp, webhooks sortants, playbooks temporisés.`,
      ],
    },
    { text: `Méthode de configuration` },
    {
      items: [
        `Commencez par <strong>Alerts → When to alert</strong> : gel en °F + e-mail, puis ouvrez les canaux avancés si vous avez besoin de messageries.`,
        `Renseignez chaque destination (e-mail, téléphone, URL de webhook, identifiant de discussion).`,
        `Enregistrez les réglages d’alerte.`,
        `Cliquez sur <strong>Send test now</strong> et confirmez la réception.`,
        `Ajoutez un second canal pour l’escalade si le premier est ignoré.`,
      ],
    },
    { text: `Canaux ignorés` },
    {
      html: `Un canal coché sans destination est ignoré lorsque les alertes se déclenchent. L’enregistrement vous avertit quand des destinations sont incomplètes : corrigez-les avant de compter sur une couverture de nuit. Pour l’automatisation vers Zapier ou Make, voir <a class="text-link" href="/about/zapier-make-recipes">recettes Zapier et Make</a>.`,
    },
    { text: `Combinaison de départ conseillée` },
    {
      items: [
        `**E-mail** pour garder une trace.`,
        `**Discord ou Slack** pour la visibilité au sein du foyer.`,
        `**SMS (Pro)** pour l’urgence qui réveille.`,
        `**Push** après avoir installé la <a class="text-link" href="/about/install-pwa">PWA</a>.`,
      ],
    },
  ],

  "household-sharing-walkthrough": [
    {
      html: `Le risque de gel concerne tout le foyer. ProbeHarbor vous permet d’inviter des personnes par e-mail pour que chacun voie les mêmes sondes et alertes sans partager un mot de passe unique, et l’offre Free inclut un lien de partage familial en direct pour ceux qui ne veulent pas de compte.`,
    },
    { text: `Parcours d’invitation` },
    {
      items: [
        `Ouvrez Dashboard → Household.`,
        `Saisissez l’e-mail de la personne invitée et envoyez l’invitation.`,
        `Elle crée un compte avec cet e-mail (ou s’y connecte) et accepte.`,
        `Vérifiez qu’elle apparaît dans Members avec le rôle prévu.`,
      ],
    },
    { text: `Lien de partage familial en direct` },
    {
      items: [
        `Ouvrez <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.`,
        `Créez un lien <strong>family live</strong> (inclus dans Free).`,
        `Envoyez l’URL à toute personne qui doit suivre les températures en direct sans se connecter.`,
        `Pro débloque des portées plus larges (historique/métriques) et des expirations pour les invités.`,
      ],
    },
    { text: `Rôles` },
    {
      items: [
        `**Propriétaire / éditeur :** modifie les appareils, les alertes et le partage.`,
        `**Lecture seule :** suit les données en direct et l’historique sans modifier les réglages.`,
      ],
    },
    { text: `Conseils` },
    {
      html: `Envoyez les alertes sur des canaux que le foyer consulte vraiment. Associez le partage au <a class="text-link" href="/about/cold-snap-playbook">guide d’intervention en cas de vague de froid</a> pour que la première personne réveillée sache quoi faire. Les groupes et les restrictions par formule sont traités dans <a class="text-link" href="/about/group-membership-model">le modèle d’appartenance aux groupes</a>.`,
    },
    { text: `Plusieurs biens` },
    {
      html: `Les portefeuilles Pro peuvent surveiller plusieurs biens. Commencez par un seul espace de foyer, validez les alertes, puis étendez : voir les <a class="text-link" href="/pricing">tarifs</a> pour les limites des portefeuilles.`,
    },
  ],

  "esphome-shelly-recipes": [
    {
      html: `Beaucoup de garages utilisent déjà des modules <strong>ESPHome</strong> ou <strong>Shelly</strong> pour l’éclairage, les portes et le climat. Pas besoin d’un sketch Arduino sur mesure pour alimenter ProbeHarbor : envoyez en POST le même JSON typé <code>sensors[]</code> que l’API d’ingestion accepte, depuis n’importe quel client HTTPS de votre réseau local.`,
    },
    { text: `Avant d’écrire le YAML` },
    {
      items: [
        `Créez un <strong>appareil push</strong> dans <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> (un clic) et copiez l’URL d’ingestion.`,
        `Envoyez un POST de test (curl ou firmware) : les clés sont importées automatiquement ; renommez-les ensuite si vous le souhaitez.`,
        `Gardez Mosquitto en local si vous voulez : voir le <a class="text-link" href="/about/adding-devices">pont MQTT</a> ou l’<a class="text-link" href="/integrations/home-assistant">intégration HACS</a> pour faire tourner les deux en parallèle.`,
      ],
    },
    { text: `Modèle ESPHome` },
    {
      html: `Activez le composant <code>http_request</code>, interrogez votre sonde DHT/BME à intervalle régulier et envoyez en POST un corps JSON avec les types <code>temperature</code> et <code>humidity</code>. Stockez l’URL d’ingestion dans <code>secrets.yaml</code> et ne commitez jamais la clé de l’appareil.`,
    },
    {},
    {
      html: `YAML complet avec corps en lambda : <a class="text-link" href="https://probeharbor.dev/developers/integrations/esphome-shelly">documentation développeur</a> · référence du format dans <a class="text-link" href="/about/ingest-and-webhooks">ingestion et webhooks</a>.`,
    },
    { text: `Contact de porte Shelly` },
    {
      html: `Sur un Shelly Plus / Gen2, déclenchez un POST HTTP quand l’entrée de la porte de garage change d’état. Utilisez <code>kind: door</code> avec <code>bool: true</code> quand elle est ouverte et <code>false</code> quand elle est fermée. Associez la clé (par exemple <code>garage_door</code>) dans Devices. Vous envisagez un Shelly H&amp;T comme capteur de gel ? Voir <a class="text-link" href="/compare/shelly">ProbeHarbor vs Shelly H&amp;T</a>.`,
    },
    {},
    { text: `Que faire des données porte + température` },
    {
      html: `Combinez un capteur de porte et les seuils de gel avec Dashboard → Alerts → <strong>Rules</strong>. Pas à pas : <a class="text-link" href="/about/garage-door-cold-playbook">guide porte de garage + froid</a>. Associez-le au <a class="text-link" href="/about/cold-snap-playbook">guide d’intervention en cas de vague de froid</a> pour les étapes de réaction du foyer.`,
    },
  ],

  "garage-door-cold-playbook": [
    {
      html: `Une porte de garage ouverte par une nuit froide peut faire chuter rapidement les relevés intérieurs, parfois avant que votre seuil de gel principal ne vous ait prévenu sur la seule température. Ce guide associe un <strong>contact de porte</strong> à une <strong>règle d’alerte combinée</strong> pour que le foyer reçoive un signal clair : il faut fermer la porte.`,
    },
    { text: `Options matérielles` },
    {
      items: [
        `**Entrée de porte Shelly**. POST HTTP à l’ouverture/fermeture (voir les <a class="text-link" href="/about/esphome-shelly-recipes">recettes ESPHome et Shelly</a>).`,
        `**Capteur binaire ESPHome** : incluez <code>door</code> dans le même POST d’ingestion que votre sonde de température.`,
        `**Home Assistant** : reflétez un <code>binary_sensor</code> existant via l’<a class="text-link" href="/integrations/home-assistant">intégration HACS</a> ou le pont MQTT.`,
      ],
    },
    { text: `Associer les capteurs dans Devices` },
    {
      items: [
        `Vérifiez qu’au moins une sonde de **température** remonte dans Home.`,
        `Vérifiez que la clé **door** affiche Open/Closed (type bool).`,
        `Nommez clairement les sondes (par exemple « Porte de garage », « Vide sanitaire ») : les règles peuvent filtrer sur une partie du libellé.`,
      ],
    },
    { text: `Créer une règle combinée` },
    {
      html: `Ouvrez <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts</a>, dépliez <strong>Rules</strong> et ajoutez une règle avec <strong>toutes</strong> ces conditions :`,
    },
    {
      items: [
        `**Door open** : se déclenche tant que le contact indique « ouvert ».`,
        `**Temperature below threshold** : utilise votre seuil de gel (ou une valeur personnalisée en °F par condition).`,
        `Facultatif : **Door open longer than (minutes)** au lieu de l’ouverture instantanée : réduit le bruit des allers-retours rapides à la voiture.`,
      ],
    },
    {
      html: `Exemple de nom : <em>Porte de garage ouverte par temps froid</em>. Enregistrez les réglages d’alerte, puis envoyez une <strong>alerte de test</strong> depuis la même page.`,
    },
    { text: `Quand l’alerte se déclenche` },
    {
      items: [
        `Accusez réception de l’alerte pour suspendre les escalades si vous utilisez des playbooks.`,
        `Fermez la porte : les relevés remontent souvent en quelques minutes.`,
        `Si la température continue de baisser, suivez le <a class="text-link" href="/about/cold-snap-playbook">guide d’intervention en cas de vague de froid</a> (chauffages d’appoint, robinets qui gouttent, SMS au foyer).`,
      ],
    },
    { text: `Conseils de réglage` },
    {
      items: [
        `Utilisez une **durée d’ouverture** (15–30 min) si les ouvertures courtes ne doivent pas notifier.`,
        `Ajoutez des déclencheurs de **chute rapide** ou de prévision pour les vagues de froid régionales, sans dépendre de la seule porte.`,
        `Activez le push, ou les SMS avec Pro, quand l’e-mail n’est pas assez bruyant la nuit : voir le <a class="text-link" href="/about/alert-channel-cookbook">guide des canaux d’alerte</a>.`,
      ],
    },
  ],

  "freeze-thaw-flood-playbook": [
    {
      html: `Les vagues de froid fissurent les raccords et les cycles de dégel libèrent l’eau de fonte. Les alertes de gel protègent les tuyaux ; les <strong>contacts d’eau</strong> détectent l’inondation qui suit. Ce guide complète le <a class="text-link" href="/about/cold-snap-playbook">guide d’intervention en cas de vague de froid</a> : où placer les capteurs, en quoi la détection automatique d’inondation diffère des Rules, et pourquoi le mode vacances vous réveille quand même en cas d’eau.`,
    },
    { text: `Où apparaissent les inondations de dégel` },
    {
      items: [
        `**Bac du chauffe-eau / chauffage du garage** : gouttes lentes après un fort gel ou un déclenchement de la soupape de sécurité.`,
        `**Buanderie et éviers techniques** : arrivées d’eau et refoulements d’évacuation quand la glace fond.`,
        `**Puisards et points bas du vide sanitaire** : eau de fonte et nappe phréatique après le dégel extérieur.`,
        `**Cavités des murs extérieurs** : barrages de glace et tuyaux qui dégèlent imbibent l’isolation avant que vous ne voyiez quoi que ce soit à l’étage.`,
      ],
    },
    { text: `Placer les contacts d’eau` },
    {
      items: [
        `Utilisez un capteur ou une sonde d’eau capable d’envoyer en POST un booléen <code>flood</code> (ou nommé leak) : voir la page de l’accessoire <a class="text-link" href="/leak-puck">leak contact puck</a> pour le modèle de nomenclature.`,
        `Posez le capteur là où l’eau s’accumule en premier (bac, point bas du sol), pas sur une étagère sèche.`,
        `Envoyez l’ingestion par push depuis le même appareil ESP que votre sonde de gel si le Wi‑Fi le permet, ou depuis un second appareil push.`,
        `Vérifiez que la clé affiche <strong>Dry</strong> dans Home avant de compter sur la couverture de nuit.`,
      ],
    },
    { text: `Inondation automatique ou Rules` },
    {
      items: [
        `**Inondation automatique** : une fois les alertes activées, les contacts flood/leak mouillés notifient d’eux-mêmes. Pas besoin de règle personnalisée pour « capteur mouillé ».`,
        `**Rules → flood** : à utiliser uniquement pour des combinaisons (mouillé ET porte ouverte, mouillé ET froid, filtres de durée).`,
        `**Porte / mouvement / alimentation** : ces types nécessitent toujours des Rules ; ils ne se déclenchent jamais automatiquement comme l’inondation.`,
      ],
    },
    { text: `Le mode vacances et la mise en sourdine laissent passer les alertes d’inondation` },
    {
      html: `Une courte mise en sourdine suspend les alertes de seuil de gel pendant que vous travaillez dans une travée froide. Le mode vacances ne coupe que les alertes de routine (vitesse de variation, règles, batterie, récapitulatifs) : <strong>les alertes de gel, de prévision/NWS et d’inondation sont toujours envoyées</strong>, pour qu’une maison vide ne passe à côté ni d’un gel ni d’un capteur mouillé.`,
    },
    { text: `Quand un capteur détecte de l’eau` },
    {
      items: [
        `Accusez réception de l’alerte pour suspendre les escalades de playbook si vous en utilisez.`,
        `Fermez la vanne d’arrivée la plus proche ; vérifiez la soupape de sécurité T&amp;P du chauffe-eau et tout chemin d’écoulement lié à un barrage de glace.`,
        `Photographiez la zone mouillée et exportez un dossier de sinistre depuis l’historique si votre assureur demande des preuves : <a class="text-link" href="/claims-pack">dossier de sinistre</a>.`,
        `Ne replacez ou ne séchez le capteur qu’une fois la fuite arrêtée, pour ne pas réinitialiser le capteur alors que l’eau coule encore.`,
      ],
    },
    { text: `Liste de contrôle du produit` },
    {
      items: [
        `Dashboard → Alerts activé (gel + inondation automatique)`,
        `Au moins une clé flood/leak indiquant Dry dans Home`,
        `Alerte de test depuis Alerts pendant que les capteurs sont secs`,
        `Facultatif : SMS/push au foyer pour les détections d’eau nocturnes`,
        `Facultatif : <a class="text-link" href="/about/time-to-freeze">temps avant le gel</a>, pour que la marge avant le gel et l’inondation partagent les mêmes canaux`,
      ],
    },
  ],

  "time-to-freeze": [
    {
      html: `Une alerte de seuil se déclenche quand une sonde a déjà franchi votre seuil de gel en °F. L’<strong>horloge du temps avant le gel</strong> estime le nombre d’heures restantes avant que cet espace n’atteigne le seuil, à partir du retard de cette zone non chauffée sur l’air extérieur. Utilisez-la une fois le kit en service, pas comme guide de câblage.`,
    },
    { text: `Quatre niveaux de risque de froid` },
    {
      items: [
        `**Seuil** : température de la sonde en °F égale ou inférieure à votre réglage de gel (toutes les formules).`,
        `**Horloge du temps avant le gel** : heures restantes avant le seuil, selon le retard de cet espace sur l’extérieur (toutes les formules).`,
        `**Prévisions extérieures Member** : alertes de gel prédictives à partir des prévisions extérieures.`,
        `**NWS avec Pro** : alertes officielles de gel et de froid du National Weather Service (US) pour votre secteur.`,
      ],
    },
    { text: `Ce qu’utilise le modèle de retard` },
    {
      html: `L’horloge compare l’historique de la sonde intérieure au contexte extérieur et estime à quelle vitesse ce garage, ce vide sanitaire ou cet atelier se refroidit vers votre seuil. Des ouvertures de porte courtes et des sursauts du capteur peuvent faire varier l’estimation ; considérez-la comme une marge de manœuvre, pas comme un chronomètre. Complétez avec les leçons de placement des <a class="text-link" href="/about/freeze-protection-thresholds">seuils de gel</a> et du <a class="text-link" href="/about/cold-snap-playbook">guide d’intervention en cas de vague de froid</a>.`,
    },
    { text: `L’activer dans Alerts` },
    {
      items: [
        `Ouvrez <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts → When to alert</a>.`,
        `Confirmez un seuil de gel (°F) et au moins un canal d’envoi (e-mail avec Free).`,
        `Laissez les alertes activées pour que les avertissements de temps avant le gel puissent partir avant que la sonde ne franchisse le seuil.`,
        `Envoyez une <strong>alerte de test</strong> pendant que vous êtes réveillé, pour que le foyer ait confiance dans ses canaux.`,
      ],
    },
    { text: `Quand agir selon la marge` },
    {
      items: [
        `**Moins de ~4 heures** : traitez-le comme un gel imminent : faites goutter les robinets, fermez les portes, escaladez par SMS au foyer.`,
        `**Moins de ~12 heures** : préparez-vous avant de dormir ou de partir : vérifiez les canaux, contrôlez la zone la plus froide.`,
        `**Marge plus longue** : signal utile pour planifier ; vérifiez tout de même que les seuils correspondent à la sonde la plus froide proche des tuyaux.`,
      ],
    },
    { text: `Voir aussi` },
    {
      html: `Après un dégel, surveillez les contacts d’eau avec le <a class="text-link" href="/about/freeze-thaw-flood-playbook">guide gel → dégel et inondation</a>. La comparaison des formules pour les niveaux prévisions et NWS se trouve sur la page des <a class="text-link" href="/pricing">tarifs</a>.`,
    },
  ],

  "home-assistant-notify-recipes": [
    {
      html: `ProbeHarbor peut réveiller la maison via Home Assistant : notification push sur mobile, synthèse vocale sur une enceinte ou clignotement d’une lampe, tandis que l’e-mail et les SMS restent des secours hors bande. Utilisez ces recettes si Home Assistant tourne déjà sur votre réseau local.`,
    },
    { text: `Option A. Intégration HACS (lien de partage)` },
    {
      items: [
        `Créez un lien <strong>family live</strong> ou un lien de partage Pro dans <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.`,
        `Installez l’<a class="text-link" href="/integrations/home-assistant">intégration HACS ProbeHarbor</a> et faites-la pointer vers cette URL.`,
        `Créez une automatisation sur <code>sensor.*_temperature</code> sous votre seuil de gel qui appelle <code>notify.mobile_app_…</code> ou <code>tts.speak</code>.`,
      ],
    },
    { text: `Option B : webhook d’alerte sortant (Pro)` },
    {
      items: [
        `Activez le webhook sortant dans Dashboard → Alerts (Pro).`,
        `Dans HA, créez une automatisation déclenchée par <code>webhook</code> (ou utilisez la voie de notification REST de l’application compagnon HA).`,
        `Associez les champs JSON de ProbeHarbor (<code>title</code>, <code>body</code>, <code>kind</code>) à <code>notify</code> ou <code>tts.cloud_say</code>.`,
      ],
    },
    {},
    { text: `Option C : mise en sourdine entrante depuis HA` },
    {
      html: `Quand vous travaillez dans une travée froide, appelez le webhook entrant de ProbeHarbor (<code>action=snooze</code> ou <code>vacation</code>) depuis un script HA pour suspendre les alertes de seuil pendant votre travail (snooze) ou les alertes de routine pendant un voyage (vacation), sans ouvrir le tableau de bord. Guide : <a class="text-link" href="/about/ingest-and-webhooks">ingestion et webhooks</a>.`,
    },
    { text: `Gardez un canal hors bande` },
    {
      html: `Les notifications locales échouent quand le réseau local ou l’hôte HA est en panne. Laissez l’e-mail et le push de ProbeHarbor activés (et les SMS avec Pro) pour que le risque de gel atteigne quand même un téléphone qui n’est pas sur le même Wi‑Fi.`,
    },
  ],

  "personal-weather-stations": [
    {
      html: `Les identifiants de ville OpenWeather suffisent pour une prévision régionale approximative. Si une station <strong>Ambient Weather</strong> ou <strong>WeatherFlow Tempest</strong> tourne déjà dans votre jardin, ProbeHarbor peut lire la température et l’humidité extérieures de <em>votre</em> terrain, et utiliser ses coordonnées pour les alertes de gel NWS (US) et de prévision. Une Tempest suffit-elle à vous prévenir du gel des canalisations ? Voir <a class="text-link" href="/compare/tempest">ProbeHarbor vs Tempest</a>.`,
    },
    { text: `Dashboard → Settings` },
    {
      items: [
        `Ouvrez <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a> → Live display.`,
        `Dans <strong>Outdoor weather source</strong>, choisissez Ambient ou WeatherFlow.`,
        `Saisissez les identifiants de votre station (voir ci-dessous) et enregistrez.`,
        `Vérifiez que la carte météo Live affiche le nom de votre station.`,
      ],
    },
    { text: `Ambient Weather` },
    {
      items: [
        `**Adresse MAC** : affichée sur le tableau de bord Ambient pour votre station.`,
        `**Clé d’API**, depuis ambientweather.net → Account → API keys (votre clé personnelle).`,
        `Opérateur du site : définissez <code>AMBIENT_APPLICATION_KEY</code> dans les secrets du Worker (clé d’application développeur).`,
      ],
    },
    { text: `WeatherFlow Tempest` },
    {
      items: [
        `**Identifiant de station** : tempestwx.com → réglages de la station.`,
        `**Jeton d’accès personnel**. Settings → Data Authorizations → Create token.`,
        `Les relevés utilisent la température et l’humidité de l’air extérieur de votre Tempest.`,
      ],
    },
    { text: `Ce qui se met à jour automatiquement` },
    {
      html: `La carte extérieure de l’accueil, l’écart intérieur/extérieur dans l’historique, les alertes de gel sur prévision, les avis de gel NWS et le contexte de la liste de contrôle des vagues de froid utilisent tous la source configurée. OpenWeather reste la solution de repli si la récupération depuis votre station échoue.`,
    },
    { text: `Reproduire aussi les données de la station via l’ingestion` },
    {
      html: `Vous préférez envoyer chaque capteur dans l’historique de ProbeHarbor ? Utilisez les <a class="text-link" href="/about/esphome-shelly-recipes">recettes ESPHome/Shelly</a>, le <a class="text-link" href="/nodered/mqtt-to-probeharbor.json">flux MQTT Node-RED</a> ou Home Assistant HACS : c’est indépendant de la carte météo extérieure.`,
    },
  ],
} satisfies AboutExpandedOverlay;
