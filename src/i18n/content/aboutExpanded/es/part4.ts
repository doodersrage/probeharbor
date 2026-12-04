import type { AboutExpandedOverlay } from "../index";

export default {
  "lcd-i2c-alternative": [
    {
      html: 'El modo paralelo usa seis líneas GPIO más el control de la retroiluminación: muy justo en un Uno con un W5100 encima. Los adaptadores I²C (normalmente PCF8574) solo necesitan SDA/SCL y liberan pines para sondas adicionales o para el <a class="text-link" href="/about/backlight-pwm-options">PWM de la retroiluminación</a>. A cambio, sumas otra librería, puentes de dirección y un bus compartido con cualquier sensor I²C futuro.',
    },
    {
      alt: "Comparación del número de pines entre una LCD en paralelo y un adaptador I²C en un Arduino Uno",
      caption:
        "Los adaptadores I²C reducen el uso de GPIO a dos líneas de datos más la alimentación: útil cuando los pines SPI están reservados.",
    },
    { text: "Cuentas del presupuesto de pines" },
    {
      html: 'Revisa los <a class="text-link" href="/about/spi-pins-ethernet-reserved">pines SPI reservados</a> y el <a class="text-link" href="/about/liquid-crystal-gpio-map">mapa en paralelo</a>: dos líneas de DHT22 más seis de la LCD dejan poco margen. El I²C recupera de cuatro a seis pines, según el cableado.',
    },
    { text: "Notas de migración" },
    {
      items: [
        "Instala la librería **LiquidCrystal I²C** y configura la dirección del adaptador (a menudo 0x27).",
        "Recablea **SDA/SCL**: A4/A5 del Uno en las placas clásicas.",
        'Actualiza los textos de la pantalla en <a class="text-link" href="/about/lcd-local-display-format">formato de la LCD</a>: el ancho en caracteres no cambia.',
      ],
    },
    { text: "Cuándo seguir en paralelo" },
    {
      html: 'Si tu pila de shields ya funciona y te alcanzan los pines, el modo paralelo sigue siendo más sencillo: <a class="text-link" href="/about/arduino-dht22-lcd">resumen del DHT22 y la LCD</a>. Plantéate el I²C cuando añadas una tercera sonda o la <a class="text-link" href="/about/backlight-pwm-options">retroiluminación por PWM</a> en un mapa de pines saturado.',
    },
  ],

  "weather-api-parallel-path": [
    {
      html: 'Las sondas del garaje te dicen lo que pasó dentro. Una vía paralela con una API meteorológica te dice lo que trajo la atmósfera: útil para relacionar la <a class="text-link" href="/about/infiltration-wind-drafts">infiltración por viento</a>, las mínimas previstas y los cruces de datos de <a class="text-link" href="/about/charting-with-spreadsheets">gráficos con hojas de cálculo</a>. Esta vía no debe bloquear el SSR de las sondas si el proveedor meteorológico va lento.',
    },
    {
      alt: "Flechas de consultas en paralelo desde el servidor al JSON de las sondas y a la API meteorológica, que se unen en el SSR",
      caption:
        "El servidor consulta a la vez los feeds de las sondas y la API meteorológica para que un pronóstico lento no bloquee las temperaturas en vivo.",
    },
    { text: "Estrategia de consulta" },
    {
      html: 'Usa <code>Promise.allSettled</code> o un equivalente: si falla la consulta a la sonda, la página debe seguir devolviendo 200 con una tarjeta de error; si falla el tiempo, se omite el pronóstico de la barra lateral. Los tiempos de espera siguen los patrones de la <a class="text-link" href="/about/home-page-probe-fetch">obtención de sondas en la página de inicio</a>.',
    },
    { text: "Uso de los datos" },
    {
      items: [
        "**Solo visualización**: contexto de temperatura y humedad exterior en el panel.",
        "**Enriquecer el CSV**: unir por franjas horarias durante el análisis de la exportación.",
        "**No para control**: no generes alertas de congelación solo a partir del pronóstico.",
      ],
    },
    { text: "Secretos y caché" },
    {
      html: 'Las claves de la API meteorológica se guardan en los <a class="text-link" href="/about/env-secrets-cloudflare">secretos de Cloudflare</a>. Guarda en caché las respuestas más tiempo que el TTL de las sondas: el documento sobre la <a class="text-link" href="/about/caching-feed-responses">caché de los feeds</a> compara las necesidades de frescura.',
    },
  ],

  "group-membership-model": [
    {
      html: 'Los usuarios pertenecen a uno o varios grupos guardados en la base de datos Postgres: normalmente los usuarios registrados por defecto, los miembros de pago con acceso al CSV y los administradores que revisan los mensajes de contacto. Las rutas del servidor comprueban la pertenencia a un grupo antes de desbloquear la <a class="text-link" href="/about/stripe-csv-subscription">exportación CSV</a> o las herramientas del <a class="text-link" href="/about/admin-dashboard-features">panel de administración</a>, en lugar de repartir listas de correos permitidos por el código.',
    },
    {
      alt: "Cuenta de usuario vinculada a los nodos de grupo de miembro y de administrador con indicadores de funciones",
      caption:
        "Las filas de grupo en Postgres determinan la exportación CSV, las funciones de facturación y el acceso a las rutas de administración.",
    },
    { text: "Grupos habituales" },
    {
      items: [
        "**default**: feeds y navegación por el historial con sesión iniciada.",
        "**member**: suscripción activa de Stripe para el CSV.",
        '**admin**: búsqueda de usuarios y <a class="text-link" href="/about/contact-form-admin-review">revisión de contactos</a>.',
      ],
    },
    { text: "Puntos de control" },
    {
      html: 'Comprueba los grupos en el middleware de Astro y en los manejadores de la API: <a class="text-link" href="/about/middleware-auth-patterns">patrones de middleware</a>. Los webhooks añaden el grupo member cuando el pago se completa y lo quitan al cancelar. Nunca te fíes de los grupos que declare el cliente.',
    },
    { text: "Base de la autenticación" },
    {
      html: 'El <a class="text-link" href="/about/sign-in-flow">flujo de inicio de sesión</a>, gestionado por Better Auth dentro de la propia app, asigna el grupo por defecto al registrarse. La sesión web es una cookie HttpOnly firmada que el servidor valida durante el <a class="text-link" href="/about/cookie-session-lifecycle">ciclo de vida de la sesión</a>; los grupos se consultan en el servidor, nunca se toman de lo que envíe el navegador.',
    },
  ],

  "display-preferences-deep-dive": [
    {
      html: "Las preferencias de visualización con sesión iniciada controlan qué paneles aparecen en el inicio, si las lecturas usan Celsius y qué ciudad aporta el contexto meteorológico exterior. Se guardan en la cuenta, así que todos los navegadores que uses ven los mismos valores por defecto.",
    },
    { text: "Qué puedes cambiar" },
    {
      items: [
        "**Mostrar los paneles de sondas** en el inicio público cuando tienes la sesión iniciada.",
        "**Mostrar el tiempo** junto a las lecturas interiores para tener contexto exterior.",
        "**Preferir Celsius** en gráficos y tarjetas.",
        "**Tema** claro, oscuro o el del sistema.",
      ],
    },
    { text: "Dónde editarlas" },
    {
      html: 'Abre <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a>. Los cambios se aplican la próxima vez que cargues el inicio. Las etiquetas de las claves de sonda y las URL de los feeds están en Devices: consulta <a class="text-link" href="/about/configuring-temperature-feeds">configurar feeds de temperatura</a>.',
    },
  ],

  "cold-snap-playbook": [
    {
      html: "Una alerta de congelación solo sirve si alguien sabe qué hacer a continuación. Este manual cubre la noche antes de una ola de frío, el momento en que salta una alerta y la mañana siguiente, para que ProbeHarbor sea un circuito de respuesta y no solo un gráfico.",
    },
    { text: "Antes de la ola de frío" },
    {
      items: [
        'Confirma que el <a class="text-link" href="/about/freeze-protection-thresholds">umbral de congelación</a> corresponde a tu zona más fría (a menudo unos grados por encima de la helada fuerte).',
        'Activa el email en <a class="text-link" href="/dashboard/alerts?tab=settings#alert-section-essentials">Alerts → When to alert</a> (además de push, y SMS en Pro); consulta la <a class="text-link" href="/about/alert-channel-cookbook">guía de canales de alerta</a>.',
        "Activa las entradas de pronóstico y de heladas del NWS (servicio meteorológico de EE. UU.) para recibir aviso antes de que baje el aire interior.",
        "Envía una <strong>alerta de prueba</strong> desde Alerts o Devices mientras estás despierto.",
      ],
    },
    { text: "Cuando salta una alerta" },
    {
      items: [
        "**Confírmala** (“I’m on it”): las alertas repetidas se detienen hasta que el espacio vuelve a superar tu umbral, y las escaladas se pausan si usas playbooks.",
        "Revisa la sonda más fría y si alguna puerta se quedó abierta.",
        "Si no puedes responder, escala por SMS o a otros miembros del hogar.",
        "Mantén activada la excepción de horas de silencio para congelación/pronóstico, para que las alertas nocturnas sigan llegando.",
      ],
    },
    { text: "Después de la ola" },
    {
      html: 'Revisa el historial en busca de mínimas nocturnas, ajusta el umbral si el aviso llegó demasiado tarde o demasiado a menudo, y lee el <a class="text-link" href="/about/temperature-probe-case-study">caso práctico de sondas</a> para aprender sobre la colocación. Invita a tu familia con la <a class="text-link" href="/about/household-sharing-walkthrough">guía para compartir con el hogar</a> para que no responda siempre la misma persona. Vigila el riesgo de deshielo y goteos con el <a class="text-link" href="/about/freeze-thaw-flood-playbook">manual de inundaciones por helada y deshielo</a>.',
    },
    { text: "Lista de comprobación del producto" },
    {
      items: [
        "Dashboard → Alerts → When to alert (congelación en °F + email)",
        "Dashboard → Alerts → Send a test now",
        "Opcional: pasos de playbook si nadie confirma tras N minutos",
        "Opcional: invitaciones al hogar + enlace gratuito para compartir en vivo con la familia",
        'Opcional: activa el margen de <a class="text-link" href="/about/time-to-freeze">tiempo hasta la congelación</a> antes de dormir o de viajar',
      ],
    },
  ],

  "alert-channel-cookbook": [
    {
      html: "ProbeHarbor puede avisarte por email, apps de chat, SMS, push en el navegador y webhooks. La combinación adecuada depende de lo fuerte que tenga que sonar una helada a las 2 de la madrugada, no de marcar todas las casillas.",
    },
    { text: "Canales de Free y de Pro" },
    {
      items: [
        "**Free:** email, push en el navegador y en Android, Discord, Telegram, Slack, Teams, ntfy, Pushover.",
        "**Pro:** SMS, WhatsApp, webhooks salientes, playbooks temporizados.",
      ],
    },
    { text: "Pasos de configuración" },
    {
      items: [
        "Empieza por <strong>Alerts → When to alert</strong>: congelación en °F + email; luego abre los canales avanzados si necesitas apps de chat.",
        "Rellena cada destino (email, teléfono, URL del webhook, id del chat).",
        "Guarda los ajustes de alertas.",
        "Haz clic en <strong>Send test now</strong> y confirma que llega.",
        "Añade un segundo canal para escalar si nadie atiende el primero.",
      ],
    },
    { text: "Canales omitidos" },
    {
      html: 'Un canal marcado con el destino vacío se omite cuando saltan las alertas. Al guardar, verás un aviso si hay destinos incompletos: corrígelos antes de confiar en la cobertura nocturna. Para automatizar con Zapier o Make, consulta <a class="text-link" href="/about/zapier-make-recipes">recetas de Zapier y Make</a>.',
    },
    { text: "Combinación inicial recomendada" },
    {
      items: [
        "**Email** para tener un registro.",
        "**Discord o Slack** para que todo el hogar lo vea.",
        "**SMS (Pro)** cuando hace falta despertar a alguien.",
        '**Push** tras instalar la <a class="text-link" href="/about/install-pwa">PWA</a>.',
      ],
    },
  ],

  "household-sharing-walkthrough": [
    {
      html: "El riesgo de congelación es un problema de todo el hogar. ProbeHarbor te permite invitar a personas por email para que todos vean las mismas sondas y alertas sin compartir una contraseña, y Free incluye un enlace para compartir en vivo con la familia, pensado para quienes no quieren una cuenta.",
    },
    { text: "Cómo invitar" },
    {
      items: [
        "Abre Dashboard → Household.",
        "Introduce el email de la persona invitada y envía la invitación.",
        "Esa persona crea una cuenta con ese email, o inicia sesión con ella, y acepta.",
        "Confirma que aparece en Members con el rol previsto.",
      ],
    },
    { text: "Enlace para compartir en vivo con la familia" },
    {
      items: [
        'Abre <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.',
        "Crea un enlace <strong>family live</strong> (incluido en Free).",
        "Envía la URL a quien deba ver las temperaturas en vivo sin iniciar sesión.",
        "Pro desbloquea alcances más amplios (historial/métricas) y caducidades para invitados.",
      ],
    },
    { text: "Roles" },
    {
      items: [
        "**Propietario / editor:** cambia dispositivos, alertas y opciones para compartir.",
        "**Solo lectura:** ve los datos en vivo y el historial sin cambiar los ajustes.",
      ],
    },
    { text: "Consejos" },
    {
      html: 'Envía las alertas a canales que el hogar revise de verdad. Combina el uso compartido con el <a class="text-link" href="/about/cold-snap-playbook">manual para olas de frío</a> para que la primera persona que se despierte sepa qué hacer. Los grupos y las restricciones por plan se explican en el <a class="text-link" href="/about/group-membership-model">modelo de pertenencia a grupos</a>.',
    },
    { text: "Varias propiedades" },
    {
      html: 'Las carteras de Pro pueden vigilar más de una propiedad. Empieza con un solo espacio del hogar, comprueba que las alertas funcionan y luego amplía: consulta los <a class="text-link" href="/pricing">precios</a> para ver los límites de Portfolio.',
    },
  ],

  "esphome-shelly-recipes": [
    {
      html: "Muchos garajes ya usan módulos <strong>ESPHome</strong> o <strong>Shelly</strong> para luces, puertas y climatización. No necesitas un sketch de Arduino personalizado para enviar datos a ProbeHarbor: haz un POST con el mismo JSON tipado <code>sensors[]</code> que acepta la API de ingesta desde cualquier cliente HTTPS de tu red local.",
    },
    { text: "Antes de escribir el YAML" },
    {
      items: [
        'Crea un <strong>dispositivo push</strong> en <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> (un clic) y copia la URL de ingesta.',
        "Envía un POST de prueba (con curl o desde el firmware): las claves se importan solas; cámbiales el nombre después si quieres.",
        'Si quieres, mantén Mosquitto en local: consulta el <a class="text-link" href="/about/adding-devices">puente MQTT</a> o la <a class="text-link" href="/integrations/home-assistant">integración HACS</a> para usar ambos en paralelo.',
      ],
    },
    { text: "Patrón con ESPHome" },
    {
      html: "Activa el componente <code>http_request</code>, sondea tu sonda DHT/BME a intervalos y haz un POST con un cuerpo JSON de tipos <code>temperature</code> y <code>humidity</code>. Guarda la URL de ingesta en <code>secrets.yaml</code> y nunca subas la clave del dispositivo al repositorio.",
    },
    {},
    {
      html: 'YAML completo con cuerpo lambda: <a class="text-link" href="https://probeharbor.dev/developers/integrations/esphome-shelly">documentación para desarrolladores</a> · referencia del payload en <a class="text-link" href="/about/ingest-and-webhooks">ingesta y webhooks</a>.',
    },
    { text: "Contacto de puerta con Shelly" },
    {
      html: 'En Shelly Plus / Gen2, lanza un HTTP POST cuando cambie la entrada de la puerta del garaje. Usa <code>kind: door</code> con <code>bool: true</code> cuando esté abierta y <code>false</code> cuando esté cerrada. Asigna la clave (por ejemplo <code>garage_door</code>) en Devices. ¿Piensas usar un Shelly H&amp;T como sensor de heladas? Consulta <a class="text-link" href="/compare/shelly">ProbeHarbor vs Shelly H&amp;T</a>.',
    },
    {},
    { text: "Qué hacer con los datos de puerta y temperatura" },
    {
      html: 'Combina un sensor de puerta con los umbrales de congelación en Dashboard → Alerts → <strong>Rules</strong>. Guía paso a paso: <a class="text-link" href="/about/garage-door-cold-playbook">manual de puerta del garaje y frío</a>. Combínalo con el <a class="text-link" href="/about/cold-snap-playbook">manual para olas de frío</a> para los pasos de respuesta del hogar.',
    },
  ],

  "garage-door-cold-playbook": [
    {
      html: "Una puerta de garaje abierta en una noche fría puede hacer caer muy rápido las lecturas de las sondas interiores, a veces antes de que tu umbral de congelación principal te hubiera avisado solo por temperatura. Este manual combina un <strong>contacto de puerta</strong> con una <strong>regla de alerta combinada</strong> para que el hogar reciba una señal clara de que hay que cerrar el garaje.",
    },
    { text: "Opciones de hardware" },
    {
      items: [
        '**Entrada de puerta de Shelly**: HTTP POST al abrir/cerrar (consulta las <a class="text-link" href="/about/esphome-shelly-recipes">recetas de ESPHome y Shelly</a>).',
        "**Sensor binario de ESPHome**: incluye <code>door</code> en el mismo POST de ingesta que tu sonda de temperatura.",
        '**Home Assistant**: replica un <code>binary_sensor</code> existente mediante la <a class="text-link" href="/integrations/home-assistant">integración HACS</a> o el puente MQTT.',
      ],
    },
    { text: "Asignar sensores en Devices" },
    {
      items: [
        "Confirma que al menos una sonda de **temperatura** reporta en Home.",
        "Confirma que la clave de **puerta** muestra Open/Closed (tipo bool).",
        "Etiqueta las sondas con claridad (por ejemplo “Puerta del garaje”, “Sótano técnico”): las reglas pueden filtrar por parte de la etiqueta.",
      ],
    },
    { text: "Crear una regla combinada" },
    {
      html: 'Abre <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts</a>, despliega <strong>Rules</strong> y añade una regla con <strong>todas</strong> estas condiciones:',
    },
    {
      items: [
        "**Puerta abierta**: salta mientras el contacto marque abierto.",
        "**Temperatura por debajo del umbral**: usa tu umbral de congelación (o define un valor en °F personalizado por condición).",
        "Opcional: **puerta abierta más de (minutos)** en lugar de puerta abierta al instante: reduce el ruido de las idas rápidas al coche.",
      ],
    },
    {
      html: "Nombre de ejemplo: <em>Puerta del garaje abierta con frío</em>. Guarda los ajustes de alertas y luego envía una <strong>alerta de prueba</strong> desde la misma página.",
    },
    { text: "Cuando salta la alerta" },
    {
      items: [
        "Confirma la alerta para que las escaladas se pausen si usas playbooks.",
        "Cierra la puerta: las lecturas suelen recuperarse en pocos minutos.",
        'Si la temperatura sigue bajando, sigue el <a class="text-link" href="/about/cold-snap-playbook">manual para olas de frío</a> (calefactores, dejar gotear los grifos, SMS al hogar).',
      ],
    },
    { text: "Consejos de ajuste" },
    {
      items: [
        "Usa la **duración de puerta abierta** (15–30 min) si las aperturas cortas no deben avisar.",
        "Añade disparadores de **caída rápida** o de pronóstico para olas de frío regionales, sin depender solo de la puerta.",
        'Activa push, o SMS en Pro, cuando el email no sea suficiente de noche: consulta la <a class="text-link" href="/about/alert-channel-cookbook">guía de canales de alerta</a>.',
      ],
    },
  ],

  "freeze-thaw-flood-playbook": [
    {
      html: 'Las olas de frío agrietan los racores y los ciclos de deshielo sueltan agua. Las alertas de congelación protegen las tuberías; los <strong>contactos de humedad</strong> detectan la inundación que viene después. Este manual acompaña al <a class="text-link" href="/about/cold-snap-playbook">manual para olas de frío</a>: dónde colocar los sensores, en qué se diferencia la detección automática de inundaciones de las Rules y por qué el modo vacaciones te sigue despertando si hay agua.',
    },
    { text: "Dónde aparecen las inundaciones por deshielo" },
    {
      items: [
        "**Bandeja del calentador de agua / calefactor del garaje**: goteos lentos tras una helada fuerte o una descarga de la válvula de alivio.",
        "**Lavadero y fregaderos de servicio**: tuberías de suministro y desagües que se atascan cuando se derrite el hielo.",
        "**Pozos de bombeo y puntos bajos del sótano técnico**: agua de deshielo y freática tras el deshielo exterior.",
        "**Cavidades de los muros exteriores**: barreras de hielo y tuberías que se descongelan y empapan el aislamiento antes de que lo veas arriba.",
      ],
    },
    { text: "Colocar los contactos de humedad" },
    {
      items: [
        'Usa un sensor de agua o una sonda que pueda enviar por POST un bool <code>flood</code> (o con nombre de fuga): consulta la página del accesorio <a class="text-link" href="/leak-puck">Leak Puck</a> para ver la lista de materiales.',
        "Coloca el sensor donde el agua se acumula primero (bandeja, punto bajo del suelo), no en un estante seco.",
        "Envía la ingesta push desde el mismo dispositivo ESP que tu sonda de congelación si el Wi‑Fi lo permite, o desde un segundo dispositivo push.",
        "Confirma que la clave muestra <strong>Dry</strong> en Home antes de confiar en la cobertura nocturna.",
      ],
    },
    { text: "Inundación automática frente a Rules" },
    {
      items: [
        "**Inundación automática**: una vez activadas las alertas, los contactos de inundación/fuga mojados avisan por sí solos. No necesitas una regla personalizada para “sensor mojado”.",
        "**Rules → flood**: úsalas solo cuando quieras combinaciones (mojado Y puerta abierta, mojado Y frío, filtros de duración).",
        "**Puerta / movimiento / corriente eléctrica**: esos tipos siguen necesitando Rules; nunca saltan solos como la inundación.",
      ],
    },
    { text: "Las vacaciones y la pausa no silencian las inundaciones" },
    {
      html: "Una pausa corta detiene las alertas de umbral de congelación mientras trabajas en un garaje frío. El modo vacaciones solo silencia las alertas rutinarias (velocidad de cambio, reglas, batería, resúmenes): <strong>las alertas de congelación, de pronóstico/NWS y de inundación siguen llegando</strong>, así que una casa vacía no se pierde una helada ni un sensor mojado.",
    },
    { text: "Cuando un sensor se moja" },
    {
      items: [
        "Confirma la alerta para que las escaladas del playbook se pausen si las usas.",
        "Cierra la llave de paso más cercana; revisa la válvula T&amp;P del calentador de agua y cualquier goteo por barreras de hielo.",
        'Fotografía la zona mojada y exporta un paquete para reclamaciones desde el historial si necesitas pruebas para la aseguradora: <a class="text-link" href="/claims-pack">paquete para reclamaciones</a>.',
        "Recoloca o seca el sensor solo cuando hayas detenido la fuga, para no restablecerlo mientras el agua sigue corriendo.",
      ],
    },
    { text: "Lista de comprobación del producto" },
    {
      items: [
        "Dashboard → Alerts activado (congelación + inundación automática)",
        "Al menos una clave de inundación/fuga que reporte Dry en Home",
        "Alerta de prueba desde Alerts con los sensores secos",
        "Opcional: SMS/push al hogar para eventos de agua nocturnos",
        'Opcional: <a class="text-link" href="/about/time-to-freeze">tiempo hasta la congelación</a> para que el margen de congelación y las inundaciones compartan los mismos canales',
      ],
    },
  ],

  "time-to-freeze": [
    {
      html: "Una alerta de umbral salta cuando una sonda ya cruzó tu valor de congelación en °F. El <strong>reloj de tiempo hasta la congelación</strong> estima cuántas horas quedan hasta que ese espacio alcance el umbral, según cómo este espacio sin calefacción va por detrás del aire exterior. Úsalo cuando el kit ya esté funcionando, no como guía de cableado.",
    },
    { text: "Cuatro niveles de riesgo por frío" },
    {
      items: [
        "**Umbral**: °F de la sonda iguales o inferiores a tu ajuste de congelación (todos los planes).",
        "**Reloj de tiempo hasta la congelación**: horas restantes hasta el umbral según el desfase de este espacio frente al exterior (todos los planes).",
        "**Pronóstico exterior de Member**: avisos predictivos de congelación a partir del pronóstico exterior.",
        "**NWS en Pro**: alertas oficiales de heladas y frío del National Weather Service (servicio meteorológico de EE. UU.) para tu zona.",
      ],
    },
    { text: "Qué usa el modelo de desfase" },
    {
      html: 'El reloj compara el historial de la sonda interior con el contexto exterior y estima a qué velocidad se enfría este garaje, sótano técnico o taller hacia tu umbral. Las aperturas cortas de puerta y los saltos del sensor pueden mover la estimación; tómala como un margen, no como un cronómetro. Combina lo aprendido sobre colocación con los <a class="text-link" href="/about/freeze-protection-thresholds">umbrales de congelación</a> y el <a class="text-link" href="/about/cold-snap-playbook">manual para olas de frío</a>.',
    },
    { text: "Cómo activarlo en Alerts" },
    {
      items: [
        'Abre <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts → When to alert</a>.',
        "Confirma un umbral de congelación (°F) y al menos un canal de entrega (email en Free).",
        "Mantén las alertas activadas para que los avisos de tiempo hasta la congelación puedan saltar antes de que la sonda cruce el punto de congelación.",
        "Envía una <strong>alerta de prueba</strong> mientras estás despierto para que el hogar confíe en sus canales.",
      ],
    },
    { text: "Cuándo actuar según el margen" },
    {
      items: [
        "**Menos de ~4 horas**: trátalo como una helada inminente: deja gotear los grifos, cierra las puertas, escala por SMS o al hogar.",
        "**Menos de ~12 horas**: prepárate antes de dormir o de viajar: verifica los canales y revisa la zona más fría.",
        "**Margen más largo**: una señal útil para planificar; aun así, confirma que los umbrales corresponden a la sonda más fría junto a las tuberías.",
      ],
    },
    { text: "Relacionado" },
    {
      html: 'Tras un deshielo, vigila los contactos de humedad con el <a class="text-link" href="/about/freeze-thaw-flood-playbook">manual de inundaciones por helada y deshielo</a>. La comparación de planes entre los niveles de pronóstico y NWS está en <a class="text-link" href="/pricing">precios</a>.',
    },
  ],

  "home-assistant-notify-recipes": [
    {
      html: "ProbeHarbor puede despertar a la casa a través de Home Assistant (push en el teléfono, TTS en un altavoz o un destello de luz) mientras el email y los SMS quedan como respaldo por otra vía. Usa estas recetas si ya tienes HA en tu red local.",
    },
    { text: "Opción A: integración HACS (enlace compartido)" },
    {
      items: [
        'Crea un enlace <strong>family live</strong> o un enlace compartido de Pro en <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.',
        'Instala la <a class="text-link" href="/integrations/home-assistant">integración HACS de ProbeHarbor</a> y apúntala a esa URL.',
        "Crea una automatización sobre <code>sensor.*_temperature</code> por debajo de tu umbral de congelación que llame a <code>notify.mobile_app_…</code> o a <code>tts.speak</code>.",
      ],
    },
    { text: "Opción B: webhook de alertas saliente (Pro)" },
    {
      items: [
        "Activa el webhook saliente en Dashboard → Alerts (Pro).",
        "En HA, crea una automatización disparada por <code>webhook</code> (o usa la ruta de notificación REST de la app complementaria de HA).",
        "Asigna los campos JSON de ProbeHarbor (<code>title</code>, <code>body</code>, <code>kind</code>) a <code>notify</code> o <code>tts.cloud_say</code>.",
      ],
    },
    {},
    { text: "Opción C: pausa entrante desde HA" },
    {
      html: 'Cuando trabajes en un garaje frío, llama al webhook entrante de ProbeHarbor (<code>action=snooze</code> o <code>vacation</code>) desde un script de HA para pausar las alertas de umbral mientras trabajas (snooze) o las alertas rutinarias mientras viajas (vacation), sin abrir el panel. Guía: <a class="text-link" href="/about/ingest-and-webhooks">ingesta y webhooks</a>.',
    },
    { text: "Mantén un canal por otra vía" },
    {
      html: "Las notificaciones locales fallan cuando se cae la red local o el host de HA. Mantén activados el email y el push de ProbeHarbor (y los SMS en Pro) para que el riesgo de congelación llegue igualmente a un teléfono que no esté en la misma Wi‑Fi.",
    },
  ],

  "personal-weather-stations": [
    {
      html: 'Los ID de ciudad de OpenWeather sirven para un pronóstico regional aproximado. Si ya tienes una estación <strong>Ambient Weather</strong> o <strong>WeatherFlow Tempest</strong> en el jardín, ProbeHarbor puede leer la temperatura y la humedad exteriores de <em>tu</em> propiedad y usar esas coordenadas para las alertas de heladas del NWS (EE. UU.) y del pronóstico. ¿Basta una Tempest para avisarte de tuberías congeladas? Consulta <a class="text-link" href="/compare/tempest">ProbeHarbor vs Tempest</a>.',
    },
    { text: "Dashboard → Settings" },
    {
      items: [
        'Abre <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a> → Live display.',
        "En <strong>Outdoor weather source</strong>, elige Ambient o WeatherFlow.",
        "Introduce las credenciales de tu estación (ver más abajo) y guarda.",
        "Confirma que la tarjeta del tiempo en Live muestra el nombre de tu estación.",
      ],
    },
    { text: "Ambient Weather" },
    {
      items: [
        "**Dirección MAC**: aparece en el panel de Ambient para tu estación.",
        "**Clave de API**: en ambientweather.net → Account → API keys (tu clave personal).",
        "Operador del sitio: define <code>AMBIENT_APPLICATION_KEY</code> en los secretos del Worker (clave de aplicación de desarrollador).",
      ],
    },
    { text: "WeatherFlow Tempest" },
    {
      items: [
        "**ID de estación**: tempestwx.com → ajustes de la estación.",
        "**Token de acceso personal**: Settings → Data Authorizations → Create token.",
        "Las lecturas usan la temperatura y la humedad del aire exterior de tu Tempest.",
      ],
    },
    { text: "Qué se actualiza automáticamente" },
    {
      html: "La tarjeta exterior en Home, la diferencia interior/exterior en History, las alertas de heladas del pronóstico, los avisos de heladas del NWS y el contexto de la lista de comprobación para olas de frío usan la fuente configurada. OpenWeather sigue siendo la alternativa si falla la consulta a tu estación personal.",
    },
    { text: "Replica también los datos de la estación por ingesta" },
    {
      html: '¿Prefieres enviar todos los sensores al historial de ProbeHarbor? Usa las <a class="text-link" href="/about/esphome-shelly-recipes">recetas de ESPHome/Shelly</a>, el <a class="text-link" href="/nodered/mqtt-to-probeharbor.json">flujo MQTT de Node-RED</a> o la integración HACS de Home Assistant: es independiente de la tarjeta del tiempo exterior.',
    },
  ],
} satisfies AboutExpandedOverlay;
