import type { CompareGuideOverlay } from "../index";

export default {
  "diy-mqtt": {
    title: "ProbeHarbor vs MQTT maison",
    seoTitle: "Alertes gel MQTT : Node-RED auto-hébergé ou service hébergé",
    headline: "Alertes gel en MQTT maison : Node-RED auto-hébergé vs une couche d’alertes hébergée",
    description:
      "Mosquitto et Node-RED pour vos alertes gel ? Ce qu’exige une installation auto-hébergée fiable (auth, TLS, SMS) et comment relayer MQTT vers un service.",
    competitor: "MQTT maison / Node-RED",
    summary:
      "Un broker Mosquitto et Node-RED peuvent alerter du gel dans un garage, et si vous les faites déjà tourner de façon sécurisée, ils suffisent peut-être. Le travail est aux marges : authentification et TLS sous Mosquitto 2.0, un nœud e-mail ou Twilio, et une machine qui reste allumée. ProbeHarbor peut assurer le dernier kilomètre : gardez MQTT sur votre réseau local et relayez les mesures en HTTPS.",
    lede: "Une installation MQTT maison fonctionne : un ESP publie sur Mosquitto, Node-RED compare la mesure à un seuil et un nœud e-mail ou SMS envoie l’alerte. Le plus dur est de la rendre fiable. Depuis Mosquitto 2.0, il faut configurer l’authentification avant que les clients puissent se connecter, et Mosquitto prévient que, sans TLS, les mots de passe circulent en clair. L’éditeur Node-RED n’est pas sécurisé par défaut. L’e-mail demande le module node-red-node-email, les SMS un compte Twilio (environ 0,0083 $ par message aux États-Unis plus 1,15 $ par mois pour le numéro, hors frais d’opérateur), et la machine qui fait tourner le tout doit rester allumée. ProbeHarbor peut servir de couche d’alertes externe : gardez MQTT en local, relayez les mesures vers /api/ingest/mqtt et laissez-le envoyer les alertes e-mail, messagerie et SMS, ainsi qu’une alerte de coupure quand votre machine se tait.",
    whenProbeHarbor: [
      "Vous voulez des alertes gel et fuite par SMS, e-mail ou push sans câbler Twilio vous-même",
      "Les membres du foyer ont besoin d’un accès sans VPN vers votre Raspberry Pi",
      "Vous utilisez toujours ESP/Arduino : envoi HTTPS ou passerelle MQTT→HTTP",
    ],
    whenOther: [
      "Vous faites déjà tourner Mosquitto avec authentification et TLS, et Node-RED avec adminAuth, et aimez les entretenir",
      "Toutes les automatisations doivent rester sur votre réseau local, sans dépendance au cloud",
      "Vous n’avez besoin que d’e-mails, ou de quelques SMS par mois via votre propre compte Twilio",
      "Vous avez besoin de protocoles industriels que ProbeHarbor ne parle pas",
    ],
    diySteps: [
      "Gardez votre broker et vos flux. Créez un compte ProbeHarbor gratuit et un appareil push dans Dashboard → Devices, puis copiez sa clé.",
      'Importez le <a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>flux Node-RED</a> prêt à l’emploi ou suivez la <a class="text-link" href="/about/mqtt-bridge">recette de passerelle MQTT</a>. Il s’abonne à un sujet, envoie au plus une mesure par minute et la poste sur <code>/api/ingest/mqtt</code> avec la clé de l’appareil.',
      'Si vos capteurs publient en Celsius ou avec leurs propres noms de champs, convertissez-les d’abord dans un nœud fonction ; le <a class="text-link" href="/integrations/node-red#your-topics">guide Node-RED</a> montre comment.',
      "Dans Dashboard → Alerts, réglez le seuil de gel et activez l’alerte de coupure. Si le Pi, le broker ou Node-RED cesse de relayer, ProbeHarbor remarque le silence et vous prévient, ce qu’une installation ne peut pas faire elle-même quand c’est elle qui est en panne.",
      "Gardez les automatisations locales dans Node-RED ou Home Assistant ; ProbeHarbor n’a besoin que des mesures que vous relayez.",
    ],
    limitations: [
      "Les alertes dépendent de votre connexion internet et du service ProbeHarbor ; une installation entièrement locale continue de fonctionner sans internet.",
      "Les mesures quittent votre réseau. Si elles ne le doivent jamais, restez auto-hébergé.",
      "Le point d’accès MQTT ne lit que le contenu et ignore le sujet : c’est la clé de l’appareil qui détermine à quel appareil appartient une mesure.",
      "Les alertes SMS et webhook nécessitent Pro (10 $ par mois), au lieu de payer Twilio au message.",
    ],
    rows: [
      {
        capability: "Entretien du broker / serveur",
        probeharbor: "Hébergé (aucun Mosquitto à mettre à jour)",
        other: "Vous gérez authentification, TLS et mises à jour",
      },
      {
        capability: "Alertes gel et fuite",
        probeharbor: "Canaux intégrés + compte à rebours avant gel",
        other: "Flux Node-RED + nœud e-mail ou Twilio",
      },
      {
        capability: "Coût des SMS",
        probeharbor: "Inclus dans Pro (10 $/mois)",
        other:
          "Twilio : ~0,0083 $ par SMS aux États-Unis + 1,15 $/mois pour le numéro, plus frais d’opérateur",
      },
      {
        capability: "Alerte quand votre propre installation tombe",
        probeharbor: "Oui, alerte de coupure envoyée depuis le cloud",
        other: "Nécessite une supervision externe séparée",
      },
      {
        capability: "Ingestion depuis l’ESP",
        probeharbor: "Clé d’appareil HTTPS ou passerelle MQTT",
        other: "Conception des sujets MQTT",
      },
      {
        capability: "Historique et CSV",
        probeharbor: "Sur les offres payantes",
        other: "Influx/Postgres à gérer vous-même",
      },
      {
        capability: "Partage avec la famille",
        probeharbor: "Invitations au foyer",
        other: "VPN ou proxy inverse",
      },
    ],
    faqs: [
      {
        question: "Puis-je garder MQTT et utiliser ProbeHarbor ?",
        answer:
          "Oui. Gardez Mosquitto ou Home Assistant sur votre réseau local pour les automatisations locales et relayez les topics choisis en HTTPS. ProbeHarbor sert de couche externe pour les alertes gel/fuite et l’historique.",
      },
      {
        question: "Dois-je gérer Twilio moi-même ?",
        answer:
          "Non. Les canaux push et messagerie sont hébergés sur tous les forfaits, et les SMS sur Pro. Avec un MQTT maison, il faut généralement câbler Twilio ou l’e-mail vous-même et garder cette pile en ligne.",
      },
      {
        question: "Où trouver la recette de passerelle MQTT ?",
        answer:
          "Sur probeharbor.dev/about/mqtt-bridge, et l’intégration HACS sur probeharbor.dev/integrations/home-assistant.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "Mosquitto : méthodes d’authentification",
        },
        {
          label: "Mosquitto : mosquitto.conf (les mots de passe exigent TLS)",
        },
        {
          label: "Mosquitto : certificats TLS",
        },
        {
          label: "Node-RED : sécuriser l’éditeur",
        },
        {
          label: "node-red-node-email",
        },
        {
          label: "Tarifs SMS Twilio aux États-Unis",
        },
      ],
    },
  },
  govee: {
    title: "ProbeHarbor vs Govee",
    seoTitle: "Alternative DIY à Govee pour les alertes gel au garage",
    headline: "Une alternative DIY à Govee pour les alertes gel au garage",
    description:
      "Les capteurs Govee sont bon marché, avec alertes dans l’appli et sans abonnement. Une sonde ESP32 à 25 $ ajoute e-mail, SMS et alerte de coupure. Limites.",
    summary:
      "Les capteurs Govee sont le choix économique et simple quand une notification dans l’appli suffit : le H5075 Bluetooth coûte 27,99 $, sans abonnement. Une sonde ESP32 DIY se justifie si vous voulez des alertes hors de l’appli, être prévenu quand le capteur se tait, ou un détecteur de fuite sur le même compte.",
    lede: "Govee fabrique des thermo-hygromètres bon marché. Le H5075, Bluetooth uniquement, coûte 27,99 $, et les modèles Wi‑Fi comme le H5179, ou le R1 avec sa passerelle, envoient leurs mesures quand vous êtes absent, tous sans abonnement et avec jusqu’à deux ans de données exportables sur certains modèles. Les alertes sont des notifications dans l’appli quand une mesure sort de votre plage ; les pages Govee consultées ne mentionnent ni e-mail ni SMS. La voie DIY, c’est un ESP32 avec une sonde étanche, environ 25 $ de pièces, qui envoie à ProbeHarbor, capable d’alerter par e-mail, messagerie et SMS (Pro), et de prévenir quand la sonde se tait.",
    whenProbeHarbor: [
      "Vous voulez des alertes hors de l’appli : e-mail, messageries, SMS ou webhooks",
      "Vous voulez être prévenu quand le capteur se tait, pas seulement quand il sort de la plage",
      "Vous voulez détecteurs de fuite et alertes gel sur un seul compte, partagé avec votre foyer",
      "Vous voulez des sondes ESP, Pico ou Arduino que vous maîtrisez, ou plusieurs sondes sur une carte",
    ],
    whenOther: [
      "Une notification dans l’appli vous suffit et vous voulez le capteur prêt à l’emploi le moins cher : le H5075 coûte 27,99 $",
      "Vous utilisez Home Assistant avec une couverture Bluetooth : son intégration officielle Govee Bluetooth lit de nombreux capteurs Govee en local",
      "Vous voulez jusqu’à deux ans d’historique exportable sans abonnement (R1, H5179)",
      "Vous préférez ne rien construire ni flasher",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte.',
      'Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta), qui envoie votre Wi‑Fi et la clé de l’appareil par USB et confirme la première mesure.',
      "Fixez la sonde sur le tuyau le plus froid du garage et alimentez la carte avec un chargeur USB dans un endroit sec.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure, pour être aussi prévenu si la carte ou le Wi‑Fi tombe.",
      'Vous avez déjà des capteurs Govee dans Home Assistant ? Envoyez leurs mesures à ProbeHarbor avec <code>thermaltrace.push</code> (voir le <a class="text-link" href="/integrations/home-assistant#push">guide Home Assistant</a>) pour bénéficier des mêmes alertes.',
    ],
    limitations: [
      "La carte a besoin d’une alimentation USB ; les capteurs Govee tiennent des mois sur piles AA ou AAA.",
      "Pour une seule pièce chauffée, un capteur Govee coûte à peu près autant qu’une carte, une sonde et un chargeur, sans rien à construire.",
      "Les alertes SMS et webhook nécessitent Pro (10 $ par mois).",
      "Vous le construisez : une carte, une sonde et une dizaine de minutes avec le flasheur web.",
    ],
    rows: [
      {
        capability: "Matériel",
        probeharbor: "Votre propre ESP / Pico / Arduino",
        other: "Capteurs Bluetooth ou Wi‑Fi prêts à l’emploi",
      },
      {
        capability: "Mesures à distance",
        probeharbor: "Wi‑Fi directement vers internet",
        other: "Modèles Wi‑Fi (H5179) ou passerelle (R1) ; le H5075 est Bluetooth uniquement",
      },
      {
        capability: "Canaux d’alerte",
        probeharbor:
          "E-mail, push, messageries gratuits ; SMS, webhooks sur Pro ; estimation du temps avant gel",
        other: "Notifications dans l’appli hors plage",
      },
      {
        capability: "Alerte quand le capteur se tait",
        probeharbor: "Oui, alerte de coupure",
        other: "Non mentionné",
      },
      {
        capability: "Prix",
        probeharbor:
          "Environ 25 $ de pièces par sonde ; offre Free, Member 4 $/mois, Pro 10 $/mois",
        other: "H5075 27,99 $ ; R1 affiché à 49,99 $ ; sans abonnement",
      },
      {
        capability: "Export des données",
        probeharbor: "CSV (Member+) et API (Pro)",
        other: "Export depuis l’appli ; 2 ans de données stockées sur certains modèles",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Intégration HACS officielle + envoi depuis HA",
        other: "Intégration officielle Govee Bluetooth (locale)",
      },
    ],
    faqs: [
      {
        question: "Une sonde DIY vaut-elle mieux qu’un capteur Govee ?",
        answer:
          "Pour une pièce chauffée, en général non : un capteur Govee est bon marché et il n’y a rien à construire. Une sonde DIY se justifie si vous voulez des alertes hors de l’appli, être prévenu quand le capteur se tait, un détecteur de fuite sur le même compte ou plusieurs sondes sur une carte.",
      },
      {
        question: "Les capteurs Govee alertent-ils quand on est absent ?",
        answer:
          "Oui avec un modèle Wi‑Fi comme le H5179, ou via une passerelle comme celle du R1. Le H5075, Bluetooth uniquement, exige votre téléphone à portée. Les alertes sont des notifications dans l’appli ; les pages Govee consultées ne mentionnent ni e-mail ni SMS.",
      },
      {
        question: "Les capteurs Govee fonctionnent-ils avec Home Assistant ?",
        answer:
          "Oui. L’intégration officielle Govee Bluetooth de Home Assistant lit de nombreux modèles en local, dont le H5075 et le H5179. De là, vous pouvez envoyer les mesures à ProbeHarbor avec le service thermaltrace.push si vous voulez ses alertes.",
      },
      {
        question: "Lequel a les meilleurs canaux d’alerte gel ?",
        answer:
          "ProbeHarbor : e-mail, push et messageries sur toutes les offres, SMS et webhooks sur Pro, alerte de coupure et estimation du temps avant gel. Govee envoie des notifications dans l’appli.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "Thermomètre connecté GoveeLife R1 (passerelle + capteur)",
        },
        {
          label: "Thermo-hygromètre Wi‑Fi Govee (H5179)",
        },
        {
          label: "Thermo-hygromètre Bluetooth Govee (H5075)",
        },
        {
          label: "Home Assistant : intégration Govee Bluetooth",
        },
      ],
    },
  },
  tempest: {
    title: "ProbeHarbor vs Tempest",
    seoTitle: "Station Tempest vs une sonde antigel DIY pour les tuyaux",
    headline: "Station météo Tempest vs une sonde antigel DIY à l’intérieur",
    description:
      "Une Tempest mesure la météo du jardin, pas le garage où gèlent les tuyaux. Associez-la à une sonde ESP32 à 25 $ : ce que voit chacune, étapes et limites.",
    summary:
      "La Tempest excelle pour la météo du jardin : vent, pluie, foudre et température extérieure, sans abonnement. Le risque de gel des tuyaux est à l’intérieur. Une sonde ESP32 à 25 $ au garage, au vide sanitaire ou à l’atelier surveille la plomberie ; utilisez les deux.",
    lede: "Une Tempest sur un mât vous donne l’air extérieur, le vent, la pluie et la foudre, sans abonnement et avec un flux UDP local que Home Assistant sait lire. Les tuyaux gèlent là où se trouve l’eau, généralement un garage, un vide sanitaire ou un atelier que la station ne voit jamais : les données Tempest n’ont qu’une température de l’air, et elle est extérieure. La réponse DIY : un ESP32 avec une sonde étanche près de la plomberie, environ 25 $ de pièces, qui envoie à ProbeHarbor. Gardez la Tempest pour la météo.",
    whenProbeHarbor: [
      "Il vous faut la température des espaces intérieurs ou non chauffés pour évaluer le risque sur les canalisations",
      "Les alertes doivent se déclencher sur la température du local, pas seulement celle de l’air extérieur",
      "Vous avez déjà ou voulez des capteurs maison en Wi-Fi",
    ],
    whenOther: [
      "Vous voulez une station météo extérieure solaire : vent, pluie, foudre et prévisions, sans abonnement",
      "Vous voulez un flux météo local dans Home Assistant (le hub Tempest diffuse en UDP sur votre réseau)",
      "Vous n’avez pas de tuyaux dans un espace non chauffé",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte.',
      'Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta), qui envoie votre Wi‑Fi et la clé de l’appareil par USB et confirme la première mesure.',
      "Placez la sonde sur le tuyau le plus froid du garage ou du vide sanitaire, pas dehors : la Tempest couvre déjà le jardin.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure. À partir de Member, l’alerte gel prévisionnelle utilise la prévision de votre zone pour vous prévenir avant l’arrivée du froid.",
      'Vous utilisez Home Assistant ? Son intégration WeatherFlow lit la Tempest en local ; envoyez la température extérieure à ProbeHarbor avec <code>thermaltrace.push</code> (voir le <a class="text-link" href="/integrations/home-assistant#push">guide Home Assistant</a>) pour la voir à côté de la sonde.',
    ],
    limitations: [
      "Une sonde DIY n’est pas une station météo : ni vent, ni pluie, ni foudre.",
      "La carte a besoin d’une alimentation USB ; la Tempest est solaire.",
      "Les alertes SMS et webhook nécessitent Pro (10 $ par mois).",
      "Vous la construisez : une carte, une sonde et une dizaine de minutes avec le flasheur web.",
    ],
    rows: [
      {
        capability: "Rôle principal",
        probeharbor: "Surveillance du gel / des locaux intérieurs",
        other: "Météo extérieure",
      },
      {
        capability: "Emplacement de la sonde",
        probeharbor: "Garage, vide sanitaire, placard",
        other: "Toit / jardin",
      },
      {
        capability: "Alertes gel sur les canalisations",
        probeharbor: "Directes + compte à rebours d’heures avant le gel",
        other: "Déduites de l’extérieur seulement",
      },
      { capability: "Envoi depuis un ESP maison", probeharbor: "Oui", other: "Sans objet" },
      {
        capability: "Complémentaires ?",
        probeharbor: "Oui, utilisez les deux",
        other: "Oui : contexte extérieur",
      },
    ],
    faqs: [
      {
        question: "Tempest remplace-t-il une sonde de gel intérieure ?",
        answer:
          "Non. Tempest mesure la météo extérieure du jardin. Le risque de gel des canalisations est à l’intérieur (garage, vide sanitaire, atelier). Utilisez Tempest pour le contexte extérieur et ProbeHarbor pour la sonde près de la plomberie.",
      },
      {
        question: "Puis-je utiliser Tempest et ProbeHarbor ensemble ?",
        answer:
          "Oui. Beaucoup de foyers gardent Tempest pour la météo et ProbeHarbor pour les alertes de température là où l’eau se trouve réellement.",
      },
      {
        question: "L’air extérieur suffit-il à détecter le gel dans un garage ?",
        answer:
          "Pas de façon fiable. Les garages suivent l’air extérieur avec un décalage : ils peuvent geler alors que le jardin semble plus doux, ou rester plus chauds pendant que la température extérieure chute. Mettez une sonde dans le local.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "API UDP Tempest (champs de données)",
        },
        {
          label: "FAQ Tempest (énergie solaire, hub)",
        },
        {
          label: "Home Assistant : intégration WeatherFlow",
        },
      ],
    },
  },
  nest: {
    title: "ProbeHarbor vs thermostat Nest",
    seoTitle: "Alertes gel du thermostat Nest vs une sonde DIY au garage",
    headline: "Température de sécurité Nest vs une sonde antigel DIY au garage",
    description:
      "La température de sécurité Nest protège la maison chauffée. Pour un garage non chauffé, construisez une sonde ESP32 à 25 $. Couverture, étapes et limites.",
    summary:
      "La température de sécurité de chauffage de Nest, activée par défaut, rallume le chauffage et prévient votre téléphone quand la maison devient trop froide. Elle ne peut pas surveiller un garage qui passe sous zéro. Une sonde ESP32 à 25 $ le peut, et si vous utilisez Home Assistant, vous pouvez afficher la mesure de votre Nest à côté.",
    lede: "Un thermostat Nest protège déjà la partie chauffée de la maison. Sa température de sécurité de chauffage est activée par défaut : quand la maison descend jusqu’à elle, Nest rallume le chauffage, même si le thermostat est sur Arrêt, et envoie une notification à votre téléphone. Ce qu’il ne peut pas surveiller, c’est un garage, un vide sanitaire ou un atelier non chauffé. Les capteurs de température Nest sont prévus pour 0 °C à 40 °C, en intérieur uniquement, et Google indique que la notification n’est pas envoyée si votre Wi‑Fi est coupé. La réponse DIY : un ESP32 avec une sonde étanche sur le tuyau du garage, environ 25 $ de pièces, qui envoie à ProbeHarbor. Gardez la température de sécurité activée dans tous les cas : c’est elle qui rallume le chauffage.",
    whenProbeHarbor: [
      "Vous avez un garage, un vide sanitaire ou un atelier hors de la zone chauffée, où Nest n’a aucun capteur prévu pour ça",
      "Vous voulez une alerte venant du tuyau lui-même, par e-mail, messagerie ou SMS, pas seulement une notification sur le téléphone",
      "Vous voulez être prévenu quand la sonde se tait, même si le Wi‑Fi de la maison est coupé",
      "Votre Nest est déjà dans Home Assistant et vous voulez sa mesure à côté de la sonde du garage",
    ],
    whenOther: [
      "Tous vos tuyaux sont dans la maison chauffée : la température de sécurité rallume déjà le chauffage et prévient votre téléphone, sans surcoût",
      "La pièce à surveiller reste au-dessus de zéro et se trouve à moins d’une quinzaine de mètres du thermostat, donc un capteur de température Nest peut la couvrir",
      "Une notification sur le téléphone vous suffit et vous n’avez pas besoin d’alertes par e-mail, messagerie ou SMS",
      "Vous voulez quelque chose qui rallume le chauffage, pas seulement une alarme",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte. Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta).',
      "Fixez la sonde sur le tuyau le plus froid du garage ou du vide sanitaire et alimentez la carte avec un chargeur USB dans un endroit sec.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure. Elle part des serveurs de ProbeHarbor quand la sonde cesse d’envoyer, donc elle atteint votre téléphone même si le Wi‑Fi de la maison est coupé.",
      'Pour voir la maison à côté du garage, ajoutez Nest à Home Assistant avec son intégration Nest (vous vous inscrivez vous-même à Google Device Access : 5 $ US, une seule fois). Envoyez ensuite la température du thermostat à ProbeHarbor avec <code>thermaltrace.push</code> et choisissez-la comme référence intérieure dans Dashboard → Devices → Thermostat ; le <a class="text-link" href="/integrations/home-assistant#indoor-temperature">guide Home Assistant</a> donne le YAML. Elle apparaît dans Overview et History ; les alertes gel ne l’incluent pas.',
      "Laissez la température de sécurité de chauffage de Nest activée. ProbeHarbor ne fait qu’alerter ; c’est Nest qui rallume le chauffage.",
    ],
    limitations: [
      "ProbeHarbor ne peut pas rallumer le chauffage. Il vous prévient ; Nest agit.",
      "Voir la mesure du Nest nécessite Home Assistant et votre propre inscription à Google Device Access (5 $ US, une fois).",
      "Les alertes SMS sont sur Pro. Les alertes de la sonde par e-mail et messagerie sont gratuites.",
      "La carte a besoin d’une alimentation USB. En cas de coupure de courant elle cesse d’envoyer ; ProbeHarbor envoie l’alerte de coupure, mais les mesures s’arrêtent jusqu’au retour du courant sauf si vous ajoutez une batterie USB.",
      "Vous construisez et placez la sonde vous-même ; un Nest s’installe une fois.",
    ],
    rows: [
      {
        capability: "Rôle principal",
        probeharbor: "Alertes gel et fuite pour tout espace",
        other: "Pilotage du chauffage et de la climatisation de la maison",
      },
      {
        capability: "Alerte de basse température",
        probeharbor: "Votre seuil, par e-mail, push ou messagerie ; SMS sur Pro",
        other:
          "Température de sécurité : rallume le chauffage et prévient le téléphone ; activée par défaut",
      },
      {
        capability: "Garage non chauffé sous zéro",
        probeharbor: "Sonde étanche prévue de −55 °C à 125 °C",
        other: "Capteur de température Nest : 0–40 °C, intérieur uniquement",
      },
      {
        capability: "Alerte quand le Wi‑Fi de la maison est coupé",
        probeharbor: "Alerte de coupure envoyée depuis le cloud quand la sonde se tait",
        other: "Non ; Google indique que la notification n’est pas envoyée",
      },
      {
        capability: "Rallume le chauffage",
        probeharbor: "Non",
        other: "Oui, même sur Arrêt",
      },
      {
        capability: "Détection de fuite",
        probeharbor: "Oui, détecteurs de fuite",
        other: "Non mentionné",
      },
      {
        capability: "Mesure de la maison à côté de la sonde",
        probeharbor: "Via Home Assistant, dans Overview et History",
        other: "N/A",
      },
      {
        capability: "API développeur",
        probeharbor: "Ingestion HTTP sur toutes les offres ; clés API sur Pro",
        other: "Device Access : 5 $ une fois ; capteurs non exposés",
      },
    ],
    faqs: [
      {
        question: "Un thermostat Nest envoie-t-il des alertes gel ?",
        answer:
          "Oui, pour la maison. La température de sécurité de chauffage est activée par défaut : quand la maison descend jusqu’à elle, Nest rallume le chauffage, même sur Arrêt, et envoie une notification à votre téléphone. Elle mesure là où se trouvent le thermostat ou un capteur de température Nest, pas dans un garage non chauffé.",
      },
      {
        question: "Puis-je mettre un capteur de température Nest au garage ?",
        answer:
          "Google le prévoit pour 0 °C à 40 °C, en intérieur uniquement, avec une portée Bluetooth d’une quinzaine de mètres ; un garage qui gèle sort donc de sa plage. Et quand un capteur est actif, Nest chauffe la maison d’après la température de ce capteur, ce qu’on ne veut pas pour un garage.",
      },
      {
        question: "Nest me prévient-il si le Wi‑Fi tombe ?",
        answer:
          "Google indique que si votre Wi‑Fi est coupé quand la température de sécurité est atteinte, vous ne recevrez pas la notification, même si le thermostat continue de chauffer. L’alerte de coupure de ProbeHarbor part de ses serveurs quand une sonde cesse d’envoyer, donc elle atteint votre téléphone via les données mobiles.",
      },
      {
        question: "ProbeHarbor peut-il afficher la mesure de mon Nest ?",
        answer:
          "Via Home Assistant. Ajoutez Nest à Home Assistant (vous vous inscrivez vous-même à Google Device Access, 5 $ US une fois), envoyez la température du thermostat avec le service thermaltrace.push et choisissez-la comme référence intérieure. Elle apparaît dans Overview et History à côté de la sonde du garage ; les alertes gel ne l’incluent pas.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "Google Nest : températures de sécurité",
        },
        {
          label: "Google Home : réglages des notifications Nest",
        },
        {
          label: "Google Home : capteur de température Nest",
        },
        {
          label: "Caractéristiques du capteur de température Nest",
        },
        {
          label: "Device Access : appareils compatibles",
        },
        {
          label: "Device Access : frais d’inscription",
        },
      ],
    },
  },
  ecobee: {
    title: "ProbeHarbor vs thermostat Ecobee",
    seoTitle: "Alertes de froid ecobee vs une sonde antigel DIY au garage",
    headline: "Alertes de basse température ecobee vs une sonde antigel DIY au garage",
    description:
      "ecobee alerte sur le froid dans la maison et les pièces équipées de SmartSensor. Pour un garage non chauffé : une sonde ESP32 à 25 $. Étapes, limites.",
    summary:
      "Les thermostats ecobee ont une alerte de basse température, et les SmartSensor étendent les mesures à d’autres pièces intérieures à moins de 18 mètres. Aucun n’est prévu pour un garage qui gèle. Une sonde ESP32 à 25 $ l’est, et si vous utilisez Home Assistant, vous pouvez afficher la mesure de l’ecobee à côté.",
    lede: "Un ecobee couvre la maison mieux qu’on ne le pense. Ses réglages comprennent une alerte de basse température au seuil de votre choix, et ecobee indique que son appli vous prévient des chutes brusques de température qui pourraient geler ou faire éclater des tuyaux. Les SmartSensor ajoutent température et présence dans d’autres pièces, jusqu’à 18 mètres par radio 915 MHz. Ils sont toutefois réservés à l’intérieur, et ecobee ne publie aucune plage de fonctionnement pour les espaces froids. Pour un garage détaché, un vide sanitaire ou un atelier qui passe sous zéro, la réponse DIY est un ESP32 avec une sonde étanche sur le tuyau, environ 25 $ de pièces, qui envoie à ProbeHarbor.",
    whenProbeHarbor: [
      "Vous avez un garage détaché, un vide sanitaire ou un atelier qui passe sous zéro, là où les SmartSensor ne sont pas prévus pour aller",
      "Vous voulez la mesure sur le tuyau, pas celle de l’air d’une pièce",
      "Vous voulez des alertes par e-mail, messagerie ou SMS, plus une alerte quand la sonde se tait",
      "Vous voulez des détecteurs de fuite et des alertes gel sur le même compte",
    ],
    whenOther: [
      "Vous voulez une alerte de basse température pour la maison elle-même : l’alerte de basse température de l’ecobee s’en charge",
      "Les pièces qui vous inquiètent sont chauffées et à moins de 18 mètres du thermostat, donc les SmartSensor peuvent les couvrir, avec la détection de présence en prime",
      "Vous utilisez déjà ecobee Smart Security avec des capteurs de porte et voulez tout dans une seule appli (offres à partir de 5 $ par mois)",
      "Vous voulez quelque chose qui pilote le chauffage, pas seulement une alarme",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte. Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta).',
      "Fixez la sonde sur le tuyau le plus froid du garage ou du vide sanitaire : le travail que les SmartSensor, réservés à l’intérieur, ne peuvent pas faire.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure, envoyée par les serveurs de ProbeHarbor quand la sonde cesse d’envoyer.",
      'Pour voir la maison à côté du garage, ajoutez ecobee à Home Assistant ; son intégration ecobee se connecte avec votre compte ecobee.com, sans clé de développeur. Envoyez ensuite la température du thermostat avec <code>thermaltrace.push</code> et choisissez-la comme référence intérieure dans Dashboard → Devices → Thermostat ; le <a class="text-link" href="/integrations/home-assistant#indoor-temperature">guide Home Assistant</a> donne le YAML. Elle apparaît dans Overview et History ; les alertes gel ne l’incluent pas.',
      "Gardez activée l’alerte de basse température de l’ecobee pour la maison.",
    ],
    limitations: [
      "ProbeHarbor ne pilote pas votre chauffage ; l’ecobee, si.",
      "Voir la mesure de l’ecobee nécessite Home Assistant, et elle apparaît dans Overview et History, pas dans les alertes gel.",
      "ProbeHarbor affiche une seule mesure de référence intérieure, pas chaque SmartSensor.",
      "La carte a besoin d’une alimentation USB. En cas de coupure de courant elle cesse d’envoyer ; ProbeHarbor envoie l’alerte de coupure, mais les mesures s’arrêtent jusqu’au retour du courant sauf si vous ajoutez une batterie USB.",
      "Vous construisez et placez la sonde vous-même ; les SmartSensor s’appairent au thermostat directement.",
    ],
    rows: [
      {
        capability: "Rôle principal",
        probeharbor: "Alertes gel et fuite pour tout espace",
        other: "Pilotage du chauffage et de la climatisation de la maison",
      },
      {
        capability: "Alerte de basse température",
        probeharbor: "Votre seuil, par e-mail, push ou messagerie ; SMS sur Pro",
        other: "Alerte de basse température réglable ; l’appli signale les chutes brusques",
      },
      {
        capability: "Capteurs déportés",
        probeharbor: "Sondes étanches de −55 °C à 125 °C, partout où il y a du Wi‑Fi",
        other: "SmartSensor : 915 MHz, jusqu’à 18 m, intérieur uniquement",
      },
      {
        capability: "Détection de présence",
        probeharbor: "Non",
        other: "Oui, dans les SmartSensor",
      },
      {
        capability: "Pilote le chauffage",
        probeharbor: "Non",
        other: "Oui",
      },
      {
        capability: "Détection de fuite",
        probeharbor: "Oui, détecteurs de fuite",
        other: "Non mentionné",
      },
      {
        capability: "Mesure de la maison à côté de la sonde",
        probeharbor: "Via Home Assistant, dans Overview et History",
        other: "N/A",
      },
      {
        capability: "API développeur",
        probeharbor: "Ingestion HTTP sur toutes les offres ; clés API sur Pro",
        other: "N’accepte plus de nouvelles inscriptions de développeurs",
      },
    ],
    faqs: [
      {
        question: "Un ecobee envoie-t-il des alertes gel ?",
        answer:
          "Pour la maison, oui. Les réglages ecobee comprennent une alerte de basse température au seuil que vous fixez, et ecobee indique que son appli vous prévient des chutes brusques de température qui pourraient geler les tuyaux. Il ne voit pas un garage non chauffé sans capteur sur place, et les SmartSensor sont réservés à l’intérieur.",
      },
      {
        question: "Puis-je mettre un SmartSensor ecobee au garage ?",
        answer:
          "ecobee indique que les SmartSensor sont réservés à l’intérieur et doivent être à moins de 18 mètres du thermostat. Il publie une plage de stockage (−35 °C à 45 °C) mais pas de plage de fonctionnement, donc un garage qui gèle sort de ce qu’ecobee documente.",
      },
      {
        question: "ProbeHarbor peut-il afficher la mesure de mon ecobee ?",
        answer:
          "Via Home Assistant. Son intégration ecobee se connecte avec votre compte ecobee.com (plus de clé de développeur depuis Home Assistant 2026.3) ; envoyez la mesure avec le service thermaltrace.push et choisissez-la comme référence intérieure. Elle apparaît dans Overview et History à côté de la sonde du garage ; les alertes gel ne l’incluent pas.",
      },
      {
        question: "Dois-je remplacer mon ecobee par ProbeHarbor ?",
        answer:
          "Non. L’ecobee pilote votre chauffage et surveille la maison ; ProbeHarbor surveille l’espace non chauffé. Utilisez les deux.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "ecobee SmartSensor (portée, radio, alertes)",
        },
        {
          label: "API ecobee : réglages du thermostat (alerte de basse température)",
        },
        {
          label: "Développeurs ecobee (état des inscriptions)",
        },
        {
          label: "Offres ecobee Smart Security",
        },
        {
          label: "Home Assistant : intégration ecobee",
        },
      ],
    },
  },
  tempstick: {
    title: "ProbeHarbor vs TempStick",
    seoTitle: "Alternative DIY au Temp Stick : alarme de gel ESP32",
    headline: "Une alternative DIY au Temp Stick : construire une alarme de gel ESP32",
    description:
      "Une alarme de gel façon Temp Stick avec un ESP32 et une sonde à 25 $, ou le Temp Stick à 149 $. Étapes, coûts, limites, et qui doit l’acheter.",
    summary:
      "Si vous savez brancher une carte et lancer un flasheur dans le navigateur, un ESP32 avec une sonde étanche fait le travail du Temp Stick pour environ 25 $ de pièces par point. Sinon, ou si vous voulez des SMS gratuits sans configuration, achetez le Temp Stick.",
    lede: "Temp Stick vend des capteurs Wi‑Fi prêts à l’emploi : 149 $ pour le modèle standard ou environ 199 $ pour le PRO avec sonde à collier pour tuyau, avec alertes SMS, e-mail et appli gratuites et sans abonnement. La voie DIY, c’est un ESP32 et un DS18B20 étanche (environ 25 $ de pièces) installés depuis le navigateur, qui envoient à ProbeHarbor, lequel envoie les alertes : e-mail et messageries sur l’offre gratuite, SMS sur Pro. C’est rentable si vous voulez plusieurs sondes, un détecteur de fuite ou des mesures dans Home Assistant. Pour un seul capteur avec SMS gratuits, le Temp Stick est plus simple.",
    whenProbeHarbor: [
      "Vous voulez des sondes à plusieurs endroits (canalisations, côté porte, vide sanitaire) sans acheter un capteur à 149 $ US ou plus pour chacun",
      "Vous voulez des contacts de fuite humide/sec et des alertes gel sur un même compte",
      "Vous utilisez déjà Home Assistant, ESPHome ou MQTT et voulez que les relevés circulent dans les deux sens",
      "Vous voulez des alertes de gel prévisionnelles, une estimation du délai avant le gel ou un logiciel dont vous pouvez examiner le code source",
    ],
    whenOther: [
      "Vous voulez un capteur fini, sans câblage, sans flashage ni réglage autre que le Wi‑Fi",
      "Il n’y a pas de prise à l’emplacement du capteur : le Temp Stick tient un an ou plus sur deux piles AA lithium",
      "Vous voulez des alertes SMS gratuites sans abonnement",
      "Vous voulez des alertes de perte du Wi‑Fi, et de coupure de courant sur le PRO, sans rien configurer",
    ],
    diySteps: [
      'Achetez une carte ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total. La page du <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte.',
      "Câblez la sonde : alimentation sur 3,3 V, masse sur GND, données sur GPIO 4, avec la résistance entre données et 3,3 V.",
      'Créez un compte gratuit et un appareil push dans Dashboard → Devices. Installez ensuite le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta), qui envoie votre Wi‑Fi et la clé de l’appareil par USB et confirme la première mesure.',
      "Fixez la pointe de la sonde sur le tronçon de tuyau le plus froid, sous l’isolant s’il y en a, et placez la carte dans un endroit plus sec et plus tempéré que la sonde.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure, pour être aussi prévenu si la carte ou le Wi‑Fi tombe.",
    ],
    limitations: [
      "Vous le construisez : une carte, une sonde, une alimentation USB et une dizaine de minutes avec le flasheur web. Un Temp Stick fonctionne dès la sortie de la boîte.",
      "La carte a besoin d’une alimentation USB. Un Temp Stick fonctionne sur piles là où il n’y a pas de prise.",
      "Les alertes SMS nécessitent Pro (10 $ par mois) ; celles du Temp Stick sont gratuites.",
      "En cas de coupure de courant, une carte alimentée en USB se tait aussi. ProbeHarbor signale le silence, mais il faut une batterie USB ou un onduleur pour continuer à recevoir des mesures.",
    ],
    rows: [
      {
        capability: "Matériel",
        probeharbor: "À monter : ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Capteur prêt à l’emploi sur pile ou secteur",
      },
      {
        capability: "Coût initial",
        probeharbor: "Environ 25 $ US de pièces par sonde",
        other: "149 $ US le standard ; environ 199 $ US le PRO avec collier",
      },
      {
        capability: "Coût récurrent",
        probeharbor: "Forfait Free ; Member 4 $ US/mois ; Pro 10 $ US/mois pour les SMS",
        other: "Aucun",
      },
      {
        capability: "Sonde fixée sur la canalisation",
        probeharbor: "Oui (DS18B20 étanche sur le tuyau)",
        other: "Oui sur le PRO (collier)",
      },
      {
        capability: "Contacts de fuite / inondation",
        probeharbor: "Oui, alerte automatique en cas d’humidité",
        other: "Non mentionné sur le modèle à collier",
      },
      {
        capability: "Canaux d’alerte",
        probeharbor: "E-mail, push, messageries gratuits ; SMS, webhooks sur Pro",
        other: "SMS, e-mail, application, tout gratuit",
      },
      {
        capability: "Partage et données",
        probeharbor: "Invitations au foyer, CSV (Member+), API (Pro)",
        other: "Jusqu’à 10 contacts d’alerte, export CSV, API publique",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Intégration HACS officielle + envoi depuis HA",
        other: "Via leur API",
      },
      {
        capability: "Alertes prévisionnelles",
        probeharbor: "Gel prévu (Member+), alertes NWS (Pro, États-Unis)",
        other: "Non mentionné ; alertes de seuil",
      },
    ],
    faqs: [
      {
        question: "Temp Stick est-il plus simple à installer que ProbeHarbor ?",
        answer:
          "Oui. Un Temp Stick se connecte au Wi‑Fi et fonctionne via son application. ProbeHarbor demande un ESP32 ou une carte similaire flashée avec un sketch prérempli, ou une installation Home Assistant, ESPHome ou MQTT existante.",
      },
      {
        question: "Lequel est le moins cher ?",
        answer:
          "Pour un capteur avec SMS, Temp Stick : 149–209 $ US une fois, contre environ 25 $ US de pièces plus 100 $ US par an pour ProbeHarbor Pro. Pour plusieurs zones ou des alertes uniquement par e-mail, ProbeHarbor : trois sondes coûtent environ 75 $ US de pièces et le forfait Free inclut les alertes e-mail, contre 447 $ US ou plus pour trois Temp Stick.",
      },
      {
        question: "Temp Stick facture-t-il un abonnement ?",
        answer:
          "Non. Temp Stick indique que la surveillance, l’enregistrement des données et les alertes par SMS, e-mail et application sont gratuits pendant toute la durée de vie du capteur.",
      },
      {
        question: "ProbeHarbor peut-il surveiller un chalet inoccupé comme un Temp Stick ?",
        answer:
          "Oui, si le chalet dispose du Wi‑Fi et d’une alimentation pour un ESP32. Placez une sonde étanche sur la canalisation la plus froide, ajoutez un contact de fuite si vous le souhaitez, et choisissez les alertes e-mail (gratuites) ou SMS (Pro).",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        { label: "Capteur Wi‑Fi Temp Stick (149 $ US)" },
        { label: "Temp Stick PRO avec collier pour canalisation" },
        { label: "Questions fréquentes Temp Stick (frais, contacts, export, API)" },
      ],
    },
  },
  yolink: {
    title: "ProbeHarbor vs YoLink",
    seoTitle: "Alternative DIY à YoLink pour les alertes gel des tuyaux",
    headline: "Une alternative DIY à YoLink pour les alertes gel des tuyaux",
    description:
      "Le kit YoLink à 59,99 $ est bon marché et prêt, mais son capteur d’ambiance ne descend qu’à −10 °C. Face à une sonde ESP32 à 25 $ : coûts, étapes, limites.",
    summary:
      "YoLink est le choix le moins cher et le plus simple en capteurs prêts à l’emploi : un kit hub et capteur coûte 59,99 $ US, et la radio du hub atteint les dépendances. Son capteur d’ambiance YS8003 n’est toutefois prévu que jusqu’à −10 °C ; pour un tuyau dans un espace qui gèle, il faut la sonde YS8004 de YoLink ou une sonde ESP32 DIY.",
    lede: "YoLink vend un kit de démarrage, le hub YS1603 plus un capteur YS8003, à 59,99 $ US, et la radio du hub porte jusqu’à 400 mètres en champ libre, ce qui convient aux garages détachés et aux dépendances. Attention au modèle : YoLink prévoit le YS8003 pour −10 °C à 50 °C, en intérieur et au sec. Pour les espaces qui gèlent, il vend le YS8004, avec une sonde filaire de −40 °C à 105 °C, à 35,49 $ US. Les alertes push et e-mail sont gratuites ; les SMS sont limités sans offre payante. La voie DIY, c’est un ESP32 avec une sonde étanche sur le tuyau, environ 25 $ de pièces, qui envoie directement à ProbeHarbor sans hub.",
    whenProbeHarbor: [
      "Vous voulez une sonde sur le tuyau et aucun hub propriétaire : la carte envoie directement sur internet",
      "Vous utilisez déjà Home Assistant, ESPHome ou MQTT et voulez une destination de plus, pas un hub de plus",
      "Vous voulez un logiciel au code source disponible et une API HTTP à laquelle n’importe quelle carte peut envoyer",
      "Vous voulez des alertes gel prévisionnelles et une estimation du temps avant gel en plus des alertes de seuil",
    ],
    whenOther: [
      "Vous voulez des capteurs à piles prêts à l’emploi, sans câblage ni flashage, et un hub ne vous gêne pas",
      "L’espace est loin de votre Wi‑Fi : la radio du hub YoLink porte jusqu’à 400 mètres en champ libre",
      "Vous voulez les autres appareils YoLink (détecteurs de fuite, vannes, sirènes) dans une seule appli, avec une intégration Home Assistant intégrée",
      "Il n’y a pas de prise à l’emplacement du capteur",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte.',
      'Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta). La carte rejoint votre Wi‑Fi et envoie directement à ProbeHarbor, sans hub.',
      "Fixez la sonde sur le tuyau le plus froid et alimentez la carte avec un chargeur USB dans un endroit sec. Une carte peut porter plusieurs sondes sur le même fil.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure, pour être aussi prévenu si la carte ou le Wi‑Fi tombe.",
    ],
    limitations: [
      "Les capteurs YoLink fonctionnent sur piles, et la radio de leur hub atteint des dépendances que votre Wi‑Fi n’atteint peut-être pas. L’ESP32 a besoin d’une alimentation USB et du Wi‑Fi là où il se trouve.",
      "Un kit YoLink prêt à l’emploi s’installe plus vite qu’une sonde à construire.",
      "Pour un capteur d’ambiance bon marché dans un espace chauffé, un YS8003 à 21,99 $ US coûte moins cher qu’un montage.",
      "Les alertes SMS et webhook nécessitent Pro (10 $ par mois).",
    ],
    rows: [
      {
        capability: "Matériel",
        probeharbor: "DIY : ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Capteurs à piles prêts à l’emploi ; hub YoLink requis",
      },
      {
        capability: "Coût initial",
        probeharbor: "Environ 25 $ US de pièces par sonde",
        other: "Kit hub et capteur 59,99 $ US ; capteur à sonde YS8004 35,49 $ US",
      },
      {
        capability: "Coût récurrent",
        probeharbor: "Offre Free ; Member 4 $ US/mois ; Pro 10 $ US/mois pour les SMS",
        other: "Push et e-mail gratuits ; SMS limités sans offre payante",
      },
      {
        capability: "Plage de température",
        probeharbor: "Sonde DS18B20 : −55 °C à 125 °C",
        other: "YS8003 : −10 °C à 50 °C, intérieur ; sonde YS8004 : −40 °C à 105 °C",
      },
      {
        capability: "Sonde sur le tuyau",
        probeharbor: "Oui (DS18B20 étanche sur le tuyau)",
        other: "Oui, avec le YS8004 (câble de 1 m)",
      },
      {
        capability: "Distance au routeur",
        probeharbor: "Wi‑Fi ou Ethernet nécessaire au niveau de la carte",
        other: "Radio du hub jusqu’à 400 m en champ libre",
      },
      {
        capability: "Canaux d’alerte",
        probeharbor: "E-mail, push, messageries gratuits ; SMS, webhooks sur Pro",
        other: "Push et e-mail ; SMS limités ou payants",
      },
      {
        capability: "Export des données",
        probeharbor: "CSV (Member+), API (Pro)",
        other: "Export depuis l’appli",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Intégration HACS officielle + envoi depuis HA",
        other: "Intégration intégrée (push cloud)",
      },
    ],
    faqs: [
      {
        question: "YoLink est-il moins cher que ProbeHarbor ?",
        answer:
          "Pour des capteurs prêts à l’emploi, en général oui. Le kit hub et capteur coûte 59,99 $ US et chaque YS8003 supplémentaire 21,99 $ US. Une sonde ProbeHarbor coûte environ 25 $ US de pièces et l’offre Free inclut les alertes e-mail, mais vous la construisez, et les SMS nécessitent Pro.",
      },
      {
        question: "YoLink a-t-il besoin d’un hub ?",
        answer:
          "Oui. Les capteurs YoLink parlent à un hub YoLink, qui se connecte à votre réseau. Les appareils ProbeHarbor envoient directement sur internet en Wi‑Fi, Ethernet ou cellulaire, sans hub.",
      },
      {
        question: "Les capteurs YoLink fonctionnent-ils dans un garage non chauffé ?",
        answer:
          "Tout dépend du modèle. YoLink prévoit le YS8003 pour −10 °C à 50 °C, en intérieur et au sec ; un garage plus froid sort donc de sa plage. Le YS8004 a une sonde filaire de −40 °C à 105 °C, et c’est celui que YoLink conseille pour les congélateurs.",
      },
      {
        question: "Pourquoi construire une sonde ProbeHarbor plutôt qu’acheter YoLink ?",
        answer:
          "Pour l’ouverture plus que pour le matériel : pas de hub propriétaire, plusieurs sondes sur une carte, des détecteurs de fuite sur le même compte et un logiciel au code source disponible qui accepte les mesures de tout appareil capable d’envoyer une requête HTTPS.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "Guide des capteurs de température YoLink (prix du kit et des modèles)",
        },
        {
          label: "Assistance YoLink YS8003 (manuels)",
        },
        {
          label: "YoLink et Home Assistant",
        },
      ],
    },
  },
  sensorpush: {
    title: "ProbeHarbor vs SensorPush",
    seoTitle: "Alternative DIY à SensorPush : sonde Wi‑Fi sans passerelle",
    headline: "Une alternative DIY à SensorPush pour les alertes gel à distance",
    description:
      "SensorPush exige la passerelle G2 à 79,99 $ pour alerter hors de chez vous. Une sonde ESP32 à 25 $ envoie seule en Wi‑Fi. Coûts, étapes et limites.",
    summary:
      "SensorPush fabrique de petits capteurs Bluetooth précis sans frais mensuels, mais les alertes loin de chez vous exigent la G2 Wi‑Fi Gateway à 79,99 $ US. Une sonde ESP32 DIY envoie seule en Wi‑Fi pour environ 25 $ de pièces ; vous la construisez, et les SMS nécessitent ProbeHarbor Pro.",
    lede: "Les capteurs SensorPush sont compacts et précis : le HT1 coûte 54,95 $ US et le HT.w résistant à l’eau 69,99 $ US, tous deux prévus pour −40 °C à 60 °C (−40 °F à 140 °F) avec un an ou plus sur une pile bouton. Ils communiquent en Bluetooth : il faut donc votre téléphone à portée ou la G2 Wi‑Fi Gateway à 79,99 $ US, qui ajoute l’accès cloud, les alertes e-mail et une API sans frais mensuels. La voie DIY part de l’autre bout : un ESP32 avec une sonde étanche, environ 25 $ de pièces, envoie seul en Wi‑Fi à ProbeHarbor, où les alertes e-mail et messagerie sont gratuites et les SMS sur Pro.",
    whenProbeHarbor: [
      "Vous voulez des alertes à distance sans acheter de passerelle",
      "Vous voulez une sonde étanche sur le tuyau, ou plusieurs sondes sur une même carte",
      "Vous voulez des alertes par SMS, messagerie ou webhook, ou un contact de fuite sur le même compte",
      "Vous utilisez Home Assistant, ESPHome ou MQTT et voulez y faire remonter les relevés",
    ],
    whenOther: [
      "Vous voulez un petit capteur fini qui tient un an ou plus sur une pile bouton, sans prise",
      "Vous voulez une température et une humidité de l’air très précises (±0,3 °C typique sur le HT1) pour une cave à cigares, des instruments ou du vin",
      "Vous aurez plusieurs capteurs dans une même zone et une passerelle à 79,99 $ US sans frais mensuels vous convient",
      "Vous êtes souvent chez vous, donc la portée Bluetooth de votre téléphone suffit",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte. Ajoutez un DHT22 si vous voulez aussi l’humidité.',
      'Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta). Il envoie votre Wi‑Fi et la clé de l’appareil par USB, donc la carte envoie sur internet sans passerelle.',
      "Fixez la sonde sur le tuyau le plus froid et alimentez la carte avec un chargeur USB dans un endroit sec.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure, pour être aussi prévenu si la carte ou le Wi‑Fi tombe.",
    ],
    limitations: [
      "Un DS18B20 est précis à environ ±0,5 °C ; le HT1 fait mieux pour la température de l’air, et la sonde ne mesure pas l’humidité sans DHT22.",
      "La carte a besoin d’une alimentation USB ; les capteurs SensorPush fonctionnent sur pile bouton là où il n’y a pas de prise.",
      "Les alertes SMS et webhook nécessitent Pro (10 $ par mois).",
      "Vous le construisez : une carte, une sonde et une dizaine de minutes avec le flasheur web.",
    ],
    rows: [
      {
        capability: "Matériel",
        probeharbor: "À monter : ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Capteur Bluetooth prêt à l’emploi",
      },
      {
        capability: "Coût initial",
        probeharbor: "Environ 25 $ US de pièces par sonde",
        other: "54,95 $ US (HT1) ou 69,99 $ US (HT.w) par capteur",
      },
      {
        capability: "Alertes loin de chez vous",
        probeharbor: "Oui, les capteurs transmettent en Wi‑Fi",
        other: "Nécessite la G2 Wi‑Fi Gateway (79,99 $ US)",
      },
      {
        capability: "Coût récurrent",
        probeharbor: "Forfait Free ; Member 4 $ US/mois ; Pro 10 $ US/mois pour les SMS",
        other: "Aucun ; le cloud de la passerelle est sans frais mensuels",
      },
      {
        capability: "Prévu pour les locaux qui gèlent",
        probeharbor: "Oui (sonde DS18B20 : −55 °C à 125 °C (−67 °F à 257 °F))",
        other: "Oui (−40 °C à 60 °C (−40 °F à 140 °F))",
      },
      {
        capability: "Canaux d’alerte",
        probeharbor: "E-mail, push, messageries gratuits ; SMS, webhooks sur Pro",
        other: "Application et e-mail ; SMS non mentionné",
      },
      {
        capability: "Alimentation",
        probeharbor: "USB sur la carte",
        other: "Pile : plus d’un an (HT1), plus de 2 ans (HT.w)",
      },
      {
        capability: "API",
        probeharbor: "Envoi HTTP sur tous les forfaits ; clés API sur Pro",
        other: "API pour le cloud de la passerelle",
      },
    ],
    faqs: [
      {
        question: "SensorPush fonctionne-t-il sans la passerelle ?",
        answer:
          "Oui, en Bluetooth quand votre téléphone est à portée (SensorPush annonce environ 100 mètres (325 pieds) en champ libre). Pour voir les relevés ou recevoir des alertes quand vous êtes absent, il faut la G2 Wi‑Fi Gateway.",
      },
      {
        question: "SensorPush facture-t-il un abonnement ?",
        answer:
          "Non. SensorPush indique que le service cloud inclus avec la G2 Wi‑Fi Gateway est sans frais mensuels.",
      },
      {
        question: "Lequel coûte le moins cher pour des alertes gel à distance ?",
        answer:
          "Pour un capteur avec alertes à distance, SensorPush coûte 134,94 $ US (HT1 plus passerelle) une fois. Une sonde ProbeHarbor coûte environ 25 $ US de pièces avec alertes e-mail gratuites, ou 100 $ US de plus par an si vous voulez les SMS avec Pro. Chaque capteur SensorPush supplémentaire ajoute 54,95 $ US ; chaque sonde ProbeHarbor supplémentaire environ 25 $ US, voire moins si elles partagent une carte.",
      },
      {
        question: "SensorPush est-il plus précis ?",
        answer:
          "Pour la température de l’air, oui : SensorPush annonce ±0,3 °C (±0,5 °F) typique pour le HT1, contre environ ±0,5 °C (±1 °F) pour un DS18B20. Pour une alarme gel, l’un comme l’autre suffit largement, puisque le seuil d’alerte doit de toute façon se situer quelques degrés au-dessus de 0 °C (32 °F).",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        { label: "Capteur SensorPush HT1 (54,95 $ US)" },
        { label: "Capteur résistant à l’eau SensorPush HT.w (69,99 $ US)" },
        { label: "SensorPush G2 Wi‑Fi Gateway (79,99 $ US ; cloud, alertes, API)" },
      ],
    },
  },
  shelly: {
    title: "ProbeHarbor vs Shelly H&T",
    seoTitle: "Shelly H&T dans un garage qui gèle ? Une sonde DIY à la place",
    headline: "Shelly H&T Gen3 vs une sonde antigel DIY pour les espaces non chauffés",
    description:
      "Shelly prévoit le H&T Gen3 pour 0–40 °C : il n’est pas fait pour un garage qui gèle. Une sonde ESP32 à 25 $ sur le tuyau, si. Couverture, étapes, limites.",
    summary:
      "Le Shelly H&T Gen3 est un capteur d’ambiance Wi‑Fi soigné, avec écran e-paper, MQTT et webhooks, mais Shelly le prévoit pour 0 °C à 40 °C, ce qui l’exclut des espaces qui gèlent vraiment. Un ESP32 DIY avec une sonde prévue bien en dessous de zéro, sur le tuyau, est fait pour ça.",
    lede: "Le Shelly H&T Gen3 tient environ un an sur quatre piles AA ou fonctionne en USB‑C, affiche température et humidité sur un écran e-paper et parle Wi‑Fi, MQTT et webhooks ; Shelly Cloud peut envoyer des notifications push et e-mail quand il se déconnecte ou que ses piles faiblissent. C’est un bon capteur pour une pièce chauffée. Mais Shelly indique une plage de fonctionnement de 0 °C à 40 °C et 30 à 70 % d’humidité : un garage ou un vide sanitaire non chauffé pendant une vague de froid sort de sa plage. La réponse DIY : un ESP32 avec une sonde DS18B20 étanche, prévue jusqu’à −55 °C, sur le tuyau, qui envoie à ProbeHarbor. Les Shelly des pièces chauffées peuvent toujours alimenter ProbeHarbor via Home Assistant.",
    whenProbeHarbor: [
      "Le local peut descendre sous 0 °C (32 °F), hors de la plage prévue du Shelly H&T",
      "Vous voulez la mesure au niveau du tuyau, sous l’isolant, pas celle de l’air de la pièce",
      "Vous voulez des alertes gel, fuite et capteur hors ligne, et une alerte prévisionnelle, sans créer d’automatisations",
      "Vous voulez que les membres du foyer reçoivent les alertes grâce aux invitations au foyer",
    ],
    whenOther: [
      "Vous surveillez une pièce chauffée : sous-sol, buanderie ou pièce de vie",
      "Vous voulez un capteur à piles prêt à l’emploi, avec écran et sans câblage",
      "Vous utilisez déjà Home Assistant ou MQTT et écrirez vous-même l’automatisation de température",
      "Les notifications de déconnexion et de pile faible de Shelly Cloud vous suffisent",
    ],
    diySteps: [
      'Achetez un ESP32, une sonde DS18B20 étanche et une résistance de 4,7 kΩ, environ 25 $ au total ; le <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 antigel</a> donne la liste exacte.',
      'Installez le firmware depuis Chrome ou Edge avec le <a class="text-link" href="/flash">flasheur web</a> (bêta), qui envoie votre Wi‑Fi et la clé de l’appareil par USB et confirme la première mesure.',
      "Fixez la sonde sur le tuyau le plus froid, sous l’isolant s’il y en a, et placez la carte dans un endroit plus sec et plus tempéré que la sonde.",
      "Dans Dashboard → Alerts, réglez un seuil de gel entre 34 °F et 38 °F (1–3 °C) et activez l’alerte de coupure, pour être aussi prévenu si la carte ou le Wi‑Fi tombe.",
      'Gardez vos Shelly H&T dans les pièces chauffées. L’intégration Shelly de Home Assistant les lit en local, et <code>thermaltrace.push</code> peut aussi envoyer ces mesures à ProbeHarbor (voir le <a class="text-link" href="/integrations/home-assistant#push">guide Home Assistant</a>).',
    ],
    limitations: [
      "Pas d’écran sur le capteur : la sonde se lit dans l’appli ou le tableau de bord.",
      "La carte a besoin d’une alimentation USB ; le H&T tient environ un an sur piles AA.",
      "Pas d’humidité sans DHT22 ; le H&T mesure les deux.",
      "Les alertes SMS et webhook nécessitent Pro (10 $ par mois).",
    ],
    rows: [
      {
        capability: "Matériel",
        probeharbor: "DIY : ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Capteur Wi‑Fi prêt à l’emploi avec écran e-paper",
      },
      {
        capability: "Température de fonctionnement",
        probeharbor: "Sonde DS18B20 : −55 °C à 125 °C",
        other: "0 °C à 40 °C",
      },
      {
        capability: "Sonde sur le tuyau",
        probeharbor: "Oui (DS18B20 étanche sur le tuyau)",
        other: "Non ; mesure l’air au niveau de l’appareil",
      },
      {
        capability: "Alimentation",
        probeharbor: "USB au niveau de la carte",
        other: "4 piles AA (environ 1 an) ou USB‑C",
      },
      {
        capability: "Alertes",
        probeharbor: "Seuil de gel par e-mail, push, messageries ; SMS sur Pro ; alerte de coupure",
        other:
          "Shelly Cloud : push ou e-mail en cas de déconnexion et de pile faible ; seuils de température via des Actions",
      },
      {
        capability: "Intégrations locales",
        probeharbor: "Home Assistant (HACS), ESPHome, passerelle MQTT",
        other: "MQTT et webhooks (actions URL) ; intégration Home Assistant",
      },
      {
        capability: "Détecteurs de fuite / inondation",
        probeharbor: "Oui, alerte automatique en cas d’humidité",
        other: "Pas sur cet appareil",
      },
    ],
    faqs: [
      {
        question: "Peut-on utiliser un Shelly H&T dans un garage non chauffé ?",
        answer:
          "Shelly indique pour le H&T Gen3 une température de fonctionnement de 0 °C à 40 °C. Un garage qui passe sous zéro sort de cette plage : ce n’est donc pas le bon outil pour une alarme gel à cet endroit.",
      },
      {
        question: "Le Shelly H&T envoie-t-il des alertes de température ?",
        answer:
          "Shelly Cloud propose des notifications push et e-mail pour la déconnexion, les piles faibles et les problèmes d’appareil. Les seuils de température haute ou basse se règlent comme une Action qui appelle une adresse web au franchissement, et Shelly précise que les Actions nécessitent une connexion internet.",
      },
      {
        question: "Un appareil Shelly peut-il envoyer ses mesures à ProbeHarbor ?",
        answer:
          "Oui. Pour un H&T, le plus simple est de passer par Home Assistant, dont l’intégration Shelly le lit en local, puis par le service thermaltrace.push. Le guide des recettes ESPHome et Shelly sur probeharbor.dev/about/esphome-shelly-recipes explique l’envoi direct depuis les modules Shelly Plus et Gen2.",
      },
    ],
    sources: {
      checkedOn: "décembre 2026",
      links: [
        {
          label: "Caractéristiques du Shelly H&T Gen3 (base de connaissances Shelly)",
        },
        {
          label: "Notifications et actions du Shelly H&T Gen3",
        },
        {
          label: "Home Assistant : intégration Shelly",
        },
        {
          label: "Caractéristiques techniques du DS18B20 étanche (Adafruit)",
        },
      ],
    },
  },
} satisfies CompareGuideOverlay;
