import type { AboutExpandedOverlay } from "../index";

export default {
  "group-membership-model": [
    {
      html: 'Os usuários pertencem a um ou mais grupos armazenados no banco de dados Postgres: normalmente os usuários cadastrados padrão, os membros pagantes com acesso ao CSV e os administradores que revisam as mensagens de contato. As rotas do servidor verificam a participação nos grupos antes de liberar a <a class="text-link" href="/about/stripe-csv-subscription">exportação CSV</a> ou as ferramentas do <a class="text-link" href="/about/admin-dashboard-features">painel de administração</a>, em vez de espalhar listas de e-mails permitidos pelo código.',
    },
    {
      alt: "Conta de usuário ligada aos nós dos grupos member e admin, com flags de recursos",
      caption:
        "As linhas de grupo no banco de dados determinam a exportação CSV, os recursos de cobrança e o acesso às rotas de administração.",
    },
    { text: "Grupos comuns" },
    {
      items: [
        "**default**: feeds e navegação no histórico para usuários conectados.",
        "**member**: assinatura ativa no Stripe para o CSV.",
        '**admin**: busca de usuários e <a class="text-link" href="/about/contact-form-admin-review">revisão das mensagens de contato</a>.',
      ],
    },
    { text: "Pontos de verificação" },
    {
      html: 'Verifique os grupos no middleware do Astro e nos handlers da API: <a class="text-link" href="/about/middleware-auth-patterns">padrões de middleware</a>. Os webhooks adicionam o grupo member quando o checkout é concluído; os cancelamentos o removem. Nunca confie em informações de grupo vindas do cliente.',
    },
    { text: "Base da autenticação" },
    {
      html: 'O fluxo de cadastro em <a class="text-link" href="/about/sign-in-flow">fluxo de login</a> atribui o grupo padrão. A sessão fica em um cookie HttpOnly assinado, que o servidor valida ao longo do <a class="text-link" href="/about/cookie-session-lifecycle">ciclo de vida da sessão</a>.',
    },
  ],

  "display-preferences-deep-dive": [
    {
      html: "As preferências de exibição para usuários conectados controlam quais painéis aparecem na página inicial, se as leituras usam Celsius e qual cidade fornece o contexto do clima externo. Elas ficam salvas na conta, então todos os navegadores que você usa veem os mesmos padrões.",
    },
    { text: "O que você pode mudar" },
    {
      items: [
        "**Mostrar os painéis das sondas** na página inicial pública quando estiver conectado.",
        "**Mostrar o clima** ao lado das leituras internas, para ter o contexto externo.",
        "**Preferir Celsius** nos gráficos e cartões.",
        "**Tema** claro, escuro ou do sistema.",
      ],
    },
    { text: "Onde editar" },
    {
      html: 'Abra <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a>. As mudanças valem a partir do próximo carregamento da página inicial. Os rótulos das chaves das sondas e as URLs dos feeds ficam em Devices: veja <a class="text-link" href="/about/configuring-temperature-feeds">configurando feeds de temperatura</a>.',
    },
  ],

  "cold-snap-playbook": [
    {
      html: "Um alerta de congelamento só ajuda se alguém souber o que fazer em seguida. Este roteiro cobre a noite antes de uma onda de frio, o momento em que um alerta dispara e a manhã seguinte, para que o ProbeHarbor vire um ciclo de resposta, e não apenas um gráfico.",
    },
    { text: "Antes da onda de frio" },
    {
      items: [
        'Confirme se o <a class="text-link" href="/about/freeze-protection-thresholds">limite de congelamento</a> corresponde à sua zona mais fria (muitas vezes alguns graus acima do congelamento real).',
        'Ative o e-mail em <a class="text-link" href="/dashboard/alerts?tab=settings#alert-section-essentials">Alerts → When to alert</a> (além do push e, no Pro, do SMS); veja o <a class="text-link" href="/about/alert-channel-cookbook">guia de canais de alerta</a>.',
        "Ative as entradas de previsão / alertas de congelamento do NWS (EUA) para receber o aviso antes de o ar interno cair.",
        "Envie um <strong>alerta de teste</strong> em Alerts ou Devices enquanto você está acordado.",
      ],
    },
    { text: "Quando um alerta dispara" },
    {
      items: [
        "**Confirme** o alerta (“I’m on it”): os alertas repetidos param até o espaço voltar a ficar acima do seu limite, e os escalonamentos ficam em pausa se você usa playbooks.",
        "Confira a sonda mais fria e se alguma porta ficou aberta.",
        "Se você não puder responder, escale para SMS/membros da casa.",
        "Mantenha a exceção ao horário de silêncio ativada para congelamento/previsão, para que os alertas noturnos continuem chegando.",
      ],
    },
    { text: "Depois da onda de frio" },
    {
      html: 'Revise as mínimas noturnas no histórico, ajuste o limite se o aviso chegou tarde demais ou com frequência demais e leia o <a class="text-link" href="/about/temperature-probe-case-study">estudo de caso das sondas</a> para aprender sobre posicionamento. Convide a família com o <a class="text-link" href="/about/household-sharing-walkthrough">passo a passo de compartilhamento com a casa</a> para que uma única pessoa não seja a única a responder. Fique de olho no risco de degelo e goteiras com o <a class="text-link" href="/about/freeze-thaw-flood-playbook">roteiro de congelamento → degelo e inundação</a>.',
    },
    { text: "Checklist do produto" },
    {
      items: [
        "Dashboard → Alerts → When to alert (congelamento em °F + e-mail)",
        "Dashboard → Alerts → Send a test now",
        "Opcional: etapas de playbook se o alerta não for confirmado após N minutos",
        "Opcional: convites para a casa + link gratuito de compartilhamento ao vivo para a família",
        'Opcional: ative a margem de <a class="text-link" href="/about/time-to-freeze">tempo até o congelamento</a> antes de dormir ou viajar',
      ],
    },
  ],

  "alert-channel-cookbook": [
    {
      html: "O ProbeHarbor pode falar com você por e-mail, aplicativos de chat, SMS, push no navegador e webhooks. A combinação certa depende de quão alto um alerta de congelamento precisa tocar às 2 da manhã, e não de marcar todas as opções.",
    },
    { text: "Canais no Free e no Pro" },
    {
      items: [
        "**Free:** e-mail, push no navegador e no Android, Discord, Telegram, Slack, Teams, ntfy, Pushover.",
        "**Pro:** SMS, WhatsApp, webhooks de saída, playbooks temporizados.",
      ],
    },
    { text: "Padrão de configuração" },
    {
      items: [
        "Comece por <strong>Alerts → When to alert</strong>: congelamento em °F + e-mail; depois abra os canais avançados se precisar de aplicativos de chat.",
        "Preencha cada destino (e-mail, telefone, URL do webhook, ID do chat).",
        "Salve as configurações de alerta.",
        "Clique em <strong>Send test now</strong> e confirme a entrega.",
        "Adicione um segundo canal para escalonamento caso o primeiro seja ignorado.",
      ],
    },
    { text: "Canais ignorados" },
    {
      html: 'Um canal marcado com o destino vazio é ignorado quando os alertas disparam. Ao salvar, o sistema avisa quando há destinos incompletos: corrija-os antes de confiar na cobertura durante a noite. Para automações no Zapier ou no Make, veja <a class="text-link" href="/about/zapier-make-recipes">receitas para Zapier e Make</a>.',
    },
    { text: "Combinação inicial sugerida" },
    {
      items: [
        "**E-mail** para ter um registro de auditoria.",
        "**Discord ou Slack** para a casa toda ver.",
        "**SMS (Pro)** para a urgência de acordar alguém.",
        '**Push** depois de instalar o <a class="text-link" href="/about/install-pwa">PWA</a>.',
      ],
    },
  ],

  "household-sharing-walkthrough": [
    {
      html: "O risco de congelamento é um problema da casa inteira. O ProbeHarbor permite convidar pessoas por e-mail para que todos vejam as mesmas sondas e alertas sem compartilhar uma única senha, e o plano Free inclui um link de compartilhamento ao vivo para a família, para quem não quer criar conta.",
    },
    { text: "Fluxo de convite" },
    {
      items: [
        "Abra Dashboard → Household.",
        "Digite o e-mail da pessoa convidada e envie o convite.",
        "Ela cria uma conta ou entra com esse e-mail e aceita o convite.",
        "Confirme que ela aparece em Members com a função desejada.",
      ],
    },
    { text: "Link de compartilhamento ao vivo para a família" },
    {
      items: [
        'Abra <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.',
        "Crie um link <strong>family live</strong> (incluído no Free).",
        "Envie a URL para quem deve acompanhar as temperaturas ao vivo sem entrar na conta.",
        "O Pro libera escopos mais amplos (histórico/métricas) e prazos de validade para convidados.",
      ],
    },
    { text: "Funções" },
    {
      items: [
        "**Owner / editor:** altera dispositivos, alertas e compartilhamento.",
        "**Somente visualização:** acompanha os dados ao vivo e o histórico sem alterar as configurações.",
      ],
    },
    { text: "Dicas" },
    {
      html: 'Mantenha os destinos dos alertas em canais que a casa realmente acompanha. Combine o compartilhamento com o <a class="text-link" href="/about/cold-snap-playbook">roteiro para ondas de frio</a> para que a primeira pessoa acordada saiba o que fazer. Os grupos e as restrições por plano são explicados em <a class="text-link" href="/about/group-membership-model">modelo de participação em grupos</a>.',
    },
    { text: "Vários imóveis" },
    {
      html: 'Os portfólios Pro podem monitorar mais de um imóvel. Comece com um único espaço da casa, comprove que os alertas funcionam e depois expanda: veja os <a class="text-link" href="/pricing">preços</a> para conhecer os limites do portfólio.',
    },
  ],

  "esphome-shelly-recipes": [
    {
      html: "Muitas garagens já usam módulos <strong>ESPHome</strong> ou <strong>Shelly</strong> para luzes, portas e climatização. Você não precisa de um sketch personalizado de Arduino para alimentar o ProbeHarbor. Faça POST do mesmo JSON tipado <code>sensors[]</code> que a API de ingestão aceita, a partir de qualquer cliente HTTPS na sua rede local.",
    },
    { text: "Antes de escrever o YAML" },
    {
      items: [
        'Crie um <strong>dispositivo push</strong> em <a class="text-link" href="/dashboard/devices">Dashboard → Devices</a> (um clique) e copie a URL de ingestão.',
        "Envie um POST de teste (curl ou firmware): as chaves são importadas automaticamente; renomeie depois, se quiser.",
        'Mantenha o Mosquitto local se preferir: veja a <a class="text-link" href="/about/adding-devices">ponte MQTT</a> ou a <a class="text-link" href="/integrations/home-assistant">integração HACS</a> para rodar os dois em paralelo.',
      ],
    },
    { text: "Padrão no ESPHome" },
    {
      html: "Ative o componente <code>http_request</code>, leia a sua sonda DHT/BME em um intervalo e faça POST de um corpo JSON com os tipos <code>temperature</code> e <code>humidity</code>. Guarde a URL de ingestão em <code>secrets.yaml</code> e nunca faça commit da chave do dispositivo.",
    },
    {},
    {
      html: 'YAML completo com o corpo em lambda: <a class="text-link" href="https://probeharbor.dev/developers/integrations/esphome-shelly">documentação para desenvolvedores</a> · referência do payload em <a class="text-link" href="/about/ingest-and-webhooks">ingestão e webhooks</a>.',
    },
    { text: "Contato de porta Shelly" },
    {
      html: 'No Shelly Plus / Gen2, dispare um HTTP POST quando a entrada da porta da garagem mudar de estado. Use <code>kind: door</code> com <code>bool: true</code> quando aberta e <code>false</code> quando fechada. Mapeie a chave (por exemplo, <code>garage_door</code>) em Devices. Pensando em usar um Shelly H&amp;T como sensor de congelamento? Veja <a class="text-link" href="/compare/shelly">ProbeHarbor vs Shelly H&amp;T</a>.',
    },
    {},
    { text: "O que fazer com os dados de porta + temperatura" },
    {
      html: 'Combine um sensor de porta com os limites de congelamento em Dashboard → Alerts → <strong>Rules</strong>. Passo a passo: <a class="text-link" href="/about/garage-door-cold-playbook">roteiro de porta da garagem + frio</a>. Combine com o <a class="text-link" href="/about/cold-snap-playbook">roteiro para ondas de frio</a> para ter as etapas de resposta da casa.',
    },
  ],

  "garage-door-cold-playbook": [
    {
      html: "Uma porta de garagem aberta em uma noite fria pode derrubar rapidamente as leituras das sondas internas, às vezes antes que o seu limite principal de congelamento avisasse só pela temperatura. Este roteiro liga um <strong>contato de porta</strong> a uma <strong>regra de alerta combinada</strong> para que a casa receba um sinal claro para fechar a garagem.",
    },
    { text: "Opções de hardware" },
    {
      items: [
        '**Entrada de porta do Shelly**. HTTP POST ao abrir/fechar (veja <a class="text-link" href="/about/esphome-shelly-recipes">receitas para ESPHome e Shelly</a>).',
        "**Sensor binário no ESPHome**: inclua <code>door</code> no mesmo POST de ingestão da sua sonda de temperatura.",
        '**Home Assistant**: espelhe um <code>binary_sensor</code> existente pela <a class="text-link" href="/integrations/home-assistant">integração HACS</a> ou pela ponte MQTT.',
      ],
    },
    { text: "Mapeie os sensores em Devices" },
    {
      items: [
        "Confirme que pelo menos uma sonda de **temperatura** aparece em Home.",
        "Confirme que a chave da **porta** mostra Open/Closed (tipo bool).",
        "Dê nomes claros às sondas (por exemplo, “Porta da garagem”, “Porão”): as regras podem filtrar por trecho do rótulo.",
      ],
    },
    { text: "Crie uma regra combinada" },
    {
      html: 'Abra <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts</a>, expanda <strong>Rules</strong> e adicione uma regra com <strong>todas</strong> estas condições:',
    },
    {
      items: [
        "**Porta aberta**: dispara enquanto o contato indica aberto.",
        "**Temperatura abaixo do limite**: usa o seu limite de congelamento (ou defina um valor personalizado em °F para cada condição).",
        "Opcional: **porta aberta por mais de (minutos)** em vez de porta aberta instantânea: reduz o ruído das idas rápidas até o carro.",
      ],
    },
    {
      html: "Exemplo de nome: <em>Porta da garagem aberta no frio</em>. Salve as configurações de alerta e depois envie um <strong>alerta de teste</strong> na mesma página.",
    },
    { text: "Quando o alerta dispara" },
    {
      items: [
        "Confirme o alerta para que os escalonamentos fiquem em pausa se você usa playbooks.",
        "Feche a porta: as leituras costumam se recuperar em poucos minutos.",
        'Se a temperatura continuar caindo, siga o <a class="text-link" href="/about/cold-snap-playbook">roteiro para ondas de frio</a> (aquecedores, torneira pingando, SMS para a casa).',
      ],
    },
    { text: "Dicas de ajuste" },
    {
      items: [
        "Use a **duração da porta aberta** (15–30 min) se aberturas curtas não devem gerar notificação.",
        "Adicione gatilhos de **queda rápida** ou de previsão para ondas de frio regionais, sem depender só da porta.",
        'Ative o push, ou o SMS no Pro, quando o e-mail não for chamativo o bastante à noite: veja o <a class="text-link" href="/about/alert-channel-cookbook">guia de canais de alerta</a>.',
      ],
    },
  ],

  "freeze-thaw-flood-playbook": [
    {
      html: 'As ondas de frio racham conexões, e os ciclos de degelo despejam água. Os alertas de congelamento protegem os canos; os <strong>contatos de umidade</strong> pegam a inundação que vem depois. Este roteiro complementa o <a class="text-link" href="/about/cold-snap-playbook">roteiro para ondas de frio</a>: onde colocar os sensores, como o alerta automático de inundação difere das Rules e por que o modo férias ainda acorda você por causa de água.',
    },
    { text: "Onde as inundações do degelo aparecem" },
    {
      items: [
        "**Bandeja do aquecedor de água / aquecedor da garagem**: gotejamentos lentos depois de um congelamento forte ou de um alívio de pressão.",
        "**Tanques de lavanderia e de serviço**: mangueiras de entrada e refluxo do esgoto quando o gelo derrete.",
        "**Poços de drenagem e pontos baixos do porão**: água do degelo e do lençol freático depois do degelo externo.",
        "**Cavidades das paredes externas**: barragens de gelo e degelo de canos que encharcam o isolamento antes de você notar no andar de cima.",
      ],
    },
    { text: "Posicione os contatos de umidade" },
    {
      items: [
        'Use um sensor de água que consiga fazer POST de um bool <code>flood</code> (ou com nome de vazamento): veja a página do acessório <a class="text-link" href="/leak-puck">leak contact puck</a> para o padrão da lista de materiais.',
        "Coloque o sensor onde a água se acumula primeiro (bandeja, ponto mais baixo do piso), não em uma prateleira seca.",
        "Faça a ingestão por push do mesmo dispositivo ESP da sua sonda de congelamento quando o Wi‑Fi permitir, ou de um segundo dispositivo push.",
        "Confirme que a chave mostra <strong>Dry</strong> em Home antes de confiar na cobertura durante a noite.",
      ],
    },
    { text: "Inundação automática versus Rules" },
    {
      items: [
        "**Inundação automática**: com os alertas ativados, os contatos de inundação/vazamento molhados notificam sozinhos. Você não precisa de uma regra personalizada para “sensor molhado”.",
        "**Rules → flood**: use só quando quiser combinações (molhado E porta aberta, molhado E frio, filtros de duração).",
        "**Porta / movimento / energia**: esses tipos continuam precisando de Rules; eles nunca disparam automaticamente como a inundação.",
      ],
    },
    { text: "Férias e soneca continuam disparando inundação" },
    {
      html: "Uma soneca curta pausa os alertas de limite de congelamento enquanto você trabalha em uma garagem fria. O modo férias só silencia os alertas de rotina (taxa de variação, regras, bateria, resumos): <strong>os alertas de congelamento, de previsão/NWS (EUA) e de inundação continuam sendo entregues</strong>, para que uma casa vazia não deixe passar um congelamento ou um sensor molhado.",
    },
    { text: "Quando um sensor fica molhado" },
    {
      items: [
        "Confirme o alerta para que os escalonamentos do playbook fiquem em pausa, se você os usa.",
        "Feche o registro mais próximo; confira a válvula de temperatura e pressão do aquecedor de água e qualquer caminho de gotejamento de barragem de gelo.",
        'Fotografe a área molhada e exporte um pacote de sinistro a partir do histórico se precisar de provas para a seguradora: <a class="text-link" href="/claims-pack">pacote de sinistro</a>.',
        "Reposicione ou seque o sensor só depois de parar o vazamento, para não zerar o sensor enquanto a água ainda está correndo.",
      ],
    },
    { text: "Checklist do produto" },
    {
      items: [
        "Dashboard → Alerts ativado (congelamento + inundação automática)",
        "Pelo menos uma chave de inundação/vazamento mostrando Dry em Home",
        "Alerta de teste em Alerts com os sensores secos",
        "Opcional: SMS/push para a casa em eventos de umidade durante a noite",
        'Opcional: <a class="text-link" href="/about/time-to-freeze">tempo até o congelamento</a> para que a margem de congelamento e a inundação usem os mesmos canais',
      ],
    },
  ],

  "time-to-freeze": [
    {
      html: "Um alerta de limite dispara quando uma sonda já passou do seu valor de congelamento em °F. O <strong>relógio de tempo até o congelamento</strong> estima quantas horas faltam até aquele espaço chegar ao limite, com base em quanto essa zona sem aquecimento fica atrás do ar externo. Use-o depois que o kit estiver funcionando, não como guia de fiação.",
    },
    { text: "Quatro camadas de risco de frio" },
    {
      items: [
        "**Limite**: °F da sonda igual ou abaixo da sua configuração de congelamento (todos os planos).",
        "**Relógio de tempo até o congelamento**: horas restantes até o limite, considerando o atraso deste espaço em relação ao ar externo (todos os planos).",
        "**Previsão externa do Member**: avisos preditivos de congelamento a partir de dados de previsão do tempo externa.",
        "**NWS no Pro**: alertas oficiais de congelamento e frio do National Weather Service (EUA) para a sua região.",
      ],
    },
    { text: "O que o modelo de atraso usa" },
    {
      html: 'O relógio compara o histórico da sonda interna com o contexto externo e estima a velocidade com que esta garagem, porão ou oficina esfria em direção ao seu limite. Aberturas curtas da porta e oscilações do sensor podem mudar a estimativa; trate-a como uma margem, não como um cronômetro. Combine as lições de posicionamento com os <a class="text-link" href="/about/freeze-protection-thresholds">limites de congelamento</a> e o <a class="text-link" href="/about/cold-snap-playbook">roteiro para ondas de frio</a>.',
    },
    { text: "Como ativar em Alerts" },
    {
      items: [
        'Abra <a class="text-link" href="/dashboard/alerts">Dashboard → Alerts → When to alert</a>.',
        "Confirme um limite de congelamento (°F) e pelo menos um canal de entrega (e-mail no Free).",
        "Mantenha os alertas ativados para que os avisos de tempo até o congelamento possam disparar antes de a sonda cruzar o congelamento.",
        "Envie um <strong>alerta de teste</strong> enquanto estiver acordado, para que a casa confie no conjunto de canais.",
      ],
    },
    { text: "Quando agir com base na margem" },
    {
      items: [
        "**Menos de ~4 horas**: trate como um congelamento iminente: deixe as torneiras pingando, feche as portas, escale para SMS/casa.",
        "**Menos de ~12 horas**: prepare-se antes de dormir ou viajar: confira os canais e verifique a zona mais fria.",
        "**Margem maior**: um sinal útil para planejar; ainda assim, confirme que os limites correspondem à sonda mais fria perto dos canos.",
      ],
    },
    { text: "Relacionado" },
    {
      html: 'Depois de um degelo, acompanhe os contatos de umidade com o <a class="text-link" href="/about/freeze-thaw-flood-playbook">roteiro de congelamento → degelo e inundação</a>. A comparação entre as camadas de previsão e de NWS por plano está em <a class="text-link" href="/pricing">preços</a>.',
    },
  ],

  "home-assistant-notify-recipes": [
    {
      html: "O ProbeHarbor pode acordar a casa pelo Home Assistant: push no celular, TTS em uma caixa de som ou uma luz piscando, enquanto o e-mail/SMS ficam como reserva fora da rede local. Use estas receitas quando você já roda o HA na rede local.",
    },
    { text: "Opção A. Integração HACS (link de compartilhamento)" },
    {
      items: [
        'Crie um link <strong>family live</strong> ou um link de compartilhamento Pro em <a class="text-link" href="/dashboard/share/links">Dashboard → Share → Links</a>.',
        'Instale a <a class="text-link" href="/integrations/home-assistant">integração HACS do ProbeHarbor</a> e aponte-a para essa URL.',
        "Crie uma automação para <code>sensor.*_temperature</code> abaixo do seu limite de congelamento que chame <code>notify.mobile_app_…</code> ou <code>tts.speak</code>.",
      ],
    },
    { text: "Opção B: webhook de alerta de saída (Pro)" },
    {
      items: [
        "Ative o webhook de saída em Dashboard → Alerts (Pro).",
        "No HA, crie uma automação acionada por <code>webhook</code> (ou use o caminho de notificação REST do aplicativo companion do HA).",
        "Mapeie os campos JSON do ProbeHarbor (<code>title</code>, <code>body</code>, <code>kind</code>) para <code>notify</code> ou <code>tts.cloud_say</code>.",
      ],
    },
    {},
    { text: "Opção C: soneca de entrada a partir do HA" },
    {
      html: 'Quando estiver trabalhando em uma garagem fria, chame o webhook de entrada do ProbeHarbor (<code>action=snooze</code> ou <code>vacation</code>) a partir de um script do HA para pausar os alertas de limite enquanto trabalha (soneca) ou os alertas de rotina enquanto viaja (férias), sem abrir o dashboard. Guia: <a class="text-link" href="/about/ingest-and-webhooks">ingestão e webhooks</a>.',
    },
    { text: "Mantenha um canal fora da rede local" },
    {
      html: "A notificação local falha quando a rede local ou o servidor do HA está fora do ar. Mantenha o e-mail e o push do ProbeHarbor (e o SMS no Pro) ativados para que o risco de congelamento ainda chegue a um celular que não esteja no mesmo Wi‑Fi.",
    },
  ],

  "personal-weather-stations": [
    {
      html: 'Os IDs de cidade do OpenWeather servem para uma previsão regional aproximada. Se você já tem uma estação <strong>Ambient Weather</strong> ou <strong>WeatherFlow Tempest</strong> no quintal, o ProbeHarbor pode ler a temperatura/umidade externa do <em>seu</em> imóvel e usar essas coordenadas para os alertas de congelamento do NWS (EUA) e da previsão. Uma Tempest sozinha basta para avisar sobre canos congelados? Veja <a class="text-link" href="/compare/tempest">ProbeHarbor vs Tempest</a>.',
    },
    { text: "Dashboard → Settings" },
    {
      items: [
        'Abra <a class="text-link" href="/dashboard/settings">Dashboard → Settings</a> → Live display.',
        "Em <strong>Outdoor weather source</strong>, escolha Ambient ou WeatherFlow.",
        "Informe as credenciais da sua estação (veja abaixo) e salve.",
        "Confirme que o cartão de clima ao vivo mostra o nome da sua estação.",
      ],
    },
    { text: "Ambient Weather" },
    {
      items: [
        "**Endereço MAC**: aparece no painel da Ambient para a sua estação.",
        "**Chave de API**, em ambientweather.net → Account → API keys (sua chave pessoal).",
        "Operador do site: defina <code>AMBIENT_APPLICATION_KEY</code> nos secrets do Worker (chave de aplicação de desenvolvedor).",
      ],
    },
    { text: "WeatherFlow Tempest" },
    {
      items: [
        "**ID da estação**: tempestwx.com → configurações da estação.",
        "**Token de acesso pessoal**. Settings → Data Authorizations → Create token.",
        "As leituras usam a temperatura e a umidade do ar externo da sua Tempest.",
      ],
    },
    { text: "O que é atualizado automaticamente" },
    {
      html: "O cartão externo em Home, a diferença interna/externa em History, os alertas de congelamento da previsão, os avisos de congelamento do NWS e o contexto do checklist de onda de frio usam a fonte configurada. O OpenWeather continua como reserva se a busca da sua estação falhar.",
    },
    { text: "Espelhe também os dados da estação pela ingestão" },
    {
      html: 'Prefere enviar todos os sensores para o histórico do ProbeHarbor? Use as <a class="text-link" href="/about/esphome-shelly-recipes">receitas para ESPHome/Shelly</a>, o <a class="text-link" href="/nodered/mqtt-to-probeharbor.json">fluxo MQTT do Node-RED</a> ou o HACS do Home Assistant: separado do cartão de clima externo.',
    },
  ],
} satisfies AboutExpandedOverlay;
