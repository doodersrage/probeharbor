import type { CompareGuideOverlay } from "../index";

export default {
  "diy-mqtt": {
    title: "ProbeHarbor vs MQTT casero",
    seoTitle: "Alertas de helada con MQTT: Node-RED autoalojado o servicio",
    headline:
      "Alertas de helada con MQTT casero: Node-RED autoalojado vs una capa de alertas alojada",
    description:
      "¿Usas Mosquitto y Node-RED para alertas de helada? Qué exige un sistema autoalojado fiable (auth, TLS, SMS) y cómo reenviar MQTT a alertas alojadas.",
    competitor: "MQTT casero / Node-RED",
    summary:
      "Un broker Mosquitto y Node-RED pueden avisar de heladas en un garaje, y si ya los tienes bien protegidos quizá sea todo lo que necesitas. El trabajo está en los bordes: autenticación y TLS en Mosquitto 2.0, un nodo de correo o de Twilio y un equipo que no se apague. ProbeHarbor puede hacer el último tramo: deja MQTT en tu red local y reenvía las lecturas por HTTPS.",
    lede: "Un sistema MQTT casero funciona: un ESP publica en Mosquitto, Node-RED compara la lectura con un umbral y un nodo de correo o SMS envía la alerta. Lo difícil es que sea fiable. Desde Mosquitto 2.0 hay que configurar la autenticación antes de que los clientes puedan conectarse, y Mosquitto advierte de que sin TLS las contraseñas viajan en claro. El editor de Node-RED no está protegido por defecto. El correo necesita el complemento node-red-node-email, los SMS implican una cuenta de Twilio (unos 0,0083 US$ por mensaje en EE. UU. más 1,15 US$ al mes por el número, sin contar tasas de operador), y el equipo que lo ejecuta todo tiene que seguir encendido. ProbeHarbor puede ser la capa de alertas externa: deja MQTT en local, reenvía las lecturas a /api/ingest/mqtt y deja que envíe alertas por correo, chat y SMS, además de una alerta de caída cuando tu equipo deja de responder.",
    whenProbeHarbor: [
      "Quieres alertas de helada y fugas por SMS, correo o push sin configurar Twilio tú mismo",
      "Los miembros del hogar necesitan acceso sin una VPN hacia tu Raspberry Pi",
      "Sigues usando ESP/Arduino: envío por HTTPS o puente MQTT→HTTP",
    ],
    whenOther: [
      "Ya tienes Mosquitto con autenticación y TLS, y Node-RED con adminAuth, y te gusta mantenerlos",
      "Todas las automatizaciones deben quedarse en tu red local, sin depender de la nube",
      "Solo necesitas correo, o unos pocos SMS al mes con tu propia cuenta de Twilio",
      "Necesitas protocolos industriales que ProbeHarbor no habla",
    ],
    diySteps: [
      "Conserva tu broker y tus flujos. Crea una cuenta gratuita de ProbeHarbor y un dispositivo push en Dashboard → Devices, y copia su clave.",
      'Importa el <a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>flujo de Node-RED</a> listo para usar o sigue la <a class="text-link" href="/about/mqtt-bridge">receta del puente MQTT</a>. Se suscribe a un tema, envía como máximo una lectura por minuto y la publica en <code>/api/ingest/mqtt</code> con la clave del dispositivo.',
      'Si tus sensores publican en Celsius o con sus propios nombres de campo, conviértelos antes en un nodo de función; la <a class="text-link" href="/integrations/node-red#your-topics">guía de Node-RED</a> explica cómo.',
      "En Dashboard → Alerts, fija el umbral de helada y activa la alerta de caída. Si la Pi, el broker o Node-RED dejan de reenviar, ProbeHarbor nota el silencio y te avisa, algo que un sistema no puede hacer por sí mismo cuando es él lo que ha fallado.",
      "Mantén las automatizaciones locales en Node-RED o Home Assistant; ProbeHarbor solo necesita las lecturas que reenvíes.",
    ],
    limitations: [
      "Las alertas dependen de tu conexión a internet y del servicio de ProbeHarbor; un sistema totalmente local sigue funcionando sin internet.",
      "Las lecturas salen de tu red. Si no deben salir nunca, quédate con todo autoalojado.",
      "El endpoint MQTT solo lee el contenido y no tiene en cuenta el tema: la clave del dispositivo decide a qué dispositivo pertenece la lectura.",
      "Las alertas por SMS y webhook requieren Pro (10 US$ al mes), en lugar de pagar a Twilio por mensaje.",
    ],
    rows: [
      {
        capability: "Mantenimiento del broker / servidor",
        probeharbor: "Alojado (ningún Mosquitto que parchear)",
        other: "Configuras tú autenticación, TLS y actualizaciones",
      },
      {
        capability: "Alertas de helada y fugas",
        probeharbor: "Canales integrados + reloj de horas hasta la helada",
        other: "Flujo de Node-RED + nodo de correo o Twilio",
      },
      {
        capability: "Coste de los SMS",
        probeharbor: "Incluido en Pro (10 US$/mes)",
        other:
          "Twilio: ~0,0083 US$ por SMS en EE. UU. + 1,15 US$/mes el número, más tasas de operador",
      },
      {
        capability: "Alerta si cae tu propio sistema",
        probeharbor: "Sí, alerta de caída enviada desde la nube",
        other: "Requiere un monitor externo aparte",
      },
      {
        capability: "Ingesta desde ESP",
        probeharbor: "Clave de dispositivo HTTPS o puente MQTT",
        other: "Diseño de temas MQTT",
      },
      {
        capability: "Historial y CSV",
        probeharbor: "En planes de pago",
        other: "Influx/Postgres que gestionas tú",
      },
      {
        capability: "Compartir con la familia",
        probeharbor: "Invitaciones al hogar",
        other: "VPN o proxy inverso",
      },
    ],
    faqs: [
      {
        question: "¿Puedo conservar MQTT y usar ProbeHarbor a la vez?",
        answer:
          "Sí. Mantén Mosquitto o Home Assistant en tu red local para las automatizaciones locales y reenvía los topics que elijas por HTTPS. ProbeHarbor es la capa externa de alertas de helada y fugas y de historial.",
      },
      {
        question: "¿Tengo que gestionar Twilio por mi cuenta?",
        answer:
          "No. Los canales push y de chat están alojados en todos los planes, y los SMS en Pro. Con MQTT casero normalmente tienes que configurar Twilio o el correo tú mismo y mantener ese sistema en línea.",
      },
      {
        question: "¿Dónde está la receta del puente MQTT?",
        answer:
          "En probeharbor.dev/about/mqtt-bridge, y la integración HACS en probeharbor.dev/integrations/home-assistant.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "Mosquitto: métodos de autenticación",
        },
        {
          label: "Mosquitto: mosquitto.conf (las contraseñas necesitan TLS)",
        },
        {
          label: "Mosquitto: certificados TLS",
        },
        {
          label: "Node-RED: proteger el editor",
        },
        {
          label: "node-red-node-email",
        },
        {
          label: "Precios de SMS de Twilio en EE. UU.",
        },
      ],
    },
  },
  govee: {
    title: "ProbeHarbor vs Govee",
    seoTitle: "Alternativa casera a Govee para alertas de helada en el garaje",
    headline: "Una alternativa casera a Govee para alertas de helada en el garaje",
    description:
      "Los sensores Govee son baratos, con alertas en la app y sin suscripción. Una sonda ESP32 de 25 US$ añade correo, SMS y alerta de caída. Costes, pasos, límites.",
    summary:
      "Los sensores Govee son la opción barata y sencilla cuando basta una notificación en la app: el H5075 Bluetooth cuesta 27,99 US$, sin suscripción. Una sonda ESP32 casera tiene sentido si necesitas alertas fuera de la app, un aviso cuando el sensor deja de enviar o un sensor de fuga en la misma cuenta.",
    lede: "Govee fabrica termohigrómetros económicos. El H5075, solo Bluetooth, cuesta 27,99 US$, y los modelos Wi‑Fi como el H5179, o el R1 con su pasarela, informan cuando no estás en casa, todos sin suscripción y con hasta dos años de datos exportables en algunos modelos. Las alertas son notificaciones en la app cuando una lectura sale de tu rango; las páginas de Govee que revisamos no mencionan correo ni SMS. La vía casera es un ESP32 con una sonda impermeable, unos 25 US$ en piezas, que envía a ProbeHarbor, que puede mandar alertas por correo, apps de chat y SMS (Pro), además de avisar cuando la sonda deja de enviar.",
    whenProbeHarbor: [
      "Necesitas alertas fuera de la app: correo, apps de chat, SMS o webhooks",
      "Quieres un aviso cuando el sensor deja de enviar, no solo cuando se sale de rango",
      "Quieres sensores de fuga y alertas de helada en una cuenta, compartida con tu hogar",
      "Quieres sondas ESP, Pico o Arduino que controlas tú, o varias sondas en una placa",
    ],
    whenOther: [
      "Te basta una notificación en la app y quieres el sensor terminado más barato: el H5075 cuesta 27,99 US$",
      "Usas Home Assistant con cobertura Bluetooth: su integración oficial Govee Bluetooth lee muchos sensores Govee en local",
      "Quieres hasta dos años de historial exportable sin suscripción (R1, H5179)",
      "Prefieres no montar ni flashear nada",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas.',
      'Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta), que envía tu Wi‑Fi y la clave del dispositivo por USB y confirma la primera lectura.',
      "Sujeta la sonda a la tubería más fría del garaje y alimenta la placa con un cargador USB en un lugar seco.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída, para que también se avise si la placa o el Wi‑Fi dejan de responder.",
      '¿Ya tienes sensores Govee en Home Assistant? Envía sus lecturas a ProbeHarbor con <code>thermaltrace.push</code> (ver la <a class="text-link" href="/integrations/home-assistant#push">guía de Home Assistant</a>) para tener las mismas alertas con ellos.',
    ],
    limitations: [
      "La placa necesita alimentación USB; los sensores Govee funcionan meses con pilas AA o AAA.",
      "Para una sola habitación con calefacción, un sensor Govee cuesta más o menos lo mismo que placa, sonda y cargador, y no hay que montarlo.",
      "Las alertas por SMS y webhook requieren Pro (10 US$ al mes).",
      "Lo montas tú: una placa, una sonda y unos diez minutos con el flasheador web.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Tu propio ESP / Pico / Arduino",
        other: "Sensores Bluetooth o Wi‑Fi terminados",
      },
      {
        capability: "Lecturas fuera de casa",
        probeharbor: "Wi‑Fi directo a internet",
        other: "Modelos Wi‑Fi (H5179) o pasarela (R1); el H5075 es solo Bluetooth",
      },
      {
        capability: "Canales de alerta",
        probeharbor:
          "Correo, push y apps de chat gratis; SMS y webhooks en Pro; estimación del tiempo hasta la helada",
        other: "Notificaciones en la app fuera de rango",
      },
      {
        capability: "Aviso si el sensor deja de enviar",
        probeharbor: "Sí, alerta de caída",
        other: "No figura",
      },
      {
        capability: "Precio",
        probeharbor: "Unos 25 US$ en piezas por sonda; plan Free, Member 4 US$/mes, Pro 10 US$/mes",
        other: "H5075 27,99 US$; R1 a 49,99 US$; sin suscripción",
      },
      {
        capability: "Exportación de datos",
        probeharbor: "CSV (Member+) y API (Pro)",
        other: "Exportación desde la app; 2 años de datos guardados en algunos modelos",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Integración HACS oficial + envío desde HA",
        other: "Integración oficial Govee Bluetooth (local)",
      },
    ],
    faqs: [
      {
        question: "¿Compensa una sonda casera frente a un sensor Govee?",
        answer:
          "Para una habitación con calefacción, normalmente no: un sensor Govee es barato y no hay que montarlo. Una sonda casera compensa si necesitas alertas fuera de la app, un aviso cuando el sensor deja de enviar, un sensor de fuga en la misma cuenta o varias sondas en una placa.",
      },
      {
        question: "¿Los sensores Govee avisan cuando no estás en casa?",
        answer:
          "Sí con un modelo Wi‑Fi como el H5179, o a través de una pasarela como la del R1. El H5075, solo Bluetooth, necesita el teléfono al alcance. Las alertas son notificaciones en la app; las páginas de Govee que revisamos no mencionan correo ni SMS.",
      },
      {
        question: "¿Los sensores Govee funcionan con Home Assistant?",
        answer:
          "Sí. La integración oficial Govee Bluetooth de Home Assistant lee muchos modelos en local, incluidos el H5075 y el H5179. Desde ahí puedes enviar las lecturas a ProbeHarbor con el servicio thermaltrace.push si quieres sus alertas.",
      },
      {
        question: "¿Cuál tiene mejores canales de alerta de helada?",
        answer:
          "ProbeHarbor: correo, push y apps de chat en todos los planes, SMS y webhooks en Pro, alerta de caída y estimación del tiempo hasta la helada. Govee envía notificaciones en la app.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "Termómetro inteligente GoveeLife R1 (pasarela + sensor)",
        },
        {
          label: "Termohigrómetro Wi‑Fi Govee (H5179)",
        },
        {
          label: "Termohigrómetro Bluetooth Govee (H5075)",
        },
        {
          label: "Home Assistant: integración Govee Bluetooth",
        },
      ],
    },
  },
  tempest: {
    title: "ProbeHarbor vs Tempest",
    seoTitle: "Estación Tempest vs una sonda casera contra heladas en tuberías",
    headline: "Estación meteorológica Tempest vs una sonda casera contra heladas en interiores",
    description:
      "Una Tempest mide el tiempo del jardín, no el garaje donde se congelan las tuberías. Combínala con una sonda ESP32 de 25 US$: qué ve cada una, pasos y límites.",
    summary:
      "Tempest destaca en el tiempo del jardín: viento, lluvia, rayos y temperatura exterior, sin suscripción. El riesgo de helada en tuberías está dentro. Una sonda ESP32 de 25 US$ en el garaje, el sótano o el taller vigila la fontanería; usa las dos.",
    lede: "Una Tempest en un mástil te da aire exterior, viento, lluvia y rayos, sin suscripción y con un flujo UDP local que Home Assistant puede leer. Las tuberías se congelan donde está el agua, normalmente un garaje, un sótano o un taller que la estación nunca ve: los datos de Tempest tienen una sola temperatura del aire, y es la exterior. La solución casera es un ESP32 con una sonda impermeable junto a la fontanería, unos 25 US$ en piezas, que envía a ProbeHarbor. Quédate la Tempest para el tiempo.",
    whenProbeHarbor: [
      "Necesitas la temperatura de espacios interiores o sin calefacción para el riesgo de las tuberías",
      "Las alertas deben saltar según la temperatura del espacio, no solo la del aire exterior",
      "Ya tienes o quieres sensores caseros por Wi-Fi",
    ],
    whenOther: [
      "Quieres una estación meteorológica exterior solar: viento, lluvia, rayos y pronósticos, sin suscripción",
      "Quieres un flujo meteorológico local en Home Assistant (el hub de Tempest emite UDP en tu red)",
      "No tienes tuberías en un espacio sin calefacción",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas.',
      'Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta), que envía tu Wi‑Fi y la clave del dispositivo por USB y confirma la primera lectura.',
      "Pon la sonda en la tubería más fría del garaje o del sótano, no fuera: la Tempest ya cubre el jardín.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída. Desde Member, el aviso de helada prevista usa el pronóstico de tu zona para avisarte antes de que llegue el frío.",
      '¿Usas Home Assistant? Su integración WeatherFlow lee la Tempest en local; envía la temperatura exterior a ProbeHarbor con <code>thermaltrace.push</code> (ver la <a class="text-link" href="/integrations/home-assistant#push">guía de Home Assistant</a>) para verla junto a la sonda.',
    ],
    limitations: [
      "Una sonda casera no es una estación meteorológica: sin viento, lluvia ni rayos.",
      "La placa necesita alimentación USB; la Tempest es solar.",
      "Las alertas por SMS y webhook requieren Pro (10 US$ al mes).",
      "Lo montas tú: una placa, una sonda y unos diez minutos con el flasheador web.",
    ],
    rows: [
      {
        capability: "Función principal",
        probeharbor: "Vigilancia de heladas / espacios interiores",
        other: "Clima exterior",
      },
      {
        capability: "Ubicación de la sonda",
        probeharbor: "Garaje, sótano, armario",
        other: "Tejado / jardín",
      },
      {
        capability: "Alertas de helada en tuberías",
        probeharbor: "Directas + reloj de horas hasta la helada",
        other: "Solo deducidas del exterior",
      },
      { capability: "Envío desde ESP casero", probeharbor: "Sí", other: "No aplica" },
      {
        capability: "¿Se complementan?",
        probeharbor: "Sí, usa ambos",
        other: "Sí: contexto exterior",
      },
    ],
    faqs: [
      {
        question: "¿Tempest sustituye a una sonda de helada interior?",
        answer:
          "No. Tempest mide el clima exterior del jardín. El riesgo de congelación de las tuberías está dentro (garaje, sótano, taller). Usa Tempest para el contexto exterior y ProbeHarbor para la sonda junto a las tuberías.",
      },
      {
        question: "¿Puedo usar Tempest y ProbeHarbor a la vez?",
        answer:
          "Sí. Muchos hogares mantienen Tempest para el clima y ProbeHarbor para las alertas de temperatura del espacio donde realmente está el agua.",
      },
      {
        question: "¿Basta con el aire exterior para detectar una helada en el garaje?",
        answer:
          "No de forma fiable. Los garajes van con retraso respecto al aire exterior y pueden congelarse cuando el jardín parece más templado, o mantenerse más cálidos mientras la temperatura exterior se desploma. Pon una sonda en el espacio.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "API UDP de Tempest (campos de datos)",
        },
        {
          label: "Preguntas frecuentes de Tempest (energía solar, hub)",
        },
        {
          label: "Home Assistant: integración WeatherFlow",
        },
      ],
    },
  },
  nest: {
    title: "ProbeHarbor vs termostato Nest",
    seoTitle: "Alertas de helada del termostato Nest vs una sonda casera",
    headline: "Temperatura de seguridad de Nest vs una sonda casera contra heladas en el garaje",
    description:
      "La temperatura de seguridad de Nest protege la casa calefactada. Para un garaje sin calefacción, monta una sonda ESP32 de 25 US$. Cobertura, pasos y límites.",
    summary:
      "La temperatura de seguridad de calefacción de Nest, activada de serie, enciende la calefacción y avisa a tu teléfono cuando la casa se enfría demasiado. No puede vigilar un garaje que baja de cero. Una sonda ESP32 de 25 US$ sí, y si usas Home Assistant puedes mostrar la lectura de tu Nest a su lado.",
    lede: "Un termostato Nest ya protege la parte con calefacción de la casa. Su temperatura de seguridad de calefacción viene activada de serie: cuando la casa se enfría hasta ella, Nest enciende la calefacción, aunque el termostato esté en Apagado, y envía una notificación a tu teléfono. Lo que no puede vigilar es un garaje, un sótano sin calefacción o un taller. Los sensores de temperatura Nest están clasificados para 0 °C a 40 °C y solo para interiores, y Google indica que la notificación no se envía si tu Wi‑Fi está caído. La solución casera es un ESP32 con una sonda impermeable en la tubería del garaje, unos 25 US$ en piezas, que envía a ProbeHarbor. Deja activada la temperatura de seguridad en cualquier caso: es lo que enciende la calefacción.",
    whenProbeHarbor: [
      "Tienes un garaje, sótano o taller fuera de la zona con calefacción, donde Nest no tiene un sensor clasificado",
      "Quieres una alerta desde la propia tubería, por correo, apps de chat o SMS, no solo una notificación en el teléfono",
      "Quieres enterarte cuando la sonda deja de enviar, aunque el Wi‑Fi de casa esté caído",
      "Ya tienes Nest en Home Assistant y quieres su lectura junto a la sonda del garaje",
    ],
    whenOther: [
      "Todas tus tuberías están dentro de la casa con calefacción: la temperatura de seguridad ya enciende la calefacción y avisa a tu teléfono, sin coste extra",
      "La habitación que quieres vigilar no baja de cero y está a unos 15 metros del termostato, así que un sensor de temperatura Nest puede cubrirla",
      "Una notificación en el teléfono te basta y no necesitas alertas por correo, chat o SMS",
      "Quieres algo que encienda la calefacción, no solo una alarma",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas. Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta).',
      "Sujeta la sonda a la tubería más fría del garaje o del sótano y alimenta la placa con un cargador USB en un lugar seco.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída. La envían los servidores de ProbeHarbor cuando la sonda deja de informar, así que llega a tu teléfono aunque el Wi‑Fi de casa esté caído.",
      'Para ver la casa junto al garaje, añade Nest a Home Assistant con su integración Nest (te registras tú en Google Device Access: un pago único de 5 US$). Después envía la temperatura del termostato a ProbeHarbor con <code>thermaltrace.push</code> y elígela como referencia interior en Dashboard → Devices → Thermostat; la <a class="text-link" href="/integrations/home-assistant#indoor-temperature">guía de Home Assistant</a> tiene el YAML. Aparece en Overview y History; las alertas de helada no la incluyen.',
      "Deja activada la temperatura de seguridad de calefacción de Nest. ProbeHarbor solo avisa; Nest es lo que enciende la calefacción.",
    ],
    limitations: [
      "ProbeHarbor no puede encender la calefacción. Te avisa; Nest actúa.",
      "Ver la lectura de Nest requiere Home Assistant y tu propio registro en Google Device Access (5 US$, una vez).",
      "Las alertas por SMS están en Pro. Las alertas de la sonda por correo y apps de chat son gratis.",
      "La placa necesita alimentación USB. Si se va la luz deja de informar; ProbeHarbor envía la alerta de caída, pero no hay lecturas hasta que vuelva la luz salvo que añadas una batería USB.",
      "La sonda la montas y colocas tú; un Nest se instala una vez.",
    ],
    rows: [
      {
        capability: "Función principal",
        probeharbor: "Alertas de helada y fugas para cualquier espacio",
        other: "Control de calefacción y refrigeración de la casa",
      },
      {
        capability: "Alerta de temperatura baja",
        probeharbor: "Tu umbral, por correo, push o apps de chat; SMS en Pro",
        other:
          "Temperatura de seguridad: enciende la calefacción y avisa al teléfono; activada de serie",
      },
      {
        capability: "Garaje sin calefacción bajo cero",
        probeharbor: "Sonda impermeable clasificada de −55 °C a 125 °C",
        other: "Sensor de temperatura Nest: 0–40 °C, solo interiores",
      },
      {
        capability: "Alerta con el Wi‑Fi de casa caído",
        probeharbor: "Alerta de caída enviada desde la nube cuando la sonda calla",
        other: "No; Google indica que la notificación no se envía",
      },
      {
        capability: "Enciende la calefacción",
        probeharbor: "No",
        other: "Sí, incluso en Apagado",
      },
      {
        capability: "Detección de fugas",
        probeharbor: "Sí, sensores de fuga",
        other: "No figura",
      },
      {
        capability: "Lectura de la casa junto a la sonda",
        probeharbor: "Mediante Home Assistant, en Overview y History",
        other: "N/A",
      },
      {
        capability: "API para desarrolladores",
        probeharbor: "Ingesta HTTP en todos los planes; claves de API en Pro",
        other: "Device Access: 5 US$ una vez; sensores no disponibles",
      },
    ],
    faqs: [
      {
        question: "¿Un termostato Nest envía alertas de helada?",
        answer:
          "Sí, para la casa. La temperatura de seguridad de calefacción viene activada de serie: cuando la casa se enfría hasta ella, Nest enciende la calefacción, aunque esté en Apagado, y envía una notificación a tu teléfono. Mide donde están el termostato o un sensor de temperatura Nest, no un garaje sin calefacción.",
      },
      {
        question: "¿Puedo poner un sensor de temperatura Nest en el garaje?",
        answer:
          "Google lo clasifica para 0 °C a 40 °C y solo para interiores, con un alcance Bluetooth de unos 15 metros, así que un garaje que se congela queda fuera de su clasificación. Además, cuando un sensor está activo, Nest calienta la casa según la temperatura de ese sensor, y eso no es lo que quieres de un garaje.",
      },
      {
        question: "¿Nest me avisará si se cae el Wi‑Fi?",
        answer:
          "Google indica que si tu Wi‑Fi está caído cuando se alcanza la temperatura de seguridad, no recibirás la notificación, aunque el termostato siga calentando. La alerta de caída de ProbeHarbor la envían sus servidores cuando una sonda deja de informar, así que llega a tu teléfono por datos móviles.",
      },
      {
        question: "¿ProbeHarbor puede mostrar la lectura de mi Nest?",
        answer:
          "A través de Home Assistant. Añade Nest a Home Assistant (te registras tú en Google Device Access, 5 US$ una vez), envía la temperatura del termostato con el servicio thermaltrace.push y elígela como referencia interior. Aparece en Overview y History junto a la sonda del garaje; las alertas de helada no la incluyen.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "Google Nest: temperaturas de seguridad",
        },
        {
          label: "Google Home: ajustes de notificaciones de Nest",
        },
        {
          label: "Google Home: sensor de temperatura Nest",
        },
        {
          label: "Especificaciones del sensor de temperatura Nest",
        },
        {
          label: "Device Access: dispositivos compatibles",
        },
        {
          label: "Device Access: tarifa de registro",
        },
      ],
    },
  },
  ecobee: {
    title: "ProbeHarbor vs termostato Ecobee",
    seoTitle: "Alertas de frío de ecobee vs una sonda casera para el garaje",
    headline:
      "Alertas de baja temperatura de ecobee vs una sonda casera contra heladas en el garaje",
    description:
      "ecobee avisa del frío en la casa y en las salas con SmartSensor. Para un garaje sin calefacción, monta una sonda ESP32 de 25 US$. Cobertura, pasos y límites.",
    summary:
      "Los termostatos ecobee tienen una alerta de baja temperatura, y los SmartSensor llevan las lecturas a otras salas interiores a menos de 18 metros. Ninguno está pensado para un garaje que se congela. Una sonda ESP32 de 25 US$ sí, y si usas Home Assistant puedes mostrar la lectura del ecobee a su lado.",
    lede: "Un ecobee cubre la casa mejor de lo que se cree. Sus ajustes incluyen una alerta de baja temperatura con el umbral que elijas, y ecobee indica que su app te avisa de caídas bruscas de temperatura que podrían congelar o reventar tuberías. Los SmartSensor añaden lecturas de temperatura y presencia en otras salas, hasta a 18 metros por radio de 915 MHz. Pero son solo para interiores, y ecobee no publica un rango de funcionamiento para espacios fríos. Para un garaje independiente, un sótano o un taller que baja de cero, la solución casera es un ESP32 con una sonda impermeable en la tubería, unos 25 US$ en piezas, que envía a ProbeHarbor.",
    whenProbeHarbor: [
      "Tienes un garaje independiente, sótano o taller que baja de cero, donde los SmartSensor no están clasificados para funcionar",
      "Quieres la lectura en la tubería, no la del aire de una sala",
      "Quieres alertas por correo, apps de chat o SMS, y además una alerta cuando la sonda deja de enviar",
      "Quieres sensores de fuga y alertas de helada en la misma cuenta",
    ],
    whenOther: [
      "Quieres una alerta de baja temperatura para la propia casa: la alerta de baja temperatura del ecobee lo cubre",
      "Las salas que te preocupan tienen calefacción y están a menos de 18 metros del termostato, así que los SmartSensor pueden cubrirlas, con detección de presencia de regalo",
      "Ya usas ecobee Smart Security con sensores de puerta y lo quieres todo en una app (planes desde 5 US$ al mes)",
      "Quieres algo que gestione la calefacción, no solo una alarma",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas. Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta).',
      "Monta la sonda en la tubería más fría del garaje o del sótano: el trabajo que los SmartSensor, solo para interiores, no pueden hacer.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída, que envían los servidores de ProbeHarbor cuando la sonda deja de informar.",
      'Para ver la casa junto al garaje, añade ecobee a Home Assistant; su integración ecobee inicia sesión con tu cuenta de ecobee.com, sin clave de desarrollador. Después envía la temperatura del termostato con <code>thermaltrace.push</code> y elígela como referencia interior en Dashboard → Devices → Thermostat; la <a class="text-link" href="/integrations/home-assistant#indoor-temperature">guía de Home Assistant</a> tiene el YAML. Aparece en Overview y History; las alertas de helada no la incluyen.',
      "Mantén activada la alerta de baja temperatura del propio ecobee para la casa.",
    ],
    limitations: [
      "ProbeHarbor no gestiona la calefacción; el ecobee sí.",
      "Ver la lectura del ecobee requiere Home Assistant, y aparece en Overview y History, no en las alertas de helada.",
      "ProbeHarbor muestra una sola lectura de referencia interior, no cada SmartSensor.",
      "La placa necesita alimentación USB. Si se va la luz deja de informar; ProbeHarbor envía la alerta de caída, pero no hay lecturas hasta que vuelva la luz salvo que añadas una batería USB.",
      "La sonda la montas y colocas tú; los SmartSensor se emparejan con el termostato tal cual.",
    ],
    rows: [
      {
        capability: "Función principal",
        probeharbor: "Alertas de helada y fugas para cualquier espacio",
        other: "Control de calefacción y refrigeración de la casa",
      },
      {
        capability: "Alerta de temperatura baja",
        probeharbor: "Tu umbral, por correo, push o apps de chat; SMS en Pro",
        other: "Alerta de baja temperatura configurable; la app avisa de caídas bruscas",
      },
      {
        capability: "Sensores remotos",
        probeharbor: "Sondas impermeables de −55 °C a 125 °C, donde haya Wi‑Fi",
        other: "SmartSensor: 915 MHz, hasta 18 m, solo interiores",
      },
      {
        capability: "Detección de presencia",
        probeharbor: "No",
        other: "Sí, en los SmartSensor",
      },
      {
        capability: "Gestiona la calefacción",
        probeharbor: "No",
        other: "Sí",
      },
      {
        capability: "Detección de fugas",
        probeharbor: "Sí, sensores de fuga",
        other: "No figura",
      },
      {
        capability: "Lectura de la casa junto a la sonda",
        probeharbor: "Mediante Home Assistant, en Overview y History",
        other: "N/A",
      },
      {
        capability: "API para desarrolladores",
        probeharbor: "Ingesta HTTP en todos los planes; claves de API en Pro",
        other: "No acepta nuevos registros de desarrolladores",
      },
    ],
    faqs: [
      {
        question: "¿Un ecobee envía alertas de helada?",
        answer:
          "Para la casa, sí. Los ajustes de ecobee incluyen una alerta de baja temperatura con el umbral que fijes, y ecobee indica que su app te avisa de caídas bruscas de temperatura que podrían congelar tuberías. No ve un garaje sin calefacción salvo que haya un sensor allí, y los SmartSensor son solo para interiores.",
      },
      {
        question: "¿Puedo poner un SmartSensor de ecobee en el garaje?",
        answer:
          "ecobee indica que los SmartSensor son solo para interiores y deben estar a menos de 18 metros del termostato. Publica un rango de almacenamiento (−35 °C a 45 °C) pero no de funcionamiento, así que un garaje que se congela queda fuera de lo que ecobee documenta.",
      },
      {
        question: "¿ProbeHarbor puede mostrar la lectura de mi ecobee?",
        answer:
          "A través de Home Assistant. Su integración ecobee inicia sesión con tu cuenta de ecobee.com (sin clave de desarrollador desde Home Assistant 2026.3); envía la lectura con el servicio thermaltrace.push y elígela como referencia interior. Aparece en Overview y History junto a la sonda del garaje; las alertas de helada no la incluyen.",
      },
      {
        question: "¿Debo sustituir mi ecobee por ProbeHarbor?",
        answer:
          "No. El ecobee gestiona la calefacción y vigila la casa; ProbeHarbor vigila el espacio sin calefacción. Usa los dos.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "ecobee SmartSensor (alcance, radio, alertas)",
        },
        {
          label: "API de ecobee: ajustes del termostato (alerta de baja temperatura)",
        },
        {
          label: "Desarrolladores de ecobee (estado del registro)",
        },
        {
          label: "Planes de ecobee Smart Security",
        },
        {
          label: "Home Assistant: integración ecobee",
        },
      ],
    },
  },
  tempstick: {
    title: "ProbeHarbor vs TempStick",
    seoTitle: "Alternativa casera a Temp Stick: alarma de heladas ESP32",
    headline: "Una alternativa casera a Temp Stick: monta una alarma de heladas con ESP32",
    description:
      "Monta una alarma de heladas tipo Temp Stick con un ESP32 y una sonda de 25 US$, o compra el Temp Stick de 149 US$. Pasos, costes, límites y quién debe comprar.",
    summary:
      "Si sabes enchufar una placa y usar un flasheador en el navegador, un ESP32 con una sonda impermeable hace el trabajo del Temp Stick por unos 25 US$ en piezas por punto. Si no, o si quieres SMS gratis sin configurar nada, compra el Temp Stick.",
    lede: "Temp Stick vende sensores Wi‑Fi terminados: 149 US$ el modelo estándar o unos 199 US$ el PRO con sonda de abrazadera para tubería, con alertas gratis por SMS, correo y app y sin suscripción. La vía casera es un ESP32 con un DS18B20 impermeable (unos 25 US$ en piezas) que instalas desde el navegador y que envía a ProbeHarbor, que manda las alertas: correo y apps de chat en el plan gratuito, SMS en Pro. Compensa si quieres varias sondas, un sensor de fuga o lecturas en Home Assistant. Para un solo sensor con SMS gratis, el Temp Stick es más sencillo.",
    whenProbeHarbor: [
      "Quieres sondas en varios puntos (tuberías, junto a la puerta, sótano) sin comprar un sensor de 149 US$ o más para cada uno",
      "Quieres sensores de fuga mojado/seco y alertas de helada en una sola cuenta",
      "Ya usas Home Assistant, ESPHome o MQTT y quieres que las lecturas fluyan en ambos sentidos",
      "Quieres avisos de helada por pronóstico, una estimación del tiempo hasta la helada o software cuyo código fuente puedas revisar",
    ],
    whenOther: [
      "Quieres un sensor terminado sin cablear, flashear ni configurar nada más que el Wi‑Fi",
      "No hay enchufe donde va el sensor: Temp Stick funciona un año o más con dos pilas AA de litio",
      "Quieres alertas por SMS gratis y sin suscripción",
      "Quieres alertas de pérdida de Wi‑Fi, y de corte de luz en el PRO, sin configurar nada",
    ],
    diySteps: [
      'Compra una placa ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total. La página del <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas.',
      "Conecta la sonda: alimentación a 3,3 V, tierra a GND y datos a GPIO 4, con la resistencia entre datos y 3,3 V.",
      'Crea una cuenta gratuita y un dispositivo push en Dashboard → Devices. Después instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta), que envía tu Wi‑Fi y la clave del dispositivo por USB y confirma la primera lectura.',
      "Sujeta la punta de la sonda al tramo de tubería más frío, bajo el aislante si lo hay, y deja la placa en un sitio más seco y templado que la sonda.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída, para que también se avise si la placa o el Wi‑Fi dejan de responder.",
    ],
    limitations: [
      "Lo montas tú: una placa, una sonda, un alimentador USB y unos diez minutos con el flasheador web. Un Temp Stick funciona nada más sacarlo de la caja.",
      "La placa necesita alimentación USB. Un Temp Stick funciona con pilas donde no hay enchufe.",
      "Las alertas por SMS requieren Pro (10 US$ al mes); las de Temp Stick son gratis.",
      "Si se va la luz, una placa alimentada por USB se queda callada con ella. ProbeHarbor avisa del silencio, pero necesitas una batería USB o un SAI para seguir recibiendo lecturas.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Casero: ESP32 / Pico / Arduino + DS18B20 o DHT22",
        other: "Sensor terminado a pilas o de corriente",
      },
      {
        capability: "Coste inicial",
        probeharbor: "Unos 25 US$ en piezas por sonda",
        other: "149 US$ el estándar; unos 199 US$ el PRO con abrazadera para tubería",
      },
      {
        capability: "Coste recurrente",
        probeharbor: "Plan Free; Member 4 US$/mes; Pro 10 US$/mes para SMS",
        other: "Ninguno",
      },
      {
        capability: "Sonda montada en la tubería",
        probeharbor: "Sí (DS18B20 impermeable sobre la tubería)",
        other: "Sí en el PRO (abrazadera para tubería)",
      },
      {
        capability: "Sensores de fuga / inundación",
        probeharbor: "Sí, alertan automáticamente al mojarse",
        other: "No figura en el modelo con abrazadera",
      },
      {
        capability: "Canales de alerta",
        probeharbor: "Correo, push y apps de chat gratis; SMS y webhooks en Pro",
        other: "SMS, correo y app, todo gratis",
      },
      {
        capability: "Compartir y datos",
        probeharbor: "Invitaciones al hogar, CSV (Member+), API (Pro)",
        other: "Hasta 10 contactos de alerta, exportación CSV, API pública",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Integración HACS oficial + envío desde HA",
        other: "A través de su API",
      },
      {
        capability: "Avisos por pronóstico",
        probeharbor: "Helada prevista (Member+), alertas del NWS (Pro, EE. UU.)",
        other: "No figura; alertas por umbral",
      },
    ],
    faqs: [
      {
        question: "¿Temp Stick es más fácil de configurar que ProbeHarbor?",
        answer:
          "Sí. Un Temp Stick se conecta al Wi‑Fi y funciona desde su app. ProbeHarbor necesita un ESP32 o una placa similar con un sketch precargado, o un Home Assistant, ESPHome o MQTT que ya tengas funcionando.",
      },
      {
        question: "¿Cuál es más barato?",
        answer:
          "Para un sensor con SMS, Temp Stick: 149–209 US$ una sola vez frente a unos 25 US$ en piezas más 100 US$/año de ProbeHarbor Pro. Para varias zonas o alertas solo por correo, ProbeHarbor: tres sondas cuestan unos 75 US$ en piezas y el plan Free incluye alertas por correo, frente a 447 US$ o más por tres Temp Sticks.",
      },
      {
        question: "¿Temp Stick cobra una suscripción?",
        answer:
          "No. Temp Stick afirma que la monitorización, el registro de datos y las alertas por SMS, correo y app son gratis durante toda la vida del sensor.",
      },
      {
        question: "¿ProbeHarbor puede vigilar una cabaña vacía como un Temp Stick?",
        answer:
          "Sí, si la cabaña tiene Wi‑Fi y corriente para un ESP32. Coloca una sonda impermeable en la tubería más fría, añade un sensor de fuga si quieres y elige alertas por correo (gratis) o SMS (Pro).",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        { label: "Sensor Wi‑Fi Temp Stick (149 US$)" },
        { label: "Temp Stick PRO con abrazadera para tubería" },
        { label: "Preguntas frecuentes de Temp Stick (tarifas, contactos, exportación, API)" },
      ],
    },
  },
  yolink: {
    title: "ProbeHarbor vs YoLink",
    seoTitle: "Alternativa casera a YoLink para alertas de helada en tuberías",
    headline: "Una alternativa casera a YoLink para alertas de helada en tuberías",
    description:
      "El kit con hub de YoLink (59,99 US$) es barato y terminado, pero su sensor de sala solo llega a −10 °C. Frente a una sonda ESP32 de 25 US$: costes y límites.",
    summary:
      "YoLink es la opción más barata y sencilla en sensores terminados: un kit con hub y sensor cuesta 59,99 US$, y la radio del hub llega a edificios anexos. Pero su sensor de sala YS8003 solo está clasificado hasta −10 °C, así que para una tubería en un espacio que se congela necesitas la sonda YS8004 de YoLink o una sonda ESP32 casera.",
    lede: "YoLink vende un kit de inicio, el hub YS1603 más un sensor YS8003, por 59,99 US$, y la radio del hub llega hasta 400 metros en campo abierto, ideal para garajes independientes y anexos. Pero fíjate en el modelo: YoLink clasifica el YS8003 para −10 °C a 50 °C en interiores secos. Para espacios que se congelan vende el YS8004, con una sonda cableada de −40 °C a 105 °C, por 35,49 US$. Las alertas push y por correo son gratis; los SMS son limitados salvo que contrates un plan de pago. La vía casera es un ESP32 con una sonda impermeable en la tubería, unos 25 US$ en piezas, que envía directamente a ProbeHarbor sin hub.",
    whenProbeHarbor: [
      "Quieres una sonda en la tubería y ningún hub propietario: la placa envía directamente a internet",
      "Ya usas Home Assistant, ESPHome o MQTT y quieres un destino más, no otro hub",
      "Quieres software con código fuente disponible y una API HTTP a la que cualquier placa pueda enviar",
      "Quieres avisos de helada por pronóstico y una estimación del tiempo hasta la helada además de alertas por umbral",
    ],
    whenOther: [
      "Quieres sensores a pilas terminados, sin cablear ni flashear, y no te importa el hub",
      "El espacio está lejos de tu Wi‑Fi: la radio del hub YoLink llega hasta 400 metros en campo abierto",
      "Quieres los demás dispositivos de YoLink (sensores de fuga, válvulas, sirenas) en una app, con integración integrada en Home Assistant",
      "No hay enchufe donde va el sensor",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas.',
      'Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta). La placa se conecta a tu Wi‑Fi y envía a ProbeHarbor directamente, sin hub.',
      "Sujeta la sonda a la tubería más fría y alimenta la placa con un cargador USB en un lugar seco. Una placa puede llevar varias sondas en el mismo cable.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída, para que también se avise si la placa o el Wi‑Fi dejan de responder.",
    ],
    limitations: [
      "Los sensores YoLink funcionan con pilas y la radio de su hub llega a anexos donde quizá no llega tu Wi‑Fi. El ESP32 necesita alimentación USB y Wi‑Fi donde esté.",
      "Un kit YoLink terminado se configura antes que montar una sonda.",
      "Para un sensor de sala barato en un espacio con calefacción, un YS8003 de 21,99 US$ cuesta menos que montar uno.",
      "Las alertas por SMS y webhook requieren Pro (10 US$ al mes).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Casero: ESP32 / Pico / Arduino + DS18B20 o DHT22",
        other: "Sensores a pilas terminados; requiere hub YoLink",
      },
      {
        capability: "Coste inicial",
        probeharbor: "Unos 25 US$ en piezas por sonda",
        other: "Kit con hub y sensor 59,99 US$; sensor con sonda YS8004 35,49 US$",
      },
      {
        capability: "Coste recurrente",
        probeharbor: "Plan Free; Member 4 US$/mes; Pro 10 US$/mes para SMS",
        other: "Push y correo gratis; SMS limitados sin plan de pago",
      },
      {
        capability: "Rango de temperatura",
        probeharbor: "Sonda DS18B20: −55 °C a 125 °C",
        other: "YS8003: −10 °C a 50 °C, interiores; sonda YS8004: −40 °C a 105 °C",
      },
      {
        capability: "Sonda montada en la tubería",
        probeharbor: "Sí (DS18B20 impermeable sobre la tubería)",
        other: "Sí, con el YS8004 (cable de 1 m)",
      },
      {
        capability: "Distancia al router",
        probeharbor: "Necesita Wi‑Fi o Ethernet en la placa",
        other: "Radio del hub hasta 400 m en campo abierto",
      },
      {
        capability: "Canales de alerta",
        probeharbor: "Correo, push y apps de chat gratis; SMS y webhooks en Pro",
        other: "Push y correo; SMS limitados o de pago",
      },
      {
        capability: "Exportación de datos",
        probeharbor: "CSV (Member+), API (Pro)",
        other: "Exportación desde la app",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Integración HACS oficial + envío desde HA",
        other: "Integración incluida (push desde la nube)",
      },
    ],
    faqs: [
      {
        question: "¿YoLink es más barato que ProbeHarbor?",
        answer:
          "En sensores terminados, normalmente sí. El kit con hub y sensor cuesta 59,99 US$ y cada YS8003 adicional 21,99 US$. Una sonda de ProbeHarbor cuesta unos 25 US$ en piezas y el plan Free incluye alertas por correo, pero la montas tú y los SMS requieren Pro.",
      },
      {
        question: "¿YoLink necesita un hub?",
        answer:
          "Sí. Los sensores YoLink hablan con un hub YoLink, que se conecta a tu red. Los dispositivos de ProbeHarbor envían directamente a internet por Wi‑Fi, Ethernet o datos móviles, sin hub.",
      },
      {
        question: "¿Los sensores YoLink funcionan en un garaje sin calefacción?",
        answer:
          "Depende del modelo. YoLink clasifica el YS8003 para −10 °C a 50 °C en interiores secos, así que un garaje más frío queda fuera de su rango. El YS8004 tiene una sonda cableada de −40 °C a 105 °C y es el que YoLink recomienda para congeladores.",
      },
      {
        question: "¿Por qué montar una sonda de ProbeHarbor en vez de comprar YoLink?",
        answer:
          "Más por la apertura que por el hardware: sin hub propietario, varias sondas en una placa, sensores de fuga en la misma cuenta y software con código fuente disponible que acepta lecturas de cualquier dispositivo capaz de enviar una petición HTTPS.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "Guía de sensores de temperatura YoLink (precios del kit y modelos)",
        },
        {
          label: "Soporte del YoLink YS8003 (manuales)",
        },
        {
          label: "YoLink y Home Assistant",
        },
      ],
    },
  },
  sensorpush: {
    title: "ProbeHarbor vs SensorPush",
    seoTitle: "Alternativa casera a SensorPush: sonda Wi‑Fi sin pasarela",
    headline: "Una alternativa casera a SensorPush para alertas de helada a distancia",
    description:
      "SensorPush necesita la pasarela G2 de 79,99 US$ para alertas fuera de casa. Una sonda ESP32 de 25 US$ envía por Wi‑Fi por sí sola. Costes, pasos y límites.",
    summary:
      "SensorPush fabrica sensores Bluetooth pequeños y precisos sin cuota mensual, pero las alertas fuera de casa necesitan la G2 Wi‑Fi Gateway de 79,99 US$. Una sonda ESP32 casera envía por Wi‑Fi por sí sola por unos 25 US$ en piezas; la montas tú y los SMS requieren ProbeHarbor Pro.",
    lede: "Los sensores SensorPush son compactos y precisos: el HT1 cuesta 54,95 US$ y el HT.w resistente al agua 69,99 US$, ambos especificados de −40 °C a 60 °C (−40 °F a 140 °F) con un año o más con una pila de botón. Usan Bluetooth, así que necesitas el teléfono al alcance o la G2 Wi‑Fi Gateway de 79,99 US$, que añade acceso en la nube, alertas por correo y una API sin cuota mensual. La vía casera empieza por el otro lado: un ESP32 con una sonda impermeable, unos 25 US$ en piezas, envía por Wi‑Fi por sí solo a ProbeHarbor, donde las alertas por correo y chat son gratis y los SMS están en Pro.",
    whenProbeHarbor: [
      "Quieres alertas remotas sin comprar una pasarela",
      "Quieres una sonda impermeable en la tubería, o varias sondas desde una sola placa",
      "Quieres alertas por SMS, apps de chat o webhooks, o un sensor de fuga en la misma cuenta",
      "Usas Home Assistant, ESPHome o MQTT y quieres que las lecturas lleguen ahí",
    ],
    whenOther: [
      "Quieres un sensor pequeño y terminado que dure un año o más con una pila de botón, sin enchufe",
      "Quieres temperatura y humedad del aire muy precisas (±0,3 °C típico en el HT1) para un humidificador de puros, instrumentos o vino",
      "Tendrás varios sensores en una zona y no te importa comprar una pasarela de 79,99 US$, sin cuota mensual",
      "Sueles estar en casa, así que el alcance Bluetooth de tu teléfono basta",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas. Añade un DHT22 si también quieres humedad.',
      'Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta). Envía tu Wi‑Fi y la clave del dispositivo por USB, así que la placa informa a internet sin pasarela.',
      "Sujeta la sonda a la tubería más fría y alimenta la placa con un cargador USB en un lugar seco.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída, para que también se avise si la placa o el Wi‑Fi dejan de responder.",
    ],
    limitations: [
      "Un DS18B20 tiene una precisión de unos ±0,5 °C; el HT1 es mejor para la temperatura del aire, y la sonda no mide humedad salvo que añadas un DHT22.",
      "La placa necesita alimentación USB; los sensores SensorPush funcionan con una pila de botón donde no hay enchufe.",
      "Las alertas por SMS y webhook requieren Pro (10 US$ al mes).",
      "Lo montas tú: una placa, una sonda y unos diez minutos con el flasheador web.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Casero: ESP32 / Pico / Arduino + DS18B20 o DHT22",
        other: "Sensor Bluetooth terminado",
      },
      {
        capability: "Coste inicial",
        probeharbor: "Unos 25 US$ en piezas por sonda",
        other: "54,95 US$ (HT1) o 69,99 US$ (HT.w) por sensor",
      },
      {
        capability: "Alertas fuera de casa",
        probeharbor: "Sí, los sensores envían por Wi‑Fi",
        other: "Requiere la G2 Wi‑Fi Gateway (79,99 US$)",
      },
      {
        capability: "Coste recurrente",
        probeharbor: "Plan Free; Member 4 US$/mes; Pro 10 US$/mes para SMS",
        other: "Ninguno; la nube de la pasarela no tiene cuota mensual",
      },
      {
        capability: "Apto para espacios bajo cero",
        probeharbor: "Sí (sonda DS18B20: −55 °C a 125 °C (−67 °F a 257 °F))",
        other: "Sí (−40 °C a 60 °C (−40 °F a 140 °F))",
      },
      {
        capability: "Canales de alerta",
        probeharbor: "Correo, push y apps de chat gratis; SMS y webhooks en Pro",
        other: "En la app y por correo; SMS no figura",
      },
      {
        capability: "Alimentación",
        probeharbor: "USB en la placa",
        other: "Pilas: más de 1 año (HT1), más de 2 años (HT.w)",
      },
      {
        capability: "API",
        probeharbor: "Envío HTTP en todos los planes; claves de API en Pro",
        other: "API para la nube de la pasarela",
      },
    ],
    faqs: [
      {
        question: "¿SensorPush funciona sin la pasarela?",
        answer:
          "Sí, por Bluetooth cuando tu teléfono está al alcance (SensorPush indica unos 100 metros (325 pies) en línea de visión). Para ver lecturas o recibir alertas cuando no estás, necesitas la G2 Wi‑Fi Gateway.",
      },
      {
        question: "¿SensorPush cobra una suscripción?",
        answer:
          "No. SensorPush afirma que el servicio en la nube incluido con la G2 Wi‑Fi Gateway no tiene cuota mensual.",
      },
      {
        question: "¿Qué cuesta menos para alertas de helada remotas?",
        answer:
          "Para un sensor con alertas remotas, SensorPush cuesta 134,94 US$ (HT1 más pasarela) una sola vez. Una sonda de ProbeHarbor cuesta unos 25 US$ en piezas con alertas por correo gratis, o 100 US$ más al año si quieres SMS en Pro. Cada sensor SensorPush adicional suma 54,95 US$; cada sonda adicional de ProbeHarbor, unos 25 US$, o menos si comparten placa.",
      },
      {
        question: "¿SensorPush es más preciso?",
        answer:
          "Para la temperatura del aire, sí: SensorPush indica ±0,3 °C (±0,5 °F) típico para el HT1, frente a unos ±0,5 °C (±1 °F) de un DS18B20. Para una alarma de helada cualquiera de los dos sobra, ya que el umbral de alerta debería estar unos grados por encima de 0 °C (32 °F) de todos modos.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        { label: "Sensor SensorPush HT1 (54,95 US$)" },
        { label: "Sensor resistente al agua SensorPush HT.w (69,99 US$)" },
        { label: "SensorPush G2 Wi‑Fi Gateway (79,99 US$; nube, alertas, API)" },
      ],
    },
  },
  shelly: {
    title: "ProbeHarbor vs Shelly H&T",
    seoTitle: "¿Shelly H&T en un garaje que se congela? Monta una sonda casera",
    headline: "Shelly H&T Gen3 vs una sonda casera contra heladas para espacios sin calefacción",
    description:
      "Shelly especifica el H&T Gen3 para 0–40 °C, así que no sirve en un garaje que se congela. Una sonda ESP32 de 25 US$ en la tubería sí. Pasos y límites.",
    summary:
      "El Shelly H&T Gen3 es un sensor Wi‑Fi de ambiente bien hecho, con pantalla de tinta electrónica, MQTT y webhooks, pero Shelly lo especifica para 0 °C a 40 °C, lo que lo descarta para espacios que de verdad se congelan. Un ESP32 casero con una sonda clasificada muy por debajo de cero, en la tubería, está hecho para eso.",
    lede: "El Shelly H&T Gen3 funciona alrededor de un año con cuatro pilas AA o por USB‑C, muestra temperatura y humedad en una pantalla de tinta electrónica y habla Wi‑Fi, MQTT y webhooks; Shelly Cloud puede enviar notificaciones push y por correo cuando se desconecta o se le agotan las pilas. Es un buen sensor para una sala con calefacción. Pero Shelly indica un rango de funcionamiento de 0 °C a 40 °C y 30–70 % de humedad, así que un garaje o sótano sin calefacción en una ola de frío queda fuera de su clasificación. La solución casera es un ESP32 con una sonda DS18B20 impermeable, clasificada hasta −55 °C, en la tubería, que envía a ProbeHarbor. Los Shelly de las salas con calefacción pueden seguir enviando a ProbeHarbor a través de Home Assistant.",
    whenProbeHarbor: [
      "El espacio puede bajar de 0 °C (32 °F), fuera del rango especificado del Shelly H&T",
      "Quieres la lectura en la tubería, bajo el aislamiento, no la del aire de la habitación",
      "Quieres alertas de helada, fugas y sensor desconectado, y avisos por pronóstico, sin crear automatizaciones",
      "Quieres que los miembros del hogar reciban las alertas mediante invitaciones al hogar",
    ],
    whenOther: [
      "Vigilas una sala con calefacción: un sótano, un cuarto de servicio o la vivienda",
      "Quieres un sensor a pilas terminado, con pantalla y sin cables",
      "Ya usas Home Assistant o MQTT y escribirás tú la automatización de temperatura",
      "Te bastan las notificaciones de desconexión y batería baja de Shelly Cloud",
    ],
    diySteps: [
      'Compra un ESP32, una sonda DS18B20 impermeable y una resistencia de 4,7 kΩ, unos 25 US$ en total; el <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra heladas</a> detalla las piezas.',
      'Instala el firmware desde Chrome o Edge con el <a class="text-link" href="/flash">flasheador web</a> (beta), que envía tu Wi‑Fi y la clave del dispositivo por USB y confirma la primera lectura.',
      "Sujeta la sonda a la tubería más fría, bajo el aislante si lo hay, y deja la placa en un sitio más seco y templado que la sonda.",
      "En Dashboard → Alerts, fija un umbral de helada entre 34 °F y 38 °F (1–3 °C) y activa la alerta de caída, para que también se avise si la placa o el Wi‑Fi dejan de responder.",
      'Deja tus Shelly H&T en las salas con calefacción. La integración Shelly de Home Assistant los lee en local, y <code>thermaltrace.push</code> puede enviar esas lecturas a ProbeHarbor (ver la <a class="text-link" href="/integrations/home-assistant#push">guía de Home Assistant</a>).',
    ],
    limitations: [
      "No hay pantalla en el sensor: la sonda se consulta en la app o el panel.",
      "La placa necesita alimentación USB; el H&T funciona alrededor de un año con pilas AA.",
      "No mide humedad salvo que añadas un DHT22; el H&T mide ambas.",
      "Las alertas por SMS y webhook requieren Pro (10 US$ al mes).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Casero: ESP32 / Pico / Arduino + DS18B20 o DHT22",
        other: "Sensor Wi‑Fi terminado con pantalla de tinta electrónica",
      },
      {
        capability: "Temperatura de funcionamiento",
        probeharbor: "Sonda DS18B20: −55 °C a 125 °C",
        other: "0 °C a 40 °C",
      },
      {
        capability: "Sonda montada en la tubería",
        probeharbor: "Sí (DS18B20 impermeable sobre la tubería)",
        other: "No; mide el aire en el propio aparato",
      },
      {
        capability: "Alimentación",
        probeharbor: "USB en la placa",
        other: "4 pilas AA (alrededor de 1 año) o USB‑C",
      },
      {
        capability: "Alertas",
        probeharbor:
          "Umbral de helada por correo, push y apps de chat; SMS en Pro; alerta de caída",
        other:
          "Shelly Cloud: push o correo por desconexión y batería baja; umbrales de temperatura mediante Actions",
      },
      {
        capability: "Integraciones locales",
        probeharbor: "Home Assistant (HACS), ESPHome, puente MQTT",
        other: "MQTT y webhooks (acciones URL); integración con Home Assistant",
      },
      {
        capability: "Sensores de fuga / inundación",
        probeharbor: "Sí, alertan automáticamente al mojarse",
        other: "No en este aparato",
      },
    ],
    faqs: [
      {
        question: "¿Se puede usar un Shelly H&T en un garaje sin calefacción?",
        answer:
          "Shelly indica para el H&T Gen3 una temperatura de funcionamiento de 0 °C a 40 °C. Un garaje que baja de cero queda fuera de ese rango, así que no es la herramienta adecuada para una alarma de helada allí.",
      },
      {
        question: "¿El Shelly H&T envía alertas de temperatura?",
        answer:
          "Shelly Cloud tiene opciones de push y correo para desconexión, batería baja y fallos del aparato. Las alertas por temperatura alta o baja se configuran como una Action que llama a una dirección web al cruzar un umbral, y Shelly indica que las Actions requieren conexión a internet.",
      },
      {
        question: "¿Un dispositivo Shelly puede enviar lecturas a ProbeHarbor?",
        answer:
          "Sí. La vía más sencilla para un H&T es Home Assistant, cuya integración Shelly lo lee en local, y después el servicio thermaltrace.push. La guía de recetas ESPHome y Shelly en probeharbor.dev/about/esphome-shelly-recipes explica cómo enviar directamente desde módulos Shelly Plus y Gen2.",
      },
    ],
    sources: {
      checkedOn: "diciembre de 2026",
      links: [
        {
          label: "Especificaciones del Shelly H&T Gen3 (base de conocimiento de Shelly)",
        },
        {
          label: "Notificaciones y acciones del Shelly H&T Gen3",
        },
        {
          label: "Home Assistant: integración Shelly",
        },
        {
          label: "Especificaciones técnicas del DS18B20 impermeable (Adafruit)",
        },
      ],
    },
  },
} satisfies CompareGuideOverlay;
