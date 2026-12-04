import type { ShareMessages } from "./en";

const ptBr: ShareMessages = {
  title: "Compartilhar",
  scopes: {
    live: "ao vivo",
    history: "histórico",
    metrics: "métricas",
  },
  notices: {
    created: "Link criado. Copie abaixo para enviar à sua família.",
    revoked: "Link revogado.",
    regenerated:
      "Novo link criado, copie abaixo. O link antigo, e qualquer incorporação ou coleta que o use, não funciona mais.",
    apiKeyCreated: "Chave de API criada. Copie agora: ela não será exibida de novo.",
    apiKeyRevoked: "Chave de API revogada.",
    statusCreated: "Página de status criada. Copie o link abaixo.",
    statusRevoked: "Página de status revogada.",
    statusRegenerated:
      "Novo link de status criado, copie abaixo. O link e o selo antigos não funcionam mais.",
    familyLimit:
      "Você já tem um link familiar ao vivo. Revogue-o primeiro ou mude para o Pro para ter mais.",
    proRequired: "Essa opção exige o Pro. No Free você ainda pode criar um link familiar ao vivo.",
    error: "Não foi possível atualizar os links de compartilhamento.",
  },
  links: {
    subtitle:
      "Visualização ao vivo com um clique. Qualquer pessoa com o link vê os sensores ao vivo.",
    viewOnly: "Somente leitura: você não pode criar nem revogar links de compartilhamento.",
    newTitle: "Novo link de compartilhamento",
    newSubtitle: "Copie e envie este link. Qualquer pessoa com ele pode ver os sensores ao vivo.",
    copyLink: "Copiar link",
    haTitle: "Use este link no Home Assistant ou no Apple Home",
    haBodyHtml:
      'Instale a <a class="text-link" href="/integrations/home-assistant">integração oficial do HACS</a> ou a <a class="text-link" href="/integrations/matter">ponte Matter / Apple Home</a> e cole o token da sua URL de compartilhamento (<code>/share/YOUR_TOKEN</code>).',
    haGuide: "Guia de instalação do HACS",
    matterGuide: "Guia da ponte Matter",
    hacsRepo: "Repositório do HACS",
    familyDefaultLabel: "Visão ao vivo da família",
    familyTitle: "Criar link familiar",
    familyBody: "Sensores ao vivo, expira em 7 dias. Revogue quando quiser.",
    familyFreeNote:
      "O Free inclui um link familiar ao vivo. O Pro adiciona histórico, métricas e links sem expiração.",
    familySubmit: "Criar link familiar ao vivo",
    moreOptions: "Mais opções de compartilhamento (Pro)",
    label: "Nome",
    scope: "Escopo",
    scopeLive: "Sensores ao vivo",
    scopeHistory: "Histórico (gráfico de 7 dias)",
    scopeMetrics: "Métricas (Prometheus / Grafana)",
    expires: "Expira",
    expiresNever: "Nunca (casa)",
    expires2: "2 dias",
    expires7: "7 dias (visitante / inquilino)",
    expires14: "14 dias",
    expires30: "30 dias",
    create: "Criar",
    yourLinks: "Seus links",
    noLinks: "Nenhum link de compartilhamento ainda.",
    badgeNew: "Novo",
    badgeExpired: "Expirado",
    scopeLine: "Escopo: {scope}",
    expiredOn: " · Expirou em {date}",
    expiresOn: " · Expira em {date}",
    noExpiry: " · Sem expiração",
    embed: "Incorporar: {url}",
    scrape: "Scrape: {url}",
    confirmRevoke: "Revogar este link de compartilhamento?",
    linkHidden:
      "Por segurança, o link completo só é mostrado ao ser criado. Gere de novo se precisar dele outra vez.",
    regenerate: "Gerar link de novo",
    confirmRegenerate:
      "Criar um novo link? O link atual, e qualquer incorporação ou coleta que o use, vai parar de funcionar.",
    revoke: "Revogar",
    remove: "Remover",
    statusTitle: "Páginas de status públicas",
    statusBodyHtml:
      "Painel de status simples, somente leitura, em <code>/status/&lt;token&gt;</code>, sem login. Incorpore um selo SVG ao vivo de <code>/badge/status/&lt;token&gt;.svg</code> em páginas de imóveis ou portais de inquilinos.",
    copyStatusUrl: "Copiar URL de status",
    statusDefaultLabel: "Status da casa",
    createStatus: "Criar página de status",
    noStatusPages: "Nenhuma página de status ainda.",
    statusUrlHidden:
      "Por segurança, o link só é mostrado ao ser criado. Gere de novo se precisar dele outra vez.",
    regenerateStatus: "Gerar link de novo",
    confirmRegenerateStatus: "Criar um novo link? O link e o selo atuais vão parar de funcionar.",
    badgeLabel: "Selo:",
    preview: "pré-visualizar",
  },
  api: {
    subtitle: "Chaves de API, webhooks de entrada e estatísticas de ingestão.",
    firstTitle: "Primeiros passos",
    firstBody:
      "A maioria dos integradores começa pela ingestão de dispositivos (não pelo Prometheus). Crie um dispositivo push e envie JSON por POST com a chave do dispositivo: o exemplo com curl está na documentação da API HTTP.",
    createPushDevice: "Criar dispositivo push",
    apiDocsIngest: "Docs da API: ingestão com curl",
    copySample: "Copiar JSON de exemplo do simulador",
    keysTitle: "Chaves de API do painel",
    keysBodyHtml:
      "Colete métricas do Prometheus com <code>Authorization: Bearer &lt;key&gt;</code> em <code>/api/v1/metrics</code>.",
    copyKey: "Copiar chave",
    name: "Nome",
    keyDefaultName: "Chave de métricas",
    scopeLabel: "Acesso",
    scopeRead:
      "Somente leitura: métricas e lista de dispositivos (recomendado para Prometheus/Grafana)",
    scopeWrite:
      "Leitura e escrita: também criar dispositivos, renomear ou ocultar sensores, substituir a configuração pull",
    scopeReadBadge: "Somente leitura",
    scopeWriteBadge: "Leitura e escrita",
    createKey: "Criar chave de API",
    noKeys: "Nenhuma chave de API ativa.",
    revoke: "Revogar",
    downloadGrafana: "Baixar JSON do painel do Grafana",
    inboundTitle: "Webhooks de entrada",
    inboundBodyHtml:
      'Deixe o Home Assistant ou o Zapier enviar POST para o ProbeHarbor. Ações: <code>snooze</code>, <code>vacation</code>, <code>clear_snooze</code>, <code>clear_vacation</code>, <code>status</code>. Exemplo: <code>{"action":"snooze","hours":24}</code> para <code>POST /api/inbound/&lt;token&gt;</code>. Adiar e férias retêm os alertas de rotina desta casa para todos os membros (alertas de congelamento, vazamento, energia e sensor offline continuam sendo enviados), não os alertas das outras casas deles.',
    inboundViewOnly: "Somente leitura: não é possível criar nem revogar webhooks de entrada.",
    newWebhookUrl: "URL do novo webhook (copie agora):",
    signingSecret: "Segredo de assinatura (para X-ProbeHarbor-Signature-V2, copie agora):",
    copyUrl: "Copiar URL",
    inboundDefaultName: "Automação do HA",
    createInbound: "Criar webhook de entrada",
    noInbound: "Nenhum webhook de entrada ainda.",
    statsTitle: "Estatísticas de ingestão (7 dias)",
    statsBody: "POSTs bem-sucedidos e com erro por dia e por dispositivo push.",
    statsEmpty:
      "Nenhuma atividade de ingestão registrada ainda. Envie um POST de um dispositivo push para vê-la aqui.",
    colDevice: "Dispositivo",
    colDay: "Dia",
    colOk: "OK",
    colErrors: "Erros",
  },
  integrations: {
    subtitle: "Grafana, Home Assistant, Zapier e entrega de webhooks.",
    activityTitle: "Atividade recente",
    activityEmpty:
      "As ações da casa (links de compartilhamento, configurações de alerta salvas, transferências de dispositivos, chaves de ingestão exibidas) aparecerão aqui.",
    exportTitle: "Exporte seus dados",
    exportBody:
      "Baixe em JSON suas preferências, configurações de alerta, uma amostra do histórico e seus dispositivos.",
    exportButton: "Baixar export.json",
  },
  grafana: {
    title: "Assistente de configuração do Grafana",
    introHtml:
      "O Prometheus coleta <code>probeharbor_sensor_value</code> do ProbeHarbor com uma chave de API Pro, e o Grafana lê os dados do Prometheus. Depois importe o JSON do painel incluído.",
    step1: "Crie uma chave de API acima (prefixo {prefix}).",
    prefixPending: "exibido após a criação",
    step2Lead:
      "Adicione a configuração de scrape abaixo ao Prometheus (ou a um coletor compatível, como o VictoriaMetrics). Ela consulta",
    step2TailHtml: "com a sua chave como token Bearer.",
    step3DataSourceHtml:
      "No Grafana → Connections → Data sources → Add Prometheus, defina a URL como a do seu servidor Prometheus (por exemplo <code>http://localhost:9090</code>), e não a URL de métricas do ProbeHarbor.",
    step3Lead: "Baixe",
    step3Tail: "e importe em Dashboards → New → Import.",
    step4: "Opcional: duplique painéis por nome de sonda ou por nome de dispositivo da casa.",
    guideHtml:
      'Passo a passo: <a class="text-link" href="/integrations/grafana">guia do Grafana</a> (em inglês).',
    snippetLabel: "Trecho de configuração de scrape",
    jsonUrlLabel: "URL do JSON do painel para automação:",
  },
  webhookLog: {
    title: "Registro de entregas de webhooks",
    subtitle:
      "Tentativas recentes de POST dos webhooks de saída de alertas e leituras (apenas o host; as URLs não são armazenadas).",
    empty: "Nenhuma entrega de webhook registrada ainda.",
    colWhen: "Quando",
    colType: "Tipo",
    colHost: "Host",
    colStatus: "Status",
    colDuration: "Duração",
    typeReading: "Leitura",
    typeAlert: "Alerta",
    ok: "OK",
    failed: "Falhou",
  },
  ha: {
    title: "Configuração do Home Assistant",
    introHtml:
      'Instale a <a class="text-link" href="{integrationHref}">integração oficial do HACS</a> para ter sensores automáticos, ou importe os blueprints YAML e as receitas de webhook abaixo.',
    recommended: "Recomendado:",
    hacsCustom: "Integração personalizada do HACS",
    hacsCustomTail:
      "cole um token de link de compartilhamento; webhook de entrada e chave de ingestão opcionais para os serviços",
    guide: "Guia da integração com o Home Assistant",
    devDocs: "Documentação para desenvolvedores",
    downloadEntities: "Baixar YAML de nomes de entidades",
    downloadBlueprint: "Baixar YAML de automação por webhook",
    blueprintLead: "Importação estilo blueprint: copie",
    blueprintTail: "em HA → Configurações → Automações → Criar → Importar de YAML.",
    inboundHtml:
      'Crie um webhook de entrada em Compartilhar e envie <code>{"action":"status"}</code> por POST a partir de um rest_command.',
    scrapeHtml:
      "Colete métricas do Prometheus em <code>/api/v1/metrics</code> com uma chave de API Pro.",
    prefillRest: "Modelo: rest_command",
    prefillPrometheus: "Modelo: scrape do Prometheus",
    seeAlsoHtml:
      'Veja também a <a class="text-link" href="/docs/api">documentação da API</a> e o assistente do Grafana nesta página.',
  },
  haDiag: {
    title: "Diagnóstico do Home Assistant",
    emptyHtml:
      'Nenhum dispositivo recebeu leituras do Home Assistant ainda. Depois de instalar a <a class="text-link" href="{hacsHref}" target="_blank" rel="noreferrer">integração do HACS</a>, adicione a chave de ingestão de um dispositivo nas opções da integração e chame o serviço <code>thermaltrace.push</code> a partir de uma automação; o dispositivo aparece aqui após o primeiro envio. (A leitura de dados no Home Assistant por meio de um link de compartilhamento não é registrada aqui.)',
    subtitle:
      "Dispositivos alimentados pelo Home Assistant, do mais recente ao mais antigo. “Inativo” significa sem envios há mais de 2 horas.",
    caption: "Dispositivos que recebem leituras do Home Assistant",
    colDevice: "Dispositivo",
    colSensors: "Sensores",
    colLastPush: "Último envio",
    colHa: "Home Assistant",
    stale: "Inativo",
    versionUnknown: "versão desconhecida",
    staleHintHtml:
      "Um dispositivo inativo geralmente significa que a automação que chama <code>thermaltrace.push</code> parou de disparar ou que o próprio Home Assistant está offline. O alerta de queda cobre o segundo caso.",
    age: {
      never: "nunca",
      justNow: "agora mesmo",
      minutes: "há {count} min",
      hours: "há {count} h",
      days: "há {count} d",
    },
  },
  lan: {
    title: "ESPHome & Shelly",
    subtitle: "Envie leituras de sensores LAN prontos sem escrever firmware próprio.",
    pushDeviceHtml:
      'Crie um <strong>dispositivo push</strong> em <a class="text-link" href="/dashboard/devices">Dispositivos</a> e copie a URL de ingestão.',
    recipesHtml:
      '<a class="text-link" href="/about/esphome-shelly-recipes">Receitas para ESPHome e Shelly</a>: exemplos de HTTP POST para temperatura, umidade e sensores de porta.',
    doorHtml:
      'Combine um sensor de porta com uma regra de congelamento: <a class="text-link" href="/about/garage-door-cold-playbook">guia porta + frio</a>.',
    snippetHtml:
      '<a class="text-link" href="/esphome/probeharbor.yaml" download>Baixar trecho do ESPHome</a> e copiar para o YAML do seu dispositivo depois de definir <code>probeharbor_ingest_url</code> nos secrets.',
    haHtml:
      'Já usa o Home Assistant? Use a <a class="text-link" href="/integrations/home-assistant">integração do HACS</a> ou a <a class="text-link" href="/about/adding-devices">ponte MQTT</a>.',
  },
  nodeRed: {
    title: "Ponte MQTT com Node-RED",
    subtitle:
      "Importe um fluxo que repassa as leituras do Mosquitto (e, opcionalmente, o estado da porta) para o ProbeHarbor por HTTPS.",
    step1Html:
      'Crie um dispositivo push em <a class="text-link" href="/dashboard/devices">Dispositivos</a> e copie a chave de ingestão.',
    step2: "No Node-RED: Menu → Import → cole a URL ou envie o arquivo JSON.",
    step3Html:
      'Defina a variável de ambiente <code class="text-xs">PROBEHARBOR_INGEST_KEY</code> (ou edite o nó de função).',
    step4:
      "Aponte os nós MQTT para o seu broker, faça o deploy e confira se o nó de debug mostra HTTP 200.",
    downloadFlow: "Baixar JSON do fluxo",
    devDocs: "Documentação para desenvolvedores",
    fullGuide: "Guia completo do Node-RED",
    footerHtml:
      'Inclui limite de taxa (1 POST/min) e uma aba opcional para sensor de porta. Combine com os <a class="text-link" href="/about/garage-door-cold-playbook">alertas de porta + frio</a>.',
  },
  zapier: {
    title: "Zapier / Make",
    subtitle:
      "Automatize o envio de alertas de congelamento e vazamento, ou chame o ProbeHarbor a partir do Zapier/Make com webhooks de entrada.",
    outboundHtml:
      'Saída: configure um canal de webhook em <a class="text-link" href="/dashboard/alerts">Alertas</a> para que eventos de congelamento, vazamento e limite sejam enviados por POST ao seu Zap ou cenário do Make.',
    recipesHtml:
      'Receitas e dicas de payload: <a class="text-link" href="/about/zapier-make-recipes">receitas para Zapier / Make</a>.',
    inboundHtml:
      'Entrada: crie um webhook nesta página Compartilhar e envie <code>{"action":"snooze","hours":24}</code> por POST (ou <code>status</code>, <code>vacation</code>).',
    urlLabel: "URL do webhook de entrada",
    copyUrl: "Copiar URL",
    tokenHint:
      "Os prefixos de token aparecem em Webhooks de entrada; crie um novo para ver a URL completa uma única vez.",
    createHtml:
      '<a class="text-link" href="#inbound-webhooks">Crie um webhook de entrada</a> nesta página para obter uma URL pronta para copiar no Zapier/Make.',
  },
};

export default ptBr;
