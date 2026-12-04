import type { AccessoryOverlay } from "../index";

export default {
  "claim-puck": {
    tagline:
      "Llave de presencia USB: haz el claim de un espacio con solo pulsar un botón y muestra el estado de heladas e inundación en el LED de una RP2040-Zero.",
  },
  "alert-beacon": {
    tagline:
      "Luz de estado para el escritorio o el pasillo que refleja los estados de heladas e inundación de Bay Buddy. No es una sonda de temperatura.",
  },
  "door-puck": {
    name: "Door puck (contacto de puerta)",
    tagline:
      "Contacto magnético reed o de botón que envía por POST la puerta abierta/cerrada a la ingesta, para el estado drafty y alertas a medida.",
  },
  "leak-puck": {
    name: "Leak puck (contacto de fugas)",
    tagline:
      "Placas de contacto con agua que envían por POST el estado mojado/seco de los sensores de inundación. Con las alertas activadas, ProbeHarbor avisa automáticamente cuando hay agua.",
  },
  "power-nudge": {
    name: "Power nudge (corte de luz)",
    tagline:
      "Contacto de detección de red USB o SAI que envía por POST la pérdida y la vuelta de la corriente, para que sepas cuándo el espacio se quedó sin luz.",
  },
  "kit-labels": {
    name: "Etiquetas QR y NFC del kit",
    shortName: "Etiquetas del kit",
    tagline:
      "Pegatinas QR imprimibles y etiquetas NFC opcionales con tu URL de ingesta push, para dar de alta dispositivos sin teclear claves.",
  },
  "probe-mount-kit": {
    name: "Kit de montaje de sonda",
    shortName: "Kit de montaje",
    tagline:
      "Bridas, clips para tubería, almohadillas adhesivas, pull-up de 4,7k e indicaciones de montaje del DS18B20 sumergible para una sonda antiheladas fiable.",
  },
  "claim-puck-case": {
    name: "Carcasa del Claim puck",
    shortName: "Carcasa del puck",
    tagline:
      "Carcasa, botón y difusor LED opcional para el claim puck RP2040-Zero: termina el montaje de la placa desnuda.",
  },
} satisfies AccessoryOverlay;
