import type { ShareMessages } from "./en";

const es: ShareMessages = {
  title: "Compartir",
  scopes: {
    live: "en vivo",
    history: "historial",
    metrics: "métricas",
  },
  notices: {
    created: "Enlace creado. Cópialo abajo para enviárselo a tu familia.",
    revoked: "Enlace revocado.",
    regenerated:
      "Nuevo enlace creado, cópialo abajo. El enlace anterior, y cualquier inserción o consulta que lo use, ya no funciona.",
    apiKeyCreated: "Clave de API creada. Cópiala ahora: no se volverá a mostrar.",
    apiKeyRevoked: "Clave de API revocada.",
    statusCreated: "Página de estado creada. Copia el enlace de abajo.",
    statusRevoked: "Página de estado revocada.",
    statusRegenerated:
      "Nuevo enlace de estado creado, cópialo abajo. El enlace y la insignia anteriores ya no funcionan.",
    familyLimit:
      "Ya tienes un enlace familiar en vivo. Revócalo primero o pásate a Pro para tener más.",
    proRequired: "Esa opción requiere Pro. Con Free puedes crear un enlace familiar en vivo.",
    error: "No se pudieron actualizar los enlaces.",
  },
  links: {
    subtitle: "Vista en vivo con un clic. Cualquiera con el enlace puede ver los sensores en vivo.",
    viewOnly: "Solo lectura: no puedes crear ni revocar enlaces para compartir.",
    newTitle: "Nuevo enlace para compartir",
    newSubtitle:
      "Copia y envía este enlace. Cualquiera que lo tenga puede ver los sensores en vivo.",
    copyLink: "Copiar enlace",
    haTitle: "Usa este enlace en Home Assistant o Apple Home",
    haBodyHtml:
      'Instala la <a class="text-link" href="/integrations/home-assistant">integración oficial de HACS</a> o el <a class="text-link" href="/integrations/matter">puente Matter / Apple Home</a> y pega el token de tu URL compartida (<code>/share/YOUR_TOKEN</code>).',
    haGuide: "Guía de instalación de HACS",
    matterGuide: "Guía del puente Matter",
    hacsRepo: "Repositorio de HACS",
    familyDefaultLabel: "Vista familiar en vivo",
    familyTitle: "Crear enlace familiar",
    familyBody: "Sensores en vivo, caduca en 7 días. Revócalo cuando quieras.",
    familyFreeNote:
      "Free incluye un enlace familiar en vivo. Pro añade historial, métricas y enlaces sin caducidad.",
    familySubmit: "Crear enlace familiar en vivo",
    moreOptions: "Más opciones para compartir (Pro)",
    label: "Nombre",
    scope: "Alcance",
    scopeLive: "Sensores en vivo",
    scopeHistory: "Historial (gráfico de 7 días)",
    scopeMetrics: "Métricas (Prometheus / Grafana)",
    expires: "Caduca",
    expiresNever: "Nunca (hogar)",
    expires2: "2 días",
    expires7: "7 días (invitado / inquilino)",
    expires14: "14 días",
    expires30: "30 días",
    create: "Crear",
    yourLinks: "Tus enlaces",
    noLinks: "Todavía no hay enlaces para compartir.",
    badgeNew: "Nuevo",
    badgeExpired: "Caducado",
    scopeLine: "Alcance: {scope}",
    expiredOn: " · Caducó el {date}",
    expiresOn: " · Caduca el {date}",
    noExpiry: " · Sin caducidad",
    embed: "Insertar: {url}",
    scrape: "Scrape: {url}",
    confirmRevoke: "¿Revocar este enlace para compartir?",
    linkHidden:
      "Por seguridad, el enlace completo solo se muestra al crearlo. Regenéralo si lo necesitas de nuevo.",
    regenerate: "Regenerar enlace",
    confirmRegenerate:
      "¿Crear un enlace nuevo? El enlace actual, y cualquier inserción o consulta que lo use, dejará de funcionar.",
    revoke: "Revocar",
    remove: "Quitar",
    statusTitle: "Páginas de estado públicas",
    statusBodyHtml:
      "Panel de estado mínimo y de solo lectura en <code>/status/&lt;token&gt;</code>, sin iniciar sesión. Inserta una insignia SVG en vivo de <code>/badge/status/&lt;token&gt;.svg</code> en fichas de propiedades o portales de inquilinos.",
    copyStatusUrl: "Copiar URL de estado",
    statusDefaultLabel: "Estado del hogar",
    createStatus: "Crear página de estado",
    noStatusPages: "Todavía no hay páginas de estado.",
    statusUrlHidden:
      "Por seguridad, el enlace solo se muestra al crearlo. Regenéralo si lo necesitas de nuevo.",
    regenerateStatus: "Regenerar enlace",
    confirmRegenerateStatus:
      "¿Crear un enlace nuevo? El enlace y la insignia actuales dejarán de funcionar.",
    badgeLabel: "Insignia:",
    preview: "vista previa",
  },
  api: {
    subtitle: "Claves de API, webhooks entrantes y estadísticas de ingesta.",
    firstTitle: "Primeros pasos",
    firstBody:
      "La mayoría de los integradores empieza por la ingesta de dispositivos (no por Prometheus). Crea un dispositivo push y envía JSON por POST con la clave del dispositivo: el ejemplo con curl está en la documentación de la API HTTP.",
    createPushDevice: "Crear dispositivo push",
    apiDocsIngest: "Docs de la API: ingesta con curl",
    copySample: "Copiar JSON de ejemplo del simulador",
    keysTitle: "Claves de API del panel",
    keysBodyHtml:
      "Obtén métricas de Prometheus con <code>Authorization: Bearer &lt;key&gt;</code> en <code>/api/v1/metrics</code>.",
    copyKey: "Copiar clave",
    name: "Nombre",
    keyDefaultName: "Clave de métricas",
    scopeLabel: "Acceso",
    scopeRead:
      "Solo lectura: métricas y lista de dispositivos (recomendado para Prometheus/Grafana)",
    scopeWrite:
      "Lectura y escritura: también crear dispositivos, renombrar u ocultar sensores, reemplazar la configuración pull",
    scopeReadBadge: "Solo lectura",
    scopeWriteBadge: "Lectura y escritura",
    createKey: "Crear clave de API",
    noKeys: "No hay claves de API activas.",
    revoke: "Revocar",
    downloadGrafana: "Descargar JSON del panel de Grafana",
    inboundTitle: "Webhooks entrantes",
    inboundBodyHtml:
      'Permite que Home Assistant o Zapier envíen POST a ProbeHarbor. Acciones: <code>snooze</code>, <code>vacation</code>, <code>clear_snooze</code>, <code>clear_vacation</code>, <code>status</code>. Ejemplo: <code>{"action":"snooze","hours":24}</code> a <code>POST /api/inbound/&lt;token&gt;</code>. Posponer y vacaciones retienen las alertas rutinarias de este hogar para todos sus miembros (las de helada, fugas, corte de luz y sensor desconectado se siguen enviando), no las de sus otros hogares.',
    inboundViewOnly: "Solo lectura: no puedes crear ni revocar webhooks entrantes.",
    newWebhookUrl: "URL del nuevo webhook (cópiala ahora):",
    signingSecret: "Secreto de firma (para X-ProbeHarbor-Signature-V2, cópialo ahora):",
    copyUrl: "Copiar URL",
    inboundDefaultName: "Automatización de HA",
    createInbound: "Crear webhook entrante",
    noInbound: "Todavía no hay webhooks entrantes.",
    statsTitle: "Estadísticas de ingesta (7 días)",
    statsBody: "Envíos POST correctos y con error por día y por dispositivo push.",
    statsEmpty:
      "Todavía no hay actividad de ingesta. Envía un POST desde un dispositivo push para verla aquí.",
    colDevice: "Dispositivo",
    colDay: "Día",
    colOk: "OK",
    colErrors: "Errores",
  },
  integrations: {
    subtitle: "Grafana, Home Assistant, Zapier y entrega de webhooks.",
    activityTitle: "Actividad reciente",
    activityEmpty:
      "Aquí aparecerán las acciones del hogar (enlaces compartidos, cambios en alertas, transferencias de dispositivos, claves de ingesta mostradas).",
    exportTitle: "Exporta tus datos",
    exportBody:
      "Descarga en JSON tus preferencias, ajustes de alertas, una muestra del historial y tus dispositivos.",
    exportButton: "Descargar export.json",
  },
  grafana: {
    title: "Asistente de configuración de Grafana",
    introHtml:
      "Prometheus obtiene <code>probeharbor_sensor_value</code> de ProbeHarbor con una clave de API Pro y Grafana lo lee de Prometheus. Después importa el JSON del panel incluido.",
    step1: "Crea una clave de API arriba (prefijo {prefix}).",
    prefixPending: "se muestra al crearla",
    step2Lead:
      "Añade la configuración de scrape de abajo a Prometheus (o a un recolector compatible como VictoriaMetrics). Consulta",
    step2TailHtml: "con tu clave como token Bearer.",
    step3DataSourceHtml:
      "En Grafana → Connections → Data sources → Add Prometheus, pon como URL la de tu servidor Prometheus (por ejemplo <code>http://localhost:9090</code>), no la URL de métricas de ProbeHarbor.",
    step3Lead: "Descarga",
    step3Tail: "e impórtalo en Dashboards → New → Import.",
    step4: "Opcional: duplica paneles por etiqueta de sonda o por nombre de dispositivo del hogar.",
    guideHtml:
      'Paso a paso: <a class="text-link" href="/integrations/grafana">guía de Grafana</a> (en inglés).',
    snippetLabel: "Fragmento de configuración de scrape",
    jsonUrlLabel: "URL del JSON del panel para automatizaciones:",
  },
  webhookLog: {
    title: "Registro de entregas de webhooks",
    subtitle:
      "Intentos POST recientes de los webhooks salientes de alertas y lecturas (solo el host; las URL no se guardan).",
    empty: "Todavía no hay entregas de webhooks registradas.",
    colWhen: "Cuándo",
    colType: "Tipo",
    colHost: "Host",
    colStatus: "Estado",
    colDuration: "Duración",
    typeReading: "Lectura",
    typeAlert: "Alerta",
    ok: "OK",
    failed: "Error",
  },
  ha: {
    title: "Configuración de Home Assistant",
    introHtml:
      'Instala la <a class="text-link" href="{integrationHref}">integración oficial de HACS</a> para tener sensores automáticos, o importa los blueprints YAML y las recetas de webhooks de abajo.',
    recommended: "Recomendado:",
    hacsCustom: "Integración personalizada de HACS",
    hacsCustomTail:
      "pega un token de enlace compartido; webhook entrante y clave de ingesta opcionales para los servicios",
    guide: "Guía de la integración con Home Assistant",
    devDocs: "Documentación para desarrolladores",
    downloadEntities: "Descargar YAML de nombres de entidades",
    downloadBlueprint: "Descargar YAML de automatización por webhook",
    blueprintLead: "Importación tipo blueprint: copia",
    blueprintTail: "en HA → Ajustes → Automatizaciones → Crear → Importar desde YAML.",
    inboundHtml:
      'Crea un webhook entrante en Compartir y luego envía <code>{"action":"status"}</code> por POST desde un rest_command.',
    scrapeHtml:
      "Obtén métricas de Prometheus en <code>/api/v1/metrics</code> con una clave de API Pro.",
    prefillRest: "Plantilla: rest_command",
    prefillPrometheus: "Plantilla: scrape de Prometheus",
    seeAlsoHtml:
      'Consulta también la <a class="text-link" href="/docs/api">documentación de la API</a> y el asistente de Grafana de esta página.',
  },
  haDiag: {
    title: "Diagnóstico de Home Assistant",
    emptyHtml:
      'Ningún dispositivo ha recibido lecturas de Home Assistant todavía. Después de instalar la <a class="text-link" href="{hacsHref}" target="_blank" rel="noreferrer">integración de HACS</a>, añade la clave de ingesta de un dispositivo en las opciones de la integración y llama al servicio <code>thermaltrace.push</code> desde una automatización; el dispositivo aparecerá aquí tras su primer envío. (La lectura de datos en Home Assistant mediante un enlace compartido no se registra aquí).',
    subtitle:
      "Dispositivos alimentados por Home Assistant, del más reciente al más antiguo. «Inactivo» significa sin envíos en más de 2 horas.",
    caption: "Dispositivos que reciben lecturas de Home Assistant",
    colDevice: "Dispositivo",
    colSensors: "Sensores",
    colLastPush: "Último envío",
    colHa: "Home Assistant",
    stale: "Inactivo",
    versionUnknown: "versión desconocida",
    staleHintHtml:
      "Un dispositivo inactivo suele indicar que la automatización que llama a <code>thermaltrace.push</code> dejó de ejecutarse o que Home Assistant está sin conexión. La alerta de caída cubre el segundo caso.",
    age: {
      never: "nunca",
      justNow: "ahora mismo",
      minutes: "hace {count} min",
      hours: "hace {count} h",
      days: "hace {count} d",
    },
  },
  lan: {
    title: "ESPHome & Shelly",
    subtitle: "Envía lecturas desde sensores LAN comerciales sin escribir firmware propio.",
    pushDeviceHtml:
      'Crea un <strong>dispositivo push</strong> en <a class="text-link" href="/dashboard/devices">Dispositivos</a> y copia la URL de ingesta.',
    recipesHtml:
      '<a class="text-link" href="/about/esphome-shelly-recipes">Recetas para ESPHome y Shelly</a>: ejemplos de HTTP POST para temperatura, humedad y contactos de puerta.',
    doorHtml:
      'Combina un sensor de puerta con una regla de congelación: <a class="text-link" href="/about/garage-door-cold-playbook">guía de puerta + frío</a>.',
    snippetHtml:
      '<a class="text-link" href="/esphome/probeharbor.yaml" download>Descargar fragmento de ESPHome</a> y copiarlo en el YAML de tu dispositivo tras definir <code>probeharbor_ingest_url</code> en los secrets.',
    haHtml:
      '¿Ya usas Home Assistant? Usa la <a class="text-link" href="/integrations/home-assistant">integración de HACS</a> o el <a class="text-link" href="/about/adding-devices">puente MQTT</a>.',
  },
  nodeRed: {
    title: "Puente MQTT con Node-RED",
    subtitle:
      "Importa un flujo para reenviar las lecturas de Mosquitto (y, opcionalmente, el estado de la puerta) a ProbeHarbor por HTTPS.",
    step1Html:
      'Crea un dispositivo push en <a class="text-link" href="/dashboard/devices">Dispositivos</a> y copia la clave de ingesta.',
    step2: "En Node-RED: Menú → Import → pega la URL o sube el JSON.",
    step3Html:
      'Define la variable de entorno <code class="text-xs">PROBEHARBOR_INGEST_KEY</code> (o edita el nodo de función).',
    step4:
      "Apunta los nodos MQTT a tu broker; haz deploy y comprueba que el nodo debug muestra HTTP 200.",
    downloadFlow: "Descargar JSON del flujo",
    devDocs: "Documentación para desarrolladores",
    fullGuide: "Guía completa de Node-RED",
    footerHtml:
      'Incluye limitación de frecuencia (1 POST/min) y una pestaña opcional para sensor de puerta. Combínalo con <a class="text-link" href="/about/garage-door-cold-playbook">alertas de puerta + frío</a>.',
  },
  zapier: {
    title: "Zapier / Make",
    subtitle:
      "Automatiza las alertas de congelación y fugas hacia fuera, o llama a ProbeHarbor desde Zapier/Make con webhooks entrantes.",
    outboundHtml:
      'Salientes: configura un canal de webhook en <a class="text-link" href="/dashboard/alerts">Alertas</a> para que los eventos de congelación, fuga y umbral se envíen por POST a tu Zap o escenario de Make.',
    recipesHtml:
      'Recetas y consejos sobre el payload: <a class="text-link" href="/about/zapier-make-recipes">recetas para Zapier / Make</a>.',
    inboundHtml:
      'Entrantes: crea un webhook en esta página de Compartir y envía por POST <code>{"action":"snooze","hours":24}</code> (o <code>status</code>, <code>vacation</code>).',
    urlLabel: "URL del webhook entrante",
    copyUrl: "Copiar URL",
    tokenHint:
      "Los prefijos de token aparecen en Webhooks entrantes; crea uno nuevo para ver la URL completa una sola vez.",
    createHtml:
      '<a class="text-link" href="#inbound-webhooks">Crea un webhook entrante</a> en esta página para obtener una URL lista para copiar en Zapier/Make.',
  },
};

export default es;
