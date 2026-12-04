import type { IntegrationsMessages } from "./en";

const es: IntegrationsMessages = {
  breadcrumbHome: "Inicio",
  breadcrumbIntegrations: "Integraciones",
  allIntegrations: "Todas las integraciones",
  otherIntegrationsTitle: "Otras integraciones",
  createShareLink: "Crear un enlace para compartir",
  startFreeShareLink: "Empieza gratis → enlace para compartir",
  pluginOnGithub: "Plugin en GitHub",

  hub: {
    title: "Integraciones",
    description:
      "Conecta ProbeHarbor con Home Assistant, Matter, MQTT, Grafana, Nest, Ecobee, webhooks y Zapier para recibir alertas de heladas e inundaciones.",
    kicker: "Integraciones",
    heading: "Conecta ProbeHarbor con tus herramientas",
    lede: "Alertas alojadas de heladas e inundaciones/fugas, más historial, para sondas ESP/Arduino, con Home Assistant, Matter / SmartThings, Node-RED, Influx, métricas de Prometheus, contexto del termostato y automatizaciones por webhook opcionales. Las guías de abajo están en probeharbor.dev; los análisis detallados de payloads y Grafana viven en el sitio de documentación para desarrolladores y se indican cuando salen del sitio.",
    dashboardShare: "Dashboard → Share",
    startFree: "Empieza gratis",
    hacsStatus: "Integración oficial de HACS, disponible en la tienda predeterminada de HACS.",
    devDocsHtml:
      '¿Buscas esquemas OpenAPI o detalles del JSON del dashboard de Grafana? La <a class="text-link" href="{devDocsUrl}" target="_blank" rel="noreferrer">documentación para desarrolladores (GitHub Pages)</a> se abre en una pestaña nueva. Además: <a class="text-link" href="/integrations/influx">Influx / Telegraf</a>, <a class="text-link" href="/integrations/node-red">Node-RED</a>, <a class="text-link" href="/integrations/automation">IFTTT / n8n</a>.',
    learnMore: "Más información",
    more: "Más",
    opensDevDocs: " (abre la documentación para desarrolladores)",
    diyTitle: "¿Sigues con MQTT casero?",
    diyCopy:
      "Puedes mantener Mosquitto en tu red local y replicar las lecturas en ProbeHarbor para alertas de heladas/inundaciones, enlaces para compartir y pruebas para reclamaciones al seguro.",
    compareDiy: "Comparar con MQTT casero",
    guidesHub: "Centro de guías",
    hacsInstallGuide: "Guía de instalación con HACS",
    ingestWebhooks: "Ingesta y webhooks",
    freezeMapEmbed: "Insertar el mapa de heladas",
  },

  ha: {
    title: "Alertas de heladas externas para Home Assistant",
    kicker: "Integración HACS",
    heading: "La alerta de heladas que sigue funcionando cuando Home Assistant está caído",
    lede: "Una automatización de Home Assistant no puede avisarte del corte de luz o de internet que deja a Home Assistant sin conexión, y a menudo es ese mismo evento el que deja que la casa se enfríe. Envía los sensores que ya tienes a ProbeHarbor y te avisará desde fuera cuando un espacio se acerque a la congelación, cuando un sensor de fugas se moje y cuando dejen de llegar lecturas. Mantén todo en local en Home Assistant; añade esto para las alertas que sí o sí tienen que llegarte.",
    hacsRepo: "Repositorio HACS en GitHub",
    vsDiyMqtt: "vs MQTT casero",
    statusHtml:
      'Disponible en la tienda predeterminada de HACS: busca <strong>ProbeHarbor</strong> en HACS. <a class="text-link" href="https://github.com/doodersrage/probeharbor/blob/main/docs/community/home-assistant-forum-post.md" target="_blank" rel="noreferrer">Borrador del post para el foro</a>',
    addsTitle: "Lo que aporta a una instalación de Home Assistant",
    addsItemsHtml: [
      "<strong>Una alerta cuando la casa se queda en silencio.</strong> Si las lecturas se detienen durante un número de horas que tú defines, ProbeHarbor te avisa. En invierno, el silencio suele significar que se cortó la luz o internet, y puede que la calefacción también.",
      "<strong>Alertas que no dependen de tu red.</strong> Correo, notificaciones push y apps de chat en el plan gratuito; SMS en Pro. Los miembros del hogar las reciben sin acceso a tu Home Assistant.",
      "<strong>Aviso antes de que llegue el frío.</strong> Una estimación del tiempo hasta la congelación en todos los planes, avisos de heladas según el pronóstico en Member y alertas del National Weather Service (EE. UU.) en Pro.",
      "<strong>Sin hardware nuevo.</strong> Envía cualquier entidad de temperatura o de fugas desde Home Assistant. Dos dispositivos son gratis.",
    ],
    addsFootHtml:
      'Dos direcciones, usa una o ambas: envía entidades de Home Assistant a ProbeHarbor para recibir alertas externas (el YAML se genera con tu clave en <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> cuando eliges Home Assistant), e importa las sondas de ProbeHarbor en Home Assistant como entidades con la integración HACS de abajo. Contexto: <a class="text-link" href="/answers/home-assistant-freeze-alert">cómo configurar una alerta de heladas en Home Assistant</a> y <a class="text-link" href="/answers/wifi-freeze-alarm-power-outage">qué pasa durante un corte de luz</a>.',
    pushTitle: "Enviar sensores de Home Assistant a ProbeHarbor",
    pushLede:
      "Esta es la vía de alertas externas: Home Assistant envía las lecturas a ProbeHarbor y ProbeHarbor manda las alertas de heladas, fugas y silencio. Usa el rest_command integrado de Home Assistant, así que aquí la integración de HACS es opcional.",
    pushStepsHtml: [
      'En <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a>, añade un dispositivo push y elige Home Assistant. ProbeHarbor genera el YAML de abajo con la URL de ingesta de ese dispositivo ya incluida.',
      "Pega el bloque <code>rest_command</code> en <code>configuration.yaml</code> y la automatización en <code>automations.yaml</code>, y sustituye <code>sensor.garage_temperature</code> y <code>sensor.garage_humidity</code> por los id de tus entidades.",
      "Reinicia Home Assistant (o recarga el YAML). El dispositivo muestra su primera lectura tras la siguiente ejecución de cinco minutos.",
      'En <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts</a>, fija un umbral de heladas y activa la alerta de caída, que te avisa cuando dejan de llegar lecturas durante las horas que elijas.',
    ],
    pushYamlCaption: "YAML generado (el panel rellena tu URL de ingesta real):",
    pushFootHtml:
      "Las claves planas como <code>temp1</code> se leen en °F, por eso la plantilla convierte los sensores en °C antes de enviarlos. La URL de ingesta contiene la clave del dispositivo: guárdala en <code>secrets.yaml</code> y no en una configuración compartida. Para enviar sensores con tipo (fuga, puerta, corriente), usa <code>thermaltrace.push</code> de la integración de HACS con un <code>payload</code>, como en el ejemplo de temperatura interior más abajo.",
    limitsTitle: "Limitaciones",
    limitsItemsHtml: [
      '<strong>El envío desde Home Assistant necesita su conexión a internet.</strong> Si se va la luz o internet, dejan de llegar lecturas. ProbeHarbor detecta el silencio (lo comprueba cada 15 minutos, con un margen de caída que fijas desde 30 minutos; por defecto, 2 horas), pero no puede saber la temperatura durante ese intervalo. Para tener lecturas durante un corte, pon una sonda en otra conexión, como la <a class="text-link" href="/about/cellular-ingest">red celular</a>, con batería de respaldo.',
      "<strong>Es un servicio en la nube.</strong> Las lecturas que envías salen de tu red y la integración de HACS consulta ProbeHarbor por internet (Home Assistant la clasifica como cloud polling). No es una integración solo local.",
      "<strong>Las entidades de HACS llevan el retraso del intervalo de consulta</strong> (5 minutos por defecto). Las alertas de ProbeHarbor se evalúan cuando llegan las lecturas, no cuando consulta Home Assistant.",
      "<strong>Límite de frecuencia:</strong> hasta 60 peticiones de ingesta por minuto por clave de dispositivo. La automatización generada envía una cada 5 minutos.",
      "<strong>Límites del plan:</strong> las alertas por SMS, los webhooks salientes hacia Home Assistant y los servicios entrantes de snooze/vacation/status requieren Pro.",
      "<strong>El dominio del servicio es <code>thermaltrace</code></strong>, el nombre anterior del producto, que se mantiene para que las automatizaciones existentes sigan funcionando: los servicios son <code>thermaltrace.push</code>, <code>thermaltrace.snooze</code>, etc.",
    ],
    installTitle: "Instalar con HACS",
    installStep1Html:
      "En Home Assistant, abre <strong>HACS</strong> y busca <strong>ProbeHarbor</strong>",
    installStep2Html:
      'Ábrela y elige <strong>Download</strong> (repositorio: <code class="text-xs break-all">{repo}</code>)',
    installStep3Html: "Reinicia Home Assistant",
    installStep4Html:
      "<strong>Settings → Devices &amp; services → Add integration → ProbeHarbor</strong>",
    installStep5Html:
      'Crea un enlace para compartir <strong>en vivo</strong> en <a class="text-link" href="/dashboard/share/links">Dashboard → Share</a> (Free incluye un enlace familiar en vivo; Pro añade historial/métricas y enlaces sin caducidad) y pega el token de <code>/share/YOUR_TOKEN</code>',
    installFootHtml:
      'Guía ampliada para desarrolladores: <a class="text-link" href="{devDocsUrl}" target="_blank" rel="noreferrer">guía de Home Assistant ↗</a> · Las recetas YAML manuales siguen funcionando si prefieres sensores REST en lugar de HACS.',
    showsTitle: "Lo que aparece en HA",
    showsItemsHtml: [
      "<strong>Sensores</strong>: temperatura, humedad, CO₂, presión, PM2.5, COV, nivel, energía y sondas numéricas genéricas",
      "<strong>Sensores binarios</strong>: estados de puerta, inundación/fuga, movimiento y alimentación",
      "<strong>Sondeo</strong>. HACS consulta cada 5 minutos por defecto (configurable entre 60 y 3600 s). Es suficiente para dashboards; para umbrales de helada y contactos de humedad críticos, mejor usa la <strong>ingesta push nativa</strong> (ESP/Arduino → ProbeHarbor) para que las alertas salten con la lectura y no tras la siguiente consulta de HA. Usar ambos a la vez es lo habitual: push para los SMS de heladas y fugas, HACS para las entidades locales.",
      "<strong>Servicios</strong> (webhook entrante opcional + secreto desde Dashboard → Share): <code>thermaltrace.snooze</code>, <code>vacation</code>, <code>clear_snooze</code>, <code>clear_vacation</code>, <code>status</code>",
      "<strong>Servicio push</strong> (clave de ingesta opcional): <code>thermaltrace.push</code> con un diccionario JSON <code>payload</code>",
    ],
    formatsTitle: "Formatos JSON nativos (push y pull)",
    formatsLede:
      "Además de la vía HACS con enlace para compartir, ProbeHarbor detecta automáticamente el JSON que tu instalación de HA quizá ya emite, sin envoltorios personalizados.",
    formatsItemsHtml: [
      '<strong>Sensor REST de Home Assistant</strong>. Envía o consulta <code>{ "state": "65.3", "attributes": { "unit_of_measurement": "°F" } }</code>; asigna la clave de sonda <code>state</code> en Devices',
      "<strong>SenML (RFC 8428)</strong>. Array JSON con unidades <code>Cel</code> / <code>%RH</code>; habitual en pasarelas IoT",
      "<strong>thermaltrace.push</strong>: <code>sensors[]</code> nativos desde automatizaciones (consulta la temperatura interior más abajo)",
      "<strong>Puente MQTT</strong>: desempaqueta payloads MQTT de la red local con <code>POST /api/ingest/mqtt</code>",
    ],
    liveSamples: "Ejemplos en vivo:",
    sampleHaRest: "HA REST",
    sampleSenml: "SenML",
    ingestFormatsGuide: "Guía de formatos de ingesta",
    indoorTitle: "Temperatura interior a través de Home Assistant",
    indoorLede:
      "Para comparar la casa con las sondas en Overview y History: envía la temperatura interior del termostato desde Home Assistant y elígela como referencia interior. Es la vía para Nest, ecobee y cualquier otra marca de termostato; probeharbor.dev no ofrece conexión directa con termostatos.",
    nestTitle: "Nest mediante Home Assistant",
    nestCopyHtml:
      "Añade Nest a Home Assistant con su integración Nest (te registras tú en Google Device Access: una tarifa única de 5 US$) y luego envía la temperatura del termostato como se indica abajo. Después se muestra como la temperatura de la casa en los gráficos de Overview y History; las alertas de congelación siguen saliendo de las sondas del garaje, no del termostato.",
    nestCompareHtml:
      'Comparativa para usuarios: <a class="text-link" href="/compare/nest">ProbeHarbor vs Nest</a>',
    nestOperatorHtml:
      'Instalaciones autoalojadas con sus propias claves de desarrollador de Nest o ecobee: <a class="text-link" href="/about/thermostat-oauth">configuración OAuth para operadores</a>',
    planBTitle: "Envía el aire interior desde Home Assistant",
    planBCopyHtml:
      "Cualquier termostato en Home Assistant (Nest, ecobee, <code>climate.*</code> genérico) puede alimentar ProbeHarbor: envía el aire interior con <code>thermaltrace.push</code> y luego elige esa sonda como tu <strong>Indoor reference</strong> en Dashboard → Devices. La integración ecobee de Home Assistant inicia sesión con tu cuenta de ecobee.com; ecobee no acepta nuevos registros de desarrolladores, así que no hay conexión directa con ecobee en ningún plan.",
    planBStepsHtml: [
      "Expón tu termostato en HA (p. ej. <code>climate.living_room</code>).",
      "Cada 15 minutos, llama a <code>thermaltrace.push</code> con un sensor <code>temperature</code> (clave <code>house_indoor</code>).",
      'En ProbeHarbor: <a class="text-link" href="/dashboard/devices?view=setup&amp;tab=thermostat#indoor-reference">Devices → Indoor reference</a>: elige ese sensor.',
    ],
    planBPrereqTitle: "Antes de añadir la automatización:",
    planBPrereqHtml: [
      'Configura la clave de ingesta: crea un <strong>dispositivo push</strong> en <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a>, copia su clave de ingesta y pégala en las opciones de la integración ProbeHarbor en Home Assistant, en el campo “Push device ingest key”. Sin ella, el envío falla con “Ingest key is not configured”.',
      "Usa la misma unidad que Home Assistant: el ejemplo envía <code>unit: F</code>. Si tu Home Assistant muestra las temperaturas en °C, usa <code>unit: C</code>; ProbeHarbor la convierte.",
    ],
    planBFootHtml:
      'Esta es la vía para Nest y ecobee: consulta <a class="text-link" href="/compare/nest">ProbeHarbor vs Nest</a> y <a class="text-link" href="/compare/ecobee">ProbeHarbor vs Ecobee</a>. Notas ampliadas sobre el payload (GitHub Pages): <a class="text-link" href="https://probeharbor.dev/developers/integrations/home-assistant#indoor-temperature-ecobee--any-thermostat" target="_blank" rel="noreferrer">documentación para desarrolladores ↗</a>',
    mqttTitle: "Uso conjunto con MQTT (lo habitual)",
    mqttLede:
      "ProbeHarbor no es un broker MQTT. La mayoría de los aficionados al homelab mantienen Mosquitto / ESPHome / HA MQTT en la red local y replican ciertos topics por HTTPS cuando quieren alertas de heladas y fugas en la nube e historial.",
    mqttItemsHtml: [
      '<a class="text-link" href="/about/mqtt-bridge">Receta de puente MQTT → HTTPS</a> <code>POST /api/ingest/mqtt</code> con tu clave de dispositivo',
      '<a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>Flujo de Node-RED</a> para suscriptores de Mosquitto',
      '<a class="text-link" href="/compare/diy-mqtt">ProbeHarbor vs MQTT autoalojado</a>, cuándo las alertas alojadas superan a mantener tu propia infraestructura',
    ],
    alertsTitle: "Alertas en Home Assistant",
    alertsLede:
      "Los webhooks salientes de Pro se disparan cuando ProbeHarbor envía una alerta de helada, de fuga o de una regla personalizada. Apunta la URL a tu endpoint de webhook de HA o importa el blueprint.",
    downloadBlueprint: "Descargar el YAML del blueprint de webhook",
    entityYamlHtml:
      '<a class="text-link" href="{href}" download>YAML de nombres de entidades</a> para dispositivos push',
    productGuideHtml:
      'Guía del producto: <a class="text-link" href="/about/ingest-and-webhooks">Ingesta y webhooks</a>',
    configureTokensHtml:
      'Configura los tokens salientes y entrantes en <a class="text-link" href="/dashboard/share">Dashboard → Share</a>',
    verifyHtml:
      '<strong>Verifica <code>X-Signature</code></strong> cuando definas un secreto de firma de webhook en ProbeHarbor. HA (o cualquier receptor) debe rechazar los POST que no superen la comprobación HMAC. El blueprint documenta la cabecera; más detalles en la <a class="text-link" href="/about/ingest-and-webhooks">guía de ingesta y webhooks</a> y en las preguntas frecuentes de abajo.',
    exampleTitle: "Automatización de ejemplo",
    exampleLede:
      "Pospón las alertas de heladas y fugas de ProbeHarbor mientras una puerta está abierta por mantenimiento:",
    faqLede: "Preguntas frecuentes sobre HACS, enlaces para compartir y el uso conjunto con MQTT.",
  },

  matter: {
    title: "Puente Matter / Apple Home",
    breadcrumb: "Matter",
    kicker: "Puente Matter",
    heading: "ProbeHarbor en Apple Home",
    lede: "Instala el plugin de Matterbridge en una Pi, un NAS o un PC siempre encendido, pega el token de un enlace familiar en vivo (Free incluye uno) y obtén accesorios de temperatura, humedad, fugas, puerta, alimentación y movimiento en Apple Home, Google Home o Alexa. Sin certificación CSA. Las sondas siguen en ESP/Arduino; este puente solo consulta tu enlace para compartir.",
    vsHomeAssistant: "vs Home Assistant",
    whyTitle: "¿Por qué Matter en lugar de una app para iOS?",
    whyCopyHtml:
      'Los miembros del hogar que ya viven en la app Casa ven de un vistazo las heladas y las inundaciones del garaje sin iniciar sesión en ProbeHarbor. Usa el mismo contrato de enlace para compartir que la <a class="text-link" href="/integrations/home-assistant">integración HACS</a>, pensado para quienes nunca instalarán Home Assistant. Los SMS críticos de heladas siguen saliendo de la ingesta push de ProbeHarbor; este sondeo es para automatizaciones de Casa y para consultas rápidas.',
    installTitle: "Instalación",
    installStep1Html:
      'Instala <a class="text-link" href="https://matterbridge.io/" target="_blank" rel="noreferrer">Matterbridge</a> en un equipo de la red local (Raspberry Pi, NAS o PC siempre encendido). El emparejamiento Matter necesita mDNS local: no funciona en Cloudflare Workers.',
    installStep2Html:
      'Clona <code class="text-xs break-all">{repo}</code>, ejecuta <code>npm install &amp;&amp; npm link matterbridge &amp;&amp; npm run build</code> y después <code>matterbridge --add .</code>',
    installStep3Html:
      'Crea un enlace para compartir <strong>familiar en vivo</strong> en <a class="text-link" href="/dashboard/share/links">Dashboard → Share</a> y pega el token de <code>/share/YOUR_TOKEN</code> en la configuración del plugin.',
    installStep4:
      "Reinicia Matterbridge y empareja el código QR en Apple Home / Google Home / Alexa.",
    installLinkNoteHtml:
      "<code>npm link matterbridge</code> usa para la compilación el Matterbridge ya instalado en el equipo. El plugin no declara Matterbridge como dependencia a propósito, porque Matterbridge rechaza los plugins que lo hacen. Se necesita Node.js 20, 22, 24 o 26 y Matterbridge 3.10 o posterior. También puedes generar un <code>.tgz</code> con <code>npm run pack:plugin</code> y subirlo en <strong>Plugins → Install</strong> en la interfaz de Matterbridge.",
    configTitle: "Ajustes del plugin",
    configFieldHeader: "Ajuste",
    configValueHeader: "Qué introducir",
    configRows: [
      [
        "Share link token",
        "La parte <code>YOUR_TOKEN</code> de <code>https://probeharbor.dev/share/YOUR_TOKEN</code>. Usa un enlace <strong>family live</strong>.",
      ],
      [
        "ProbeHarbor host",
        "<code>https://probeharbor.dev</code> (el valor por defecto) o tu propio origen si lo alojas tú.",
      ],
      [
        "Poll interval (seconds)",
        "120 por defecto; cualquier valor de 60 a 3600. Las lecturas compartidas admiten unas 60 peticiones por minuto, así que 60–300 es seguro.",
      ],
      [
        "Snooze switch (Pro)",
        "Opcional. Pega el token del webhook entrante y el secreto de firma de Dashboard → Share y fija <strong>Snooze hours</strong> (1–168, 24 por defecto). Al activar el interruptor en la app Casa se posponen las alertas de ProbeHarbor y el interruptor vuelve a apagarse.",
      ],
    ],
    flowTitle: "Cómo llegan los datos a la app Casa",
    flowCaption:
      "Las sondas envían a ProbeHarbor; el puente de tu red lee el enlace compartido y vuelve a publicar cada sensor por Matter.",
    limitsTitle: "Limitaciones",
    limitsItemsHtml: [
      "<strong>No tiene certificación CSA.</strong> Es un puente DIY para hogares con ProbeHarbor, no un producto Matter certificado.",
      "<strong>Las lecturas llevan el retraso del intervalo de consulta</strong> (2 minutos por defecto). Usa las automatizaciones de la app Casa por comodidad, no como única alarma de heladas: las alertas de ProbeHarbor por correo, push y SMS se disparan cuando llegan las lecturas.",
      "<strong>Necesita un equipo siempre encendido en tu red</strong> (Raspberry Pi, NAS o PC) con Matterbridge. El emparejamiento Matter depende de mDNS local, así que no puede funcionar en la nube.",
      "<strong>Solo se asignan seis tipos de sensor.</strong> Energía, nivel, CO₂, PM2.5, VOC y la estimación del tiempo hasta la congelación no tienen un tipo de dispositivo Matter adecuado y no aparecen.",
      "Los sensores de corriente aparecen como sensores de contacto (con corriente = cerrado), porque Matter no tiene un tipo de sensor de estado de alimentación que muestren las apps Casa.",
    ],
    readmeLead: "README completo y esquema de configuración:",
    mapTitle: "Correspondencia de sensores",
    mapCaption: "Tipos de ProbeHarbor y su tipo de dispositivo Matter",
    mapKindHeader: "Tipo en ProbeHarbor",
    mapAccessoryHeader: "Accesorio Matter",
    mapRows: [
      "Sensor de temperatura (°F → °C)",
      "Sensor de humedad",
      "Detector de fugas de agua",
      "Sensor de contacto",
      "Sensor de contacto (con alimentación = cerrado)",
      "Sensor de ocupación",
    ],
    mapFootHtml:
      "Omitidos en la v1: energía, nivel, clústeres de calidad del aire y tiempo hasta la congelación (no hay un tipo Matter nativo que lo represente fielmente). El interruptor opcional <strong>Snooze</strong> de Pro envía un POST al mismo webhook entrante que Home Assistant.",
    dualTitle: "Uso conjunto con Home Assistant",
    dualCopyHtml:
      'Los aficionados al homelab pueden mantener <a class="text-link" href="/integrations/home-assistant">HACS</a> para las entidades locales y añadir este puente Matter para Apple Home con el mismo enlace para compartir. Consulta cada 60–300 segundos; las lecturas compartidas admiten unas 60 solicitudes por minuto.',
    faqTitle: "Preguntas frecuentes sobre Matter",
    faqLede:
      "Certificación, equipo de instalación y cómo se relaciona con las sondas y Home Assistant.",
  },

  automation: {
    title: "IFTTT, n8n y Sheets",
    breadcrumb: "Automatización",
    kicker: "Sin código y autoalojado",
    heading: "IFTTT, n8n, Sheets y Notion",
    alertsWebhooks: "Alerts → webhooks",
    startFreeTrial: "Empieza gratis / prueba de Pro",
    downloadN8n: "Descargar n8n → Sheets",
    zapierMake: "Zapier y Make",
    iftttStepsHtml: [
      "Crea un applet con el disparador <strong>Webhooks → Receive a web request</strong> (nombre de evento, p. ej. <code>probeharbor_alert</code>).",
      "Copia la URL de IFTTT Maker en ProbeHarbor, en <strong>Pro → Alerts → Outbound webhook</strong>. Si quieres, define un secreto de firma y verifica <code>X-Signature</code> en un paso de filtro si tu plan permite código.",
      "Acción: notificar, activar un enchufe inteligente o añadir una fila a una hoja de Google con el servicio Sheets de IFTTT.",
    ],
    n8nStep1Html:
      'Importa <a class="text-link" href="{href}" download>probeharbor-alert-to-sheets.json</a> (Webhook → Set → añadir a Google Sheets).',
    n8nStep2:
      "Activa el workflow; copia la URL de webhook de producción en el webhook saliente de ProbeHarbor.",
    n8nStep3Html:
      "Reemplaza <code>YOUR_GOOGLE_SHEET_ID</code>; encabezados de la hoja: <code>sent_at</code>, <code>kind</code>, <code>title</code>, <code>body</code>.",
    n8nFootHtml:
      "El mismo payload que Zapier: <code>title</code>, <code>body</code>, <code>kind</code>, <code>sent_at</code>. <code>kind</code> puede ser <code>threshold</code>, <code>flood</code>, <code>runway</code>, <code>forecast</code>, entre otros.",
    sheetsTitle: "Google Sheets y Notion",
    sheetsLede:
      "Un registro documental para propietarios o reclamaciones sin construir un conector para un PMS:",
    sheetsItemHtml:
      "<strong>Sheets</strong>: usa el flujo de n8n de arriba, IFTTT Sheets o “Create Spreadsheet Row” de Zapier.",
    notionItemHtml:
      "<strong>Notion</strong>: el nodo de Notion de n8n o “Create a database item” de Make desde el mismo Catch Hook; asigna <code>title</code> → Name, <code>kind</code> → Select, <code>body</code> → Text, <code>sent_at</code> → Date.",
    inboundTitle: "Posponer por webhook entrante (Pro)",
    inboundLede: "Desde IFTTT/n8n cuando activas la alarma o sales de casa:",
    inboundFootHtml:
      'Crea el token en Dashboard → Share. Detalles: <a class="text-link" href="/about/ingest-and-webhooks">ingesta y webhooks</a> · <a class="text-link" href="/about/zapier-make-recipes">recetas de Zapier y Make</a>.',
    faqTitle: "Preguntas frecuentes sobre automatización",
    faqLede: "IFTTT vs n8n vs Zapier, y cómo registrar alertas en Sheets.",
  },

  influx: {
    title: "InfluxDB, Telegraf y VictoriaMetrics",
    breadcrumb: "InfluxDB",
    kicker: "Series temporales",
    heading: "Recoge las métricas de ProbeHarbor en Influx",
    downloadTelegraf: "Descargar la configuración de Telegraf",
    createApiKey: "Crear clave de API",
    startFreePro: "Empieza gratis / Pro",
    httpApi: "API HTTP",
    howTitle: "Cómo funciona",
    howCopyHtml:
      'Las claves de API de Pro exponen texto de Prometheus en <code>GET /api/v1/metrics</code>. El <code>inputs.prometheus</code> de Telegraf consulta ese endpoint y escribe en InfluxDB 2.x, VictoriaMetrics o cualquier salida de Telegraf. Sin una API nueva de ProbeHarbor: el mismo contrato que <a class="text-link" href="https://probeharbor.dev/developers/integrations/grafana" target="_blank" rel="noreferrer">Grafana</a>.',
    quickTitle: "Inicio rápido",
    quickStep1Html:
      'Crea una clave de API de Pro en <a class="text-link" href="/dashboard/share">Dashboard → Share</a>.',
    quickStep2Html:
      'Descarga <a class="text-link" href="{href}" download>telegraf/probeharbor.conf</a> y define <code>PROBEHARBOR_API_KEY</code>, <code>INFLUX_TOKEN</code>, <code>INFLUX_ORG</code>, <code>INFLUX_BUCKET</code>.',
    quickStep3Html:
      "<code>telegraf --config probeharbor.conf</code>: comprueba que los puntos de <code>probeharbor_sensor_value</code> llegan al bucket.",
    shapeTitle: "Forma de la métrica",
    shapeCopyHtml:
      "Un único gauge <code>probeharbor_sensor_value</code> con las etiquetas <code>device</code>, <code>key</code>, <code>kind</code> (<code>temperature</code>, <code>humidity</code>, <code>flood</code>, …). Solo lecturas numéricas: los valores booleanos se quedan en el JSON compartido / HACS / Matter.",
    shapeFoot:
      "Autoalojado: reemplaza el host en la URL de Telegraf. Quienes usan VictoriaMetrics pueden cambiar la salida por Prometheus remote write (hay un ejemplo comentado en la configuración).",
    grafanaTitle: "Grafana sigue funcionando",
    grafanaCopyHtml:
      '¿Prefieres dashboards a una TSDB de largo plazo? Importa <a class="text-link" href="/grafana/probeharbor-dashboard.json" download>probeharbor-dashboard.json</a> en Grafana, con una fuente de datos Prometheus cuya URL sea el servidor Prometheus que consulta la URL de métricas, no la URL de métricas en sí. Paso a paso: <a class="text-link" href="/integrations/grafana">guía de Grafana</a> (en inglés).',
    faqTitle: "Preguntas frecuentes sobre Influx",
    faqLede: "Recolección con Telegraf, claves Pro y VictoriaMetrics.",
  },

  nodeRed: {
    title: "Puente MQTT con Node-RED",
    kicker: "Node-RED",
    heading: "Replica Mosquitto en ProbeHarbor",
    downloadFlow: "Descargar el flujo JSON",
    createPushDevice: "Crear un dispositivo push",
    startFreeDevices: "Empieza gratis → Devices",
    mqttBridgeRecipe: "Receta de puente MQTT",
    installTitle: "Instalación",
    step1Html:
      'Crea un <strong>dispositivo push</strong> en <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> y copia la clave de ingesta.',
    step2Html:
      'En Node-RED: <strong>Menu → Import</strong> → sube <a class="text-link" href="{href}" download>mqtt-to-probeharbor.json</a> (o pega la URL).',
    step3Html:
      "Define la variable de entorno <code>PROBEHARBOR_INGEST_KEY</code> (o edita el nodo function). Apunta los nodos MQTT a tu broker.",
    step4:
      "Despliega y confirma un HTTP 200 en el nodo debug. Las lecturas aparecen en Devices / Overview.",
    installFoot:
      "El flujo limita el envío a aproximadamente 1 POST por minuto e incluye una pestaña opcional para la puerta del garaje. ProbeHarbor no es un broker MQTT: mantén Mosquitto en la red local.",
    postsTitle: "Qué envía por POST",
    postsLedeHtml:
      "Envoltorio para <code>POST /api/ingest/mqtt</code> con la cabecera <code>X-Ingest-Key</code>:",
    flowTitle: "Qué hace el flujo",
    flowItemsHtml: [
      "<strong>Pestaña de temperatura:</strong> un nodo MQTT-in en <code>home/garage/temp</code> → un nodo delay que deja pasar como máximo un mensaje cada 60 segundos y <em>descarta</em> el resto (así las lecturas nunca se acumulan ni llegan con retraso) → un nodo function que envuelve el payload en el sobre del puente → un HTTP POST a <code>/api/ingest/mqtt</code> → un nodo debug que muestra la respuesta.",
      'El nodo function acepta un objeto JSON (por ejemplo <code>{"temp1": 42.5}</code>) o un número suelto, que envía como <code>temp1</code>. Cualquier otra cosa se descarta con un aviso en la barra de debug.',
      '<strong>Pestaña de puerta:</strong> un nodo MQTT-in en <code>home/garage/door</code> → una función que convierte <code>open</code>/<code>closed</code>, <code>on</code>/<code>off</code>, <code>true</code>/<code>false</code>, <code>1</code>/<code>0</code> o <code>{"state": …}</code> en un booleano → el mismo POST. No tiene límite de frecuencia, porque las puertas cambian de estado pocas veces.',
      "Los dos nodos MQTT-in vienen sin broker: abre cada uno y elige tu Mosquitto (o el MQTT de Home Assistant) antes de desplegar.",
    ],
    adaptTitle: "Usar tus propios topics",
    adaptLedeHtml:
      "Cambia el topic del nodo MQTT-in por el que publica tu sensor. Las lecturas sin tipo, como <code>temp1</code>, se leen en <strong>°F</strong>, así que un sensor que publica en Celsius debe convertirse antes; si no, un garaje a 3 °C se registraría como 3 °F y dispararía una alerta de heladas. Añade un nodo function entre el nodo MQTT-in y el nodo delay:",
    adaptFootHtml:
      "El <code>topic</code> del sobre es informativo: todos los mensajes enviados con una misma clave de ingesta llegan al mismo dispositivo de ProbeHarbor, como sensores separados con el nombre de sus claves. Usa un dispositivo push (y una clave) por cada ubicación física para que las alertas nombren el espacio correcto.",
    troubleTitle: "Cómo leer el nodo debug",
    troubleItemsHtml: [
      "<strong>200</strong>: guardada. La lectura aparece en Devices en menos de un minuto.",
      "<strong>400</strong>: el cuerpo no era JSON válido o el sobre no tenía ni <code>message</code> ni <code>payload</code>.",
      "<strong>401</strong>: la clave de ingesta es incorrecta. Revisa <code>PROBEHARBOR_INGEST_KEY</code> o crea una clave nueva en Dashboard → Devices.",
      "<strong>429</strong>: demasiadas peticiones para esa clave (el límite es 60 por minuto). Mantén el nodo delay.",
      "Nada en la barra de debug: el nodo MQTT-in no tiene broker o está suscrito a un topic en el que nadie publica. Su indicador de estado debería decir “connected”.",
    ],
    limitsTitle: "Limitaciones",
    limitsItemsHtml: [
      "<strong>ProbeHarbor no es un broker MQTT</strong> y no puede suscribirse a tus topics. Node-RED tiene que funcionar en un equipo de tu red que permanezca encendido.",
      "<strong>Si Node-RED, el broker o tu internet se detienen, dejan de llegar lecturas.</strong> La alerta de caída de ProbeHarbor avisa del silencio cuando supera el margen que fijes (30 minutos o más), pero no puede saber la temperatura durante ese intervalo.",
      "<strong>Más o menos una lectura por minuto por flujo</strong>, por diseño del nodo delay. Suficiente para alertas de heladas; no para señales que cambian rápido.",
      "Cada dispositivo push cuenta para el límite de dispositivos de tu plan.",
    ],
    relatedTitle: "Relacionado",
    relatedItemsHtml: [
      '<a class="text-link" href="/integrations/home-assistant">Home Assistant (HACS)</a>: entidades por enlace para compartir sin Node-RED',
      '<a class="text-link" href="/integrations/matter">Matter / Apple Home</a>: sensores en la app Casa para el mismo hogar',
      '<a class="text-link" href="/about/garage-door-cold-playbook">Guía de puerta + frío</a>: combínala con la pestaña de la puerta',
    ],
    faqTitle: "Preguntas frecuentes sobre Node-RED",
    faqLede: "Importación, claves y cómo se relaciona con Home Assistant.",
  },

  smartThings: {
    title: "SmartThings a través de Matter",
    kicker: "SmartThings",
    heading: "Sensores del garaje en SmartThings",
    matterGuide: "Guía del puente Matter",
    shareLink: "Enlace para compartir",
    startFree: "Empieza gratis",
    vsGovee: "vs Govee / sensores ST",
    noC2cTitle: "Sin app Cloud-to-Cloud (a propósito)",
    noC2cCopyHtml:
      "Un conector Cloud-to-Cloud de Samsung SmartThings implica revisión en la tienda, OAuth y un segundo salto por la nube. ProbeHarbor ya tiene un plugin de <strong>Matterbridge</strong> que expone en tu red local la temperatura, humedad, fugas, puerta, alimentación y movimiento del enlace para compartir. SmartThings (igual que Apple Home y Google Home) puede añadir ese puente Matter: una sola vía de instalación para los tres.",
    setupTitle: "Configuración",
    setupStep1Html:
      'Crea un enlace para compartir familiar en vivo en <a class="text-link" href="/dashboard/share/links">Dashboard → Share</a>.',
    setupStep2Html:
      'Instala Matterbridge + <a class="text-link" href="{href}" target="_blank" rel="noreferrer">probeharbor-matter</a> en una Pi o un NAS.',
    setupStep3:
      "En la app SmartThings: añade un dispositivo Matter / escanea el QR de Matterbridge (el mismo proceso que con otros puentes Matter).",
    setupStep4:
      "Mantén los SMS de heladas en la ingesta push de ProbeHarbor: el sondeo de Matter es para consultas rápidas y automatizaciones locales.",
    aloneTitle: "Cuándo quedarte solo con ProbeHarbor",
    aloneCopyHtml:
      'Los sensores de consumo de ST/Govee ganan en precio para los dormitorios. Para garajes independientes y talleres, la ingesta ESP + los canales de alertas de heladas/fugas del hogar siguen superando el alcance Bluetooth de los fabricantes. Consulta <a class="text-link" href="/compare/govee">ProbeHarbor vs Govee / SmartThings</a>.',
    faqTitle: "Preguntas frecuentes sobre SmartThings",
    faqLede: "La vía Matter frente a una app de nube dedicada para SmartThings.",
  },
};

export default es;
