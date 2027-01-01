import type { WiringMessages } from "./en";

const messages: WiringMessages = {
  title: "Schémas de câblage pour sondes ESP32",
  description:
    "Voyez sur quelle broche brancher chaque capteur de votre carte ESP32, ESP32-S3 ou ESP32-C3 : DS18B20, DHT22, capteurs I²C, contacts de fuite et de porte, et batterie.",
  breadcrumbHome: "Accueil",
  breadcrumb: "Schémas de câblage",
  kicker: "Matériel",
  heading: "Quel fil va où ?",
  lede: "Choisissez votre carte et ce que vous branchez. Ce sont les broches utilisées par le firmware ProbeHarbor.",
  flashCta: "Flasher un ESP32",
  hardwareCta: "Que puis-je connecter ?",
  chooseBoard: "Votre carte",
  choosePart: "Ce que vous branchez",
  boardOnly: "La carte seule",
  wiringTitle: "{part} sur {board}",
  pinoutTitle: "{board} : les broches utilisées par ProbeHarbor",
  testedNote:
    "Testé avec cette puce et ces numéros de broche. Les positions viennent du schéma publié de la carte ; comparez-les aux inscriptions sur la vôtre.",
  labelsOnly:
    "La position des broches n’est pas indiquée, car les cartes vendues sous ce nom diffèrent. Repérez chaque broche grâce à l’inscription imprimée à côté.",
  cameraNote:
    "Expérimental : la caméra et un capteur SHT31 sont testés sur une carte, mais pas encore les autres capteurs sur ces broches. Cette disposition vient de la photo d’un vendeur (FORIOT) ; d’autres cartes vendues sous ce nom peuvent différer.",
  undersideNote:
    "Le dessin montre la carte vue de dessus, mais les noms des broches peuvent n’être imprimés que sur le dessous. Quand vous retournez la carte, la gauche et la droite sont inversées. D’autres versions, comme la SuperMini Plus, peuvent avoir une disposition différente.",
  colPart: "Fil ou broche",
  colUse: "Usage",
  colPin: "Broche de la carte",
  whereLeft: "Côté gauche, n° {n} depuis le haut",
  whereRight: "Côté droit, n° {n} depuis le haut",
  whereLabel: "D’après l’inscription",
  roles: {
    "3V3": "3,3 V",
    GND: "Masse",
    data: "Données",
    sda: "I²C SDA",
    scl: "I²C SCL",
    leak: "Fuite",
    door: "Porte",
    battery: "Batterie",
  },
  pins: {
    red: "rouge",
    yellow: "jaune",
    black: "noir",
    wire1: "fil 1",
    wire2: "fil 2",
  },
  parts: {
    ds18b20: {
      name: "Sonde DS18B20",
      notes: [
        "Placez la résistance de 4,7 kΩ entre les fils jaune et rouge. Sans elle, la sonde n’est pas détectée.",
        "Jusqu’à 4 sondes peuvent partager ces trois fils, avec une seule résistance.",
        "Les couleurs peuvent varier selon le vendeur ; vérifiez la fiche produit.",
      ],
    },
    dht22: {
      name: "DHT22 ou DHT11",
      notes: [
        "Les modules sur petit circuit imprimé ont souvent déjà la résistance ; dans ce cas, ne l’ajoutez pas.",
        "L’ordre des broches varie selon le module. Fiez-vous aux noms imprimés sur le vôtre.",
        "Un DHT11 est aussi détecté, mais nous n’en avons pas testé.",
      ],
    },
    i2c: {
      name: "Capteur I²C (BME280, SHT31, AHT20)",
      notes: [
        "Détecté automatiquement au démarrage. Redémarrez la carte après l’avoir branché.",
        "VIN peut être noté VCC. L’ordre des broches varie selon le module.",
        "Gardez ces fils courts, moins de 1 m environ.",
      ],
    },
    "leak-module": {
      name: "Module détecteur de fuite (LM393)",
      notes: [
        "Utilisez le 3,3 V, jamais le 5 V, pour que sa sortie reste sans danger pour la carte.",
        "Cochez Fuite au moment de flasher. Tournez la molette jusqu’à ce qu’une goutte d’eau affiche Mouillé, puis vérifiez que cela revient à Sec.",
      ],
    },
    "leak-wires": {
      name: "Contact de fuite (deux fils dénudés)",
      notes: [
        "Deux vis ou tiges en inox espacées d’environ 5 mm. L’une ou l’autre peut aller sur l’une ou l’autre broche.",
        "Cochez Fuite au moment de flasher, puis testez avec votre propre eau.",
      ],
    },
    door: {
      name: "Contact de porte (reed)",
      notes: [
        "L’un ou l’autre fil peut aller sur l’une ou l’autre broche. L’aimant se fixe sur la porte.",
        "Cochez Porte au moment de flasher. Aimant éloigné : Ouvert.",
      ],
    },
    battery: {
      name: "Niveau de batterie",
      notes: [
        "Pour une seule cellule au lithium de 3,7 V. Les deux résistances de 100 kΩ divisent sa tension par deux ; un branchement direct peut endommager la carte.",
        "Ceci mesure seulement la batterie. Cela n’alimente pas la carte.",
        "Cochez Batterie au moment de flasher.",
      ],
    },
  },
  supportsTitle: "Ce que vous pouvez brancher sur la {board}",
  supportsLede:
    "Le firmware peut lire tout cela en même temps, sauf que DS18B20 et DHT22 partagent une broche :",
  supports: {
    ds18b20: "jusqu’à 4 sur une seule broche.",
    dht22: "un seul, à la place des sondes DS18B20. Ils utilisent la même broche.",
    i2c: "un seul. Si plusieurs sont branchés, seul le premier trouvé est lu.",
    "leak-module": "un seul, module ou deux fils nus.",
    door: "un seul.",
    battery: "une cellule au lithium, niveau uniquement.",
  },
  sharesPower:
    "Cette carte n’a qu’une seule broche pour chacun de ces éléments : {pins}. Pour brancher plusieurs capteurs, reliez les fils correspondants, par exemple sur une plaque d’essai ou avec un connecteur à levier.",
  otherPins:
    "Un capteur sur une autre broche n’est pas lu. Les broches sont fixées dans le firmware ; pour en utiliser d’autres, il faut les y modifier et le compiler vous-même.",
  takenTitle: "Broches à laisser libres",
  colTaken: "Pourquoi",
  taken: {
    camera: { short: "caméra", long: "La caméra les utilise en permanence." },
    memory: {
      short: "mémoire",
      long: "Reliées à la mémoire de la carte. Un fil ici peut l’empêcher de démarrer.",
    },
    sd: {
      short: "carte SD",
      long: "Le lecteur de carte SD, sur les cartes de ce type. ProbeHarbor n’utilise pas la carte.",
    },
    led: { short: "LED", long: "La LED de couleur, sur les cartes de ce type." },
    startup: {
      short: "démarrage",
      long: "Lues au démarrage de la carte ; un fil ici peut l’empêcher de démarrer. La broche 0 est aussi le bouton Boot : la maintenir à la masse 5 secondes efface le Wi-Fi et la clé de l’appareil.",
    },
    usb: { short: "USB", long: "La connexion USB de la carte." },
    serial: { short: "série", long: "Le port série, pour le flashage et les messages." },
  },
  beforeTitle: "Avant de brancher l’alimentation",
  before: [
    "Débranchez le câble USB pendant le câblage.",
    "Les dessins montrent la carte vue de dessus, avec le connecteur USB en bas.",
    "Les cartes notent les broches de différentes façons : GPIO 4 peut être noté 4, D4, IO4 ou G4.",
    "Les clones peuvent avoir une autre disposition. Si une inscription de votre carte ne correspond pas au dessin, fiez-vous à l’inscription.",
    "Les broches portant la même inscription sont équivalentes : n’importe quel GND convient.",
  ],
  feather: "Cartes Adafruit Feather : quelles broches utiliser",
  source: "Origine de la disposition des broches de {board}",
  diagramLink: "Voir le schéma de câblage",
};

export default messages;
