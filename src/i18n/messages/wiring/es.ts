import type { WiringMessages } from "./en";

const messages: WiringMessages = {
  title: "Diagramas de cableado para sondas ESP32",
  description:
    "Mira a qué pin va cada sensor en tu placa ESP32, ESP32-S3 o ESP32-C3: DS18B20, DHT22, sensores I²C, contactos de fuga y puerta, y batería.",
  breadcrumbHome: "Inicio",
  breadcrumb: "Diagramas de cableado",
  kicker: "Hardware",
  heading: "¿Qué cable va dónde?",
  lede: "Elige tu placa y lo que vas a conectar. Estos son los pines que usa el firmware de ProbeHarbor.",
  flashCta: "Flashear un ESP32",
  hardwareCta: "¿Qué puedo conectar?",
  chooseBoard: "Tu placa",
  choosePart: "Qué vas a conectar",
  boardOnly: "Solo la placa",
  wiringTitle: "{part} en {board}",
  pinoutTitle: "{board}: los pines que usa ProbeHarbor",
  testedNote:
    "Probado con este chip y estos números de pin. Las posiciones vienen de la distribución publicada de la placa; compáralas con las etiquetas de la tuya.",
  labelsOnly:
    "No se muestra la posición de los pines porque las placas que se venden con este nombre varían. Busca cada pin por la etiqueta impresa a su lado.",
  cameraNote:
    "Experimental: la cámara y un sensor SHT31 están probados en una placa, pero los demás sensores en estos pines aún no. Esta distribución sale de la foto de un vendedor (FORIOT); otras placas con este nombre pueden ser distintas.",
  undersideNote:
    "El dibujo muestra la placa desde arriba, pero los nombres de los pines pueden estar impresos solo por debajo. Al darle la vuelta a la placa, la izquierda y la derecha se intercambian. Otras versiones, como la SuperMini Plus, pueden tener otra distribución.",
  colPart: "Cable o pin",
  colUse: "Para qué",
  colPin: "Pin de la placa",
  whereLeft: "Lado izquierdo, n.º {n} desde arriba",
  whereRight: "Lado derecho, n.º {n} desde arriba",
  whereLabel: "Por su etiqueta",
  roles: {
    "3V3": "3,3 V",
    GND: "Tierra",
    data: "Datos",
    sda: "I²C SDA",
    scl: "I²C SCL",
    leak: "Fuga",
    door: "Puerta",
    battery: "Batería",
  },
  pins: {
    red: "rojo",
    yellow: "amarillo",
    black: "negro",
    wire1: "cable 1",
    wire2: "cable 2",
  },
  parts: {
    ds18b20: {
      name: "Sonda DS18B20",
      notes: [
        "Pon la resistencia de 4,7 kΩ entre los cables amarillo y rojo. Sin ella, no se detecta la sonda.",
        "Hasta 4 sondas pueden compartir estos tres cables con una sola resistencia.",
        "Los colores pueden variar según el vendedor; revisa la ficha del producto.",
      ],
    },
    dht22: {
      name: "DHT22 o DHT11",
      notes: [
        "Los módulos en una placa pequeña suelen traer ya la resistencia; en ese caso, no la pongas.",
        "El orden de los pines varía según el módulo. Guíate por los nombres impresos en el tuyo.",
        "También se detecta un DHT11, pero no hemos probado ninguno.",
      ],
    },
    i2c: {
      name: "Sensor I²C (BME280, SHT31, AHT20)",
      notes: [
        "Se detecta solo al arrancar. Reinicia la placa después de conectarlo.",
        "VIN puede aparecer como VCC. El orden de los pines varía según el módulo.",
        "Usa cables cortos, de menos de 1 m aproximadamente.",
      ],
    },
    "leak-module": {
      name: "Módulo sensor de fugas (LM393)",
      notes: [
        "Usa 3,3 V, nunca 5 V, para que su salida sea segura para la placa.",
        "Marca Fuga al flashear. Gira el ajuste hasta que una gota de agua indique Mojado y comprueba que después vuelva a Seco.",
      ],
    },
    "leak-wires": {
      name: "Contacto de fuga (dos cables pelados)",
      notes: [
        "Dos tornillos o puntas de acero inoxidable a unos 5 mm. Cualquiera puede ir a cualquiera de los dos pines.",
        "Marca Fuga al flashear y pruébalo con tu propia agua.",
      ],
    },
    door: {
      name: "Interruptor de puerta (reed)",
      notes: [
        "Cualquier cable puede ir a cualquiera de los dos pines. El imán va en la puerta.",
        "Marca Puerta al flashear. Con el imán lejos indica Abierta.",
      ],
    },
    battery: {
      name: "Nivel de batería",
      notes: [
        "Solo para una celda de litio de 3,7 V. Las dos resistencias de 100 kΩ reducen su voltaje a la mitad; conectarla directamente puede dañar la placa.",
        "Esto solo mide la batería. No alimenta la placa.",
        "Marca Batería al flashear.",
      ],
    },
  },
  supportsTitle: "Qué puedes conectar a la {board}",
  supportsLede:
    "El firmware puede leer todo esto a la vez, salvo que DS18B20 y DHT22 comparten un pin:",
  supports: {
    ds18b20: "hasta 4 en un solo pin.",
    dht22: "uno, en lugar de las sondas DS18B20. Usan el mismo pin.",
    i2c: "uno. Si hay varios conectados, solo se lee el primero que se encuentra.",
    "leak-module": "uno, ya sea un módulo o dos cables pelados.",
    door: "uno.",
    battery: "una celda de litio, solo el nivel.",
  },
  sharesPower:
    "Esta placa tiene un solo pin para cada uno de estos: {pins}. Para conectar varios sensores, une los cables correspondientes, por ejemplo en una protoboard o con un conector de palanca.",
  otherPins:
    "Un sensor en cualquier otro pin no se lee. Los pines están fijados en el firmware; para usar otros tendrías que cambiarlos ahí y compilarlo tú.",
  takenTitle: "Pines que debes dejar libres",
  colTaken: "Por qué",
  taken: {
    camera: { short: "cámara", long: "La cámara los usa todo el tiempo." },
    memory: {
      short: "memoria",
      long: "Conectados a la memoria de la placa. Un cable aquí puede impedir que arranque.",
    },
    sd: {
      short: "tarjeta SD",
      long: "La ranura para tarjeta SD, en placas de este diseño. ProbeHarbor no usa la tarjeta.",
    },
    led: { short: "LED", long: "El LED de color, en placas de este diseño." },
    startup: {
      short: "arranque",
      long: "Se leen al arrancar la placa; un cable aquí puede impedir que arranque. El pin 0 es también el botón Boot: mantenerlo a tierra 5 segundos borra el Wi-Fi y la clave del dispositivo.",
    },
    usb: { short: "USB", long: "La conexión USB de la placa." },
    serial: { short: "serie", long: "El puerto serie, para grabar el firmware y ver mensajes." },
  },
  beforeTitle: "Antes de conectar la corriente",
  before: [
    "Desconecta el cable USB mientras haces el cableado.",
    "Los dibujos muestran la placa desde arriba, con el conector USB abajo.",
    "Las placas marcan los pines de distintas formas: GPIO 4 puede decir 4, D4, IO4 o G4.",
    "Los clones pueden tener otra distribución. Si una etiqueta de tu placa no coincide con el dibujo, haz caso a la etiqueta.",
    "Los pines con la misma etiqueta son equivalentes: sirve cualquier GND.",
  ],
  feather: "Placas Adafruit Feather: qué pines usar",
  source: "De dónde sale la distribución de pines de {board}",
  diagramLink: "Ver el diagrama de cableado",
};

export default messages;
