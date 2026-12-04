import type { CompareGuideOverlay } from "../index";

export default {
  "diy-mqtt": {
    title: "ProbeHarbor vs MQTT caseiro",
    seoTitle: "Alertas de congelamento com MQTT: Node-RED próprio ou hospedado",
    headline:
      "Alertas de congelamento com MQTT DIY: Node-RED auto-hospedado vs uma camada de alertas hospedada",
    description:
      "Usa Mosquitto e Node-RED para alertas de congelamento? O que um sistema auto-hospedado confiável exige (auth, TLS, SMS) e como repassar o MQTT a um serviço.",
    competitor: "MQTT caseiro / Node-RED",
    summary:
      "Um broker Mosquitto e o Node-RED conseguem alertar sobre congelamento na garagem, e se você já os roda com segurança talvez baste. O trabalho está nas bordas: autenticação e TLS no Mosquitto 2.0, um nó de e-mail ou Twilio e uma máquina que fique ligada. O ProbeHarbor pode cuidar da última milha: mantenha o MQTT na sua rede local e repasse as leituras por HTTPS.",
    lede: "Um sistema MQTT DIY funciona: um ESP publica no Mosquitto, o Node-RED compara a leitura com um limite e um nó de e-mail ou SMS envia o alerta. Difícil é deixá-lo confiável. Desde o Mosquitto 2.0 é preciso configurar a autenticação antes que os clientes possam conectar, e o Mosquitto avisa que, sem TLS, as senhas trafegam em texto puro. O editor do Node-RED vem desprotegido. E-mail exige o complemento node-red-node-email, SMS exige uma conta Twilio (cerca de US$ 0,0083 por mensagem nos EUA mais US$ 1,15 por mês pelo número, sem as taxas das operadoras), e a máquina que roda tudo precisa ficar ligada. O ProbeHarbor pode ser a camada externa de alertas: mantenha o MQTT local, repasse as leituras para /api/ingest/mqtt e deixe que ele envie alertas por e-mail, chat e SMS, além de um alerta de queda quando sua máquina silenciar.",
    whenProbeHarbor: [
      "Você quer alertas de congelamento e vazamento por SMS, e-mail ou push sem configurar o Twilio",
      "As pessoas da casa precisam de acesso sem VPN para o seu Raspberry Pi",
      "Você continua usando ESP/Arduino: envio por HTTPS ou ponte MQTT→HTTP",
    ],
    whenOther: [
      "Você já roda o Mosquitto com autenticação e TLS, e o Node-RED com adminAuth, e gosta de mantê-los",
      "Toda automação precisa ficar na sua rede local, sem depender da nuvem",
      "Você só precisa de e-mail, ou de poucos SMS por mês pela sua própria conta Twilio",
      "Você precisa de protocolos industriais que o ProbeHarbor não fala",
    ],
    diySteps: [
      "Mantenha seu broker e seus fluxos. Crie uma conta gratuita no ProbeHarbor e um dispositivo push em Dashboard → Devices, e copie a chave do dispositivo.",
      'Importe o <a class="text-link" href="/nodered/mqtt-to-probeharbor.json" download>fluxo do Node-RED</a> pronto ou siga a <a class="text-link" href="/about/mqtt-bridge">receita da ponte MQTT</a>. Ele assina um tópico, envia no máximo uma leitura por minuto e a publica em <code>/api/ingest/mqtt</code> com a chave do dispositivo.',
      'Se seus sensores publicam em Celsius ou com nomes de campo próprios, converta-os antes num nó de função; o <a class="text-link" href="/integrations/node-red#your-topics">guia do Node-RED</a> mostra como.',
      "Em Dashboard → Alerts, defina o limite de congelamento e ative o alerta de queda. Se o Pi, o broker ou o Node-RED pararem de repassar, o ProbeHarbor percebe o silêncio e avisa, algo que um sistema não faz por conta própria quando é ele que caiu.",
      "Mantenha as automações locais no Node-RED ou no Home Assistant; o ProbeHarbor só precisa das leituras que você repassar.",
    ],
    limitations: [
      "Os alertas dependem da sua internet e do serviço do ProbeHarbor; um sistema totalmente local continua funcionando sem internet.",
      "As leituras saem da sua rede. Se não podem sair nunca, fique auto-hospedado.",
      "O endpoint MQTT lê só o conteúdo e ignora o tópico: é a chave do dispositivo que define a qual dispositivo a leitura pertence.",
      "Alertas por SMS e webhook exigem o Pro (US$ 10 por mês), em vez de pagar a Twilio por mensagem.",
    ],
    rows: [
      {
        capability: "Manutenção do broker / servidor",
        probeharbor: "Hospedado (nenhum Mosquitto para atualizar)",
        other: "Você cuida de autenticação, TLS e atualizações",
      },
      {
        capability: "Alertas de congelamento e vazamento",
        probeharbor: "Canais integrados + contagem de horas até congelar",
        other: "Fluxo do Node-RED + nó de e-mail ou Twilio",
      },
      {
        capability: "Custo do SMS",
        probeharbor: "Incluído no Pro (US$ 10/mês)",
        other:
          "Twilio: ~US$ 0,0083 por SMS nos EUA + US$ 1,15/mês pelo número, mais taxas das operadoras",
      },
      {
        capability: "Alerta quando seu próprio sistema cai",
        probeharbor: "Sim, alerta de queda enviado da nuvem",
        other: "Exige um monitor externo separado",
      },
      {
        capability: "Ingestão a partir do ESP",
        probeharbor: "Chave de dispositivo HTTPS ou ponte MQTT",
        other: "Desenho dos tópicos MQTT",
      },
      {
        capability: "Histórico e CSV",
        probeharbor: "Nos planos pagos",
        other: "Influx/Postgres que você administra",
      },
      {
        capability: "Compartilhar com a família",
        probeharbor: "Convites da casa",
        other: "VPN ou proxy reverso",
      },
    ],
    faqs: [
      {
        question: "Posso manter o MQTT e usar o ProbeHarbor também?",
        answer:
          "Sim. Mantenha o Mosquitto ou o Home Assistant na rede local para as automações locais e encaminhe os tópicos escolhidos por HTTPS. O ProbeHarbor é a camada externa de alertas de congelamento/vazamento e histórico.",
      },
      {
        question: "Preciso operar o Twilio por conta própria?",
        answer:
          "Não. Os canais de push e chat são hospedados em todos os planos, e o SMS no Pro. Com MQTT caseiro, normalmente você mesmo configura o Twilio ou o e-mail e mantém esse sistema no ar.",
      },
      {
        question: "Onde está a receita da ponte MQTT?",
        answer:
          "Em probeharbor.dev/about/mqtt-bridge, e a integração HACS em probeharbor.dev/integrations/home-assistant.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "Mosquitto: métodos de autenticação",
        },
        {
          label: "Mosquitto: mosquitto.conf (senhas exigem TLS)",
        },
        {
          label: "Mosquitto: certificados TLS",
        },
        {
          label: "Node-RED: protegendo o editor",
        },
        {
          label: "node-red-node-email",
        },
        {
          label: "Preços de SMS da Twilio nos EUA",
        },
      ],
    },
  },
  govee: {
    title: "ProbeHarbor vs Govee",
    seoTitle: "Alternativa DIY à Govee para alertas de congelamento na garagem",
    headline: "Uma alternativa DIY à Govee para alertas de congelamento na garagem",
    description:
      "Sensores Govee são baratos, com alertas no app e sem assinatura. Uma sonda ESP32 de US$ 25 traz e-mail, SMS e alerta de queda. Custos, passos e limites.",
    summary:
      "Os sensores Govee são a opção barata e simples quando uma notificação no app basta: o H5075 Bluetooth custa US$ 27,99, sem assinatura. Uma sonda ESP32 DIY faz sentido quando você precisa de alertas fora do app, de aviso quando o sensor para de enviar ou de um sensor de vazamento na mesma conta.",
    lede: "A Govee faz termo-higrômetros baratos. O H5075, só Bluetooth, custa US$ 27,99, e modelos Wi‑Fi como o H5179, ou o R1 com seu gateway, enviam leituras quando você está fora, todos sem assinatura e com até dois anos de dados exportáveis em alguns modelos. Os alertas são notificações no app quando uma leitura sai da faixa; as páginas da Govee que consultamos não citam e-mail nem SMS. O caminho DIY é um ESP32 com uma sonda à prova d’água, cerca de US$ 25 em peças, enviando para o ProbeHarbor, que manda alertas por e-mail, apps de chat e SMS (Pro), e avisa quando a sonda fica em silêncio.",
    whenProbeHarbor: [
      "Você precisa de alertas fora do app: e-mail, apps de chat, SMS ou webhooks",
      "Você quer aviso quando o sensor para de enviar, não só quando sai da faixa",
      "Você quer sensores de vazamento e alertas de congelamento numa conta, compartilhada com a casa",
      "Você quer sondas ESP, Pico ou Arduino sob seu controle, ou várias sondas numa placa",
    ],
    whenOther: [
      "Uma notificação no app basta e você quer o sensor pronto mais barato: o H5075 custa US$ 27,99",
      "Você usa Home Assistant com cobertura Bluetooth: a integração oficial Govee Bluetooth lê muitos sensores Govee localmente",
      "Você quer até dois anos de histórico exportável sem assinatura (R1, H5179)",
      "Você prefere não montar nem gravar nada",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas.',
      'Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta), que envia seu Wi‑Fi e a chave do dispositivo pelo USB e confirma a primeira leitura.',
      "Prenda a sonda no cano mais frio da garagem e alimente a placa com uma fonte USB em um lugar seco.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda, para ser avisado também se a placa ou o Wi‑Fi pararem.",
      'Já tem sensores Govee no Home Assistant? Envie as leituras para o ProbeHarbor com <code>thermaltrace.push</code> (veja o <a class="text-link" href="/integrations/home-assistant#push">guia do Home Assistant</a>) para ter os mesmos alertas com eles.',
    ],
    limitations: [
      "A placa precisa de energia USB; os sensores Govee funcionam meses com pilhas AA ou AAA.",
      "Para um único cômodo aquecido, um sensor Govee custa mais ou menos o mesmo que placa, sonda e fonte, e não precisa montar.",
      "Alertas por SMS e webhook exigem o Pro (US$ 10 por mês).",
      "Você monta: uma placa, uma sonda e uns dez minutos com o gravador web.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "Seu próprio ESP / Pico / Arduino",
        other: "Sensores Bluetooth ou Wi‑Fi prontos",
      },
      {
        capability: "Leituras fora de casa",
        probeharbor: "Wi‑Fi direto para a internet",
        other: "Modelos Wi‑Fi (H5179) ou gateway (R1); o H5075 é só Bluetooth",
      },
      {
        capability: "Canais de alerta",
        probeharbor:
          "E-mail, push e apps de chat grátis; SMS e webhooks no Pro; estimativa do tempo até congelar",
        other: "Notificações no app fora da faixa",
      },
      {
        capability: "Aviso quando o sensor silencia",
        probeharbor: "Sim, alerta de queda",
        other: "Não informado",
      },
      {
        capability: "Preço",
        probeharbor:
          "Cerca de US$ 25 em peças por sonda; plano Free, Member US$ 4/mês, Pro US$ 10/mês",
        other: "H5075 US$ 27,99; R1 anunciado a US$ 49,99; sem assinatura",
      },
      {
        capability: "Exportação de dados",
        probeharbor: "CSV (Member+) e API (Pro)",
        other: "Exportação pelo app; 2 anos de dados guardados em alguns modelos",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Integração HACS oficial + envio a partir do HA",
        other: "Integração oficial Govee Bluetooth (local)",
      },
    ],
    faqs: [
      {
        question: "Vale a pena uma sonda DIY em vez de um sensor Govee?",
        answer:
          "Para um cômodo aquecido, geralmente não: um sensor Govee é barato e não precisa montar. A sonda DIY compensa quando você precisa de alertas fora do app, de aviso quando o sensor para de enviar, de um sensor de vazamento na mesma conta ou de várias sondas numa placa.",
      },
      {
        question: "Os sensores Govee avisam quando você está fora?",
        answer:
          "Sim com um modelo Wi‑Fi como o H5179, ou por um gateway como o do R1. O H5075, só Bluetooth, precisa do celular no alcance. Os alertas são notificações no app; as páginas da Govee que consultamos não citam e-mail nem SMS.",
      },
      {
        question: "Os sensores Govee funcionam com o Home Assistant?",
        answer:
          "Sim. A integração oficial Govee Bluetooth do Home Assistant lê muitos modelos localmente, incluindo o H5075 e o H5179. A partir dela você pode enviar as leituras para o ProbeHarbor com o serviço thermaltrace.push, se quiser os alertas dele.",
      },
      {
        question: "Qual tem melhores canais de alerta de congelamento?",
        answer:
          "O ProbeHarbor: e-mail, push e apps de chat em todos os planos, SMS e webhooks no Pro, alerta de queda e estimativa do tempo até congelar. A Govee envia notificações no app.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "Termômetro inteligente GoveeLife R1 (gateway + sensor)",
        },
        {
          label: "Termo-higrômetro Wi‑Fi Govee (H5179)",
        },
        {
          label: "Termo-higrômetro Bluetooth Govee (H5075)",
        },
        {
          label: "Home Assistant: integração Govee Bluetooth",
        },
      ],
    },
  },
  tempest: {
    title: "ProbeHarbor vs Tempest",
    seoTitle: "Estação Tempest vs uma sonda DIY contra congelamento de canos",
    headline: "Estação meteorológica Tempest vs uma sonda DIY interna contra congelamento",
    description:
      "Uma Tempest mede o tempo no quintal, não a garagem onde os canos congelam. Combine com uma sonda ESP32 de US$ 25: o que cada uma vê, passos e limites.",
    summary:
      "A Tempest brilha no tempo do quintal: vento, chuva, raios e temperatura externa, sem assinatura. O risco de congelamento dos canos fica dentro. Uma sonda ESP32 de US$ 25 na garagem, no porão ou na oficina vigia o encanamento; use as duas.",
    lede: "Uma Tempest num mastro informa ar externo, vento, chuva e raios, sem assinatura e com um fluxo UDP local que o Home Assistant consegue ler. Os canos congelam onde está a água, geralmente uma garagem, um porão ou uma oficina que a estação nunca vê: os dados da Tempest têm uma única temperatura do ar, e ela é externa. A resposta DIY é um ESP32 com uma sonda à prova d’água junto ao encanamento, cerca de US$ 25 em peças, enviando para o ProbeHarbor. Fique com a Tempest para o tempo.",
    whenProbeHarbor: [
      "Você precisa da temperatura de espaços internos ou sem aquecimento para avaliar o risco nos canos",
      "Os alertas devem disparar pela temperatura do espaço, não só pela do ar externo",
      "Você já tem ou quer sensores caseiros no Wi-Fi",
    ],
    whenOther: [
      "Você quer uma estação meteorológica externa solar: vento, chuva, raios e previsões, sem assinatura",
      "Você quer dados meteorológicos locais no Home Assistant (o hub da Tempest transmite UDP na sua rede)",
      "Você não tem canos num espaço sem aquecimento",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas.',
      'Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta), que envia seu Wi‑Fi e a chave do dispositivo pelo USB e confirma a primeira leitura.',
      "Coloque a sonda no cano mais frio da garagem ou do porão, não do lado de fora: a Tempest já cobre o quintal.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda. A partir do Member, o aviso de congelamento previsto usa a previsão da sua região para avisar antes de o frio chegar.",
      'Usa Home Assistant? A integração WeatherFlow lê a Tempest localmente; envie a temperatura externa ao ProbeHarbor com <code>thermaltrace.push</code> (veja o <a class="text-link" href="/integrations/home-assistant#push">guia do Home Assistant</a>) para vê-la ao lado da sonda.',
    ],
    limitations: [
      "Uma sonda DIY não é estação meteorológica: sem vento, chuva ou raios.",
      "A placa precisa de energia USB; a Tempest é solar.",
      "Alertas por SMS e webhook exigem o Pro (US$ 10 por mês).",
      "Você monta: uma placa, uma sonda e uns dez minutos com o gravador web.",
    ],
    rows: [
      {
        capability: "Função principal",
        probeharbor: "Monitoramento de congelamento / espaços internos",
        other: "Clima externo",
      },
      {
        capability: "Local da sonda",
        probeharbor: "Garagem, porão, armário",
        other: "Telhado / quintal",
      },
      {
        capability: "Alertas de congelamento nos canos",
        probeharbor: "Diretos + relógio de horas até congelar",
        other: "Só deduzidos do ar externo",
      },
      { capability: "Envio de ESP caseiro", probeharbor: "Sim", other: "Não se aplica" },
      {
        capability: "Um complementa o outro?",
        probeharbor: "Sim, use os dois",
        other: "Sim: contexto externo",
      },
    ],
    faqs: [
      {
        question: "A Tempest substitui uma sonda de congelamento interna?",
        answer:
          "Não. A Tempest mede o clima externo do quintal. O risco de cano congelado está dentro de casa (garagem, porão, oficina). Use a Tempest para o contexto externo e o ProbeHarbor para a sonda ao lado do encanamento.",
      },
      {
        question: "Posso usar a Tempest e o ProbeHarbor juntos?",
        answer:
          "Sim. Muitas casas mantêm a Tempest para o clima e o ProbeHarbor para alertas de temperatura do espaço onde a água realmente fica.",
      },
      {
        question: "Só o ar externo basta para detectar congelamento na garagem?",
        answer:
          "Não de forma confiável. A garagem reage ao ar externo com atraso e pode congelar enquanto o quintal parece mais ameno, ou continuar mais quente enquanto a temperatura lá fora despenca. Coloque uma sonda no espaço.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "API UDP da Tempest (campos de dados)",
        },
        {
          label: "Perguntas frequentes da Tempest (energia solar, hub)",
        },
        {
          label: "Home Assistant: integração WeatherFlow",
        },
      ],
    },
  },
  nest: {
    title: "ProbeHarbor vs termostato Nest",
    seoTitle: "Alertas de congelamento do Nest vs uma sonda DIY na garagem",
    headline: "Temperatura de segurança do Nest vs uma sonda DIY contra congelamento na garagem",
    description:
      "A temperatura de segurança do Nest protege a casa aquecida. Para uma garagem sem aquecimento, monte uma sonda ESP32 de US$ 25. Cobertura, passos e limites.",
    summary:
      "A temperatura de segurança de aquecimento do Nest, ativada de fábrica, liga o aquecimento e avisa seu celular quando a casa esfria demais. Ela não vigia uma garagem que fica abaixo de zero. Uma sonda ESP32 de US$ 25 vigia, e se você usa Home Assistant pode mostrar a leitura do seu Nest ao lado.",
    lede: "Um termostato Nest já protege a parte aquecida da casa. A temperatura de segurança de aquecimento vem ativada de fábrica: quando a casa esfria até ela, o Nest liga o aquecimento, mesmo com o termostato em Desligado, e envia uma notificação ao seu celular. O que ele não vigia é uma garagem, um porão sem aquecimento ou uma oficina. Os sensores de temperatura Nest são especificados para 0 °C a 40 °C e só para ambientes internos, e o Google informa que a notificação não é enviada enquanto o Wi‑Fi está fora. A resposta DIY é um ESP32 com uma sonda à prova d’água no cano da garagem, cerca de US$ 25 em peças, enviando para o ProbeHarbor. Mantenha a temperatura de segurança ativada de qualquer forma: é ela que liga o aquecimento.",
    whenProbeHarbor: [
      "Você tem uma garagem, porão ou oficina fora da área aquecida, onde o Nest não tem sensor especificado para isso",
      "Você quer um alerta vindo do próprio cano, por e-mail, apps de chat ou SMS, não só uma notificação no celular",
      "Você quer saber quando a sonda para de enviar, mesmo com o Wi‑Fi de casa fora",
      "Você já tem o Nest no Home Assistant e quer a leitura dele ao lado da sonda da garagem",
    ],
    whenOther: [
      "Todos os seus canos estão dentro da casa aquecida: a temperatura de segurança já liga o aquecimento e avisa seu celular, sem custo extra",
      "O cômodo que você quer vigiar fica acima de zero e a até uns 15 metros do termostato, então um sensor de temperatura Nest dá conta",
      "Uma notificação no celular basta e você não precisa de alertas por e-mail, chat ou SMS",
      "Você quer algo que ligue o aquecimento, não só um alarme",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas. Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta).',
      "Prenda a sonda no cano mais frio da garagem ou do porão e alimente a placa com uma fonte USB em um lugar seco.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda. Ele é enviado pelos servidores do ProbeHarbor quando a sonda para de informar, então chega ao seu celular mesmo com o Wi‑Fi de casa fora.",
      'Para ver a casa ao lado da garagem, adicione o Nest ao Home Assistant com a integração Nest (você mesmo se registra no Google Device Access: taxa única de US$ 5). Depois envie a temperatura do termostato ao ProbeHarbor com <code>thermaltrace.push</code> e escolha-a como referência interna em Dashboard → Devices → Thermostat; o <a class="text-link" href="/integrations/home-assistant#indoor-temperature">guia do Home Assistant</a> traz o YAML. Ela aparece em Overview e History; os alertas de congelamento não a incluem.',
      "Deixe a temperatura de segurança de aquecimento do Nest ativada. O ProbeHarbor só alerta; quem liga o aquecimento é o Nest.",
    ],
    limitations: [
      "O ProbeHarbor não liga o aquecimento. Ele avisa; o Nest age.",
      "Ver a leitura do Nest exige o Home Assistant e seu próprio registro no Google Device Access (US$ 5, uma vez).",
      "Alertas por SMS estão no Pro. Os alertas da sonda por e-mail e apps de chat são grátis.",
      "A placa precisa de energia USB. Se faltar luz ela para de informar; o ProbeHarbor envia o alerta de queda, mas não há leituras até a energia voltar, a não ser que você use uma bateria USB.",
      "Você monta e posiciona a sonda; um Nest é instalado uma vez.",
    ],
    rows: [
      {
        capability: "Função principal",
        probeharbor: "Alertas de congelamento e vazamento para qualquer espaço",
        other: "Controle de aquecimento e refrigeração da casa",
      },
      {
        capability: "Alerta de temperatura baixa",
        probeharbor: "Seu limite, por e-mail, push ou apps de chat; SMS no Pro",
        other: "Temperatura de segurança: liga o aquecimento e avisa o celular; ativada de fábrica",
      },
      {
        capability: "Garagem sem aquecimento abaixo de zero",
        probeharbor: "Sonda à prova d’água especificada de −55 °C a 125 °C",
        other: "Sensor de temperatura Nest: 0–40 °C, só ambientes internos",
      },
      {
        capability: "Alerta com o Wi‑Fi de casa fora",
        probeharbor: "Alerta de queda enviado da nuvem quando a sonda silencia",
        other: "Não; o Google informa que a notificação não é enviada",
      },
      {
        capability: "Liga o aquecimento",
        probeharbor: "Não",
        other: "Sim, mesmo em Desligado",
      },
      {
        capability: "Detecção de vazamento",
        probeharbor: "Sim, sensores de vazamento",
        other: "Não informado",
      },
      {
        capability: "Leitura da casa ao lado da sonda",
        probeharbor: "Pelo Home Assistant, em Overview e History",
        other: "N/A",
      },
      {
        capability: "API para desenvolvedores",
        probeharbor: "Ingestão HTTP em todos os planos; chaves de API no Pro",
        other: "Device Access: US$ 5 uma vez; sensores não expostos",
      },
    ],
    faqs: [
      {
        question: "Um termostato Nest envia alertas de congelamento?",
        answer:
          "Sim, para a casa. A temperatura de segurança de aquecimento vem ativada de fábrica: quando a casa esfria até ela, o Nest liga o aquecimento, mesmo em Desligado, e envia uma notificação ao seu celular. Ela mede onde estão o termostato ou um sensor de temperatura Nest, não uma garagem sem aquecimento.",
      },
      {
        question: "Posso colocar um sensor de temperatura Nest na garagem?",
        answer:
          "O Google especifica o sensor para 0 °C a 40 °C e só para ambientes internos, com alcance Bluetooth de uns 15 metros, então uma garagem que congela fica fora da especificação. Além disso, com um sensor ativo o Nest aquece a casa pela temperatura desse sensor, e não é isso que você quer de uma garagem.",
      },
      {
        question: "O Nest me avisa se o Wi‑Fi cair?",
        answer:
          "O Google informa que, se o Wi‑Fi estiver fora quando a temperatura de segurança for atingida, você não recebe a notificação, embora o termostato continue aquecendo. O alerta de queda do ProbeHarbor é enviado pelos servidores dele quando uma sonda para de informar, então chega ao seu celular pelos dados móveis.",
      },
      {
        question: "O ProbeHarbor mostra a leitura do meu Nest?",
        answer:
          "Pelo Home Assistant. Adicione o Nest ao Home Assistant (você mesmo se registra no Google Device Access, US$ 5 uma vez), envie a temperatura do termostato com o serviço thermaltrace.push e escolha-a como referência interna. Ela aparece em Overview e History ao lado da sonda da garagem; os alertas de congelamento não a incluem.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "Google Nest: temperaturas de segurança",
        },
        {
          label: "Google Home: configurações de notificação do Nest",
        },
        {
          label: "Google Home: sensor de temperatura Nest",
        },
        {
          label: "Especificações do sensor de temperatura Nest",
        },
        {
          label: "Device Access: dispositivos compatíveis",
        },
        {
          label: "Device Access: taxa de registro",
        },
      ],
    },
  },
  ecobee: {
    title: "ProbeHarbor vs termostato Ecobee",
    seoTitle: "Alertas de frio do ecobee vs uma sonda DIY na garagem",
    headline:
      "Alertas de temperatura baixa do ecobee vs uma sonda DIY contra congelamento na garagem",
    description:
      "O ecobee alerta sobre frio na casa e nos cômodos com SmartSensor. Para uma garagem sem aquecimento, monte uma sonda ESP32 de US$ 25. Passos e limites.",
    summary:
      "Os termostatos ecobee têm um alerta de temperatura baixa, e os SmartSensors levam as leituras a outros cômodos internos a até 18 metros. Nenhum foi feito para uma garagem que congela. Uma sonda ESP32 de US$ 25 foi, e se você usa Home Assistant pode mostrar a leitura do ecobee ao lado.",
    lede: "Um ecobee cobre a casa melhor do que muita gente imagina. As configurações incluem um alerta de temperatura baixa com o limite que você escolher, e a ecobee diz que o app avisa sobre quedas bruscas de temperatura que podem congelar ou estourar canos. Os SmartSensors acrescentam leituras de temperatura e presença em outros cômodos, a até 18 metros, por rádio de 915 MHz. Mas são só para ambientes internos, e a ecobee não publica uma faixa de operação para espaços frios. Para uma garagem separada, um porão ou uma oficina que fica abaixo de zero, a resposta DIY é um ESP32 com uma sonda à prova d’água no cano, cerca de US$ 25 em peças, enviando para o ProbeHarbor.",
    whenProbeHarbor: [
      "Você tem uma garagem separada, porão ou oficina que fica abaixo de zero, onde os SmartSensors não são especificados para funcionar",
      "Você quer a leitura no cano, não a do ar de um cômodo",
      "Você quer alertas por e-mail, apps de chat ou SMS, e também um alerta quando a sonda para de enviar",
      "Você quer sensores de vazamento e alertas de congelamento na mesma conta",
    ],
    whenOther: [
      "Você quer um alerta de temperatura baixa para a própria casa: o alerta de temperatura baixa do ecobee cobre isso",
      "Os cômodos que preocupam são aquecidos e ficam a até 18 metros do termostato, então os SmartSensors dão conta, com detecção de presença de brinde",
      "Você já usa o ecobee Smart Security com sensores de porta e quer tudo em um app (planos a partir de US$ 5 por mês)",
      "Você quer algo que controle o aquecimento, não só um alarme",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas. Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta).',
      "Prenda a sonda no cano mais frio da garagem ou do porão: o trabalho que os SmartSensors, só para ambientes internos, não fazem.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda, enviado pelos servidores do ProbeHarbor quando a sonda para de informar.",
      'Para ver a casa ao lado da garagem, adicione o ecobee ao Home Assistant; a integração ecobee entra com sua conta ecobee.com, sem chave de desenvolvedor. Depois envie a temperatura do termostato com <code>thermaltrace.push</code> e escolha-a como referência interna em Dashboard → Devices → Thermostat; o <a class="text-link" href="/integrations/home-assistant#indoor-temperature">guia do Home Assistant</a> traz o YAML. Ela aparece em Overview e History; os alertas de congelamento não a incluem.',
      "Mantenha ativado o alerta de temperatura baixa do próprio ecobee para a casa.",
    ],
    limitations: [
      "O ProbeHarbor não controla o aquecimento; o ecobee controla.",
      "Ver a leitura do ecobee exige o Home Assistant, e ela aparece em Overview e History, não nos alertas de congelamento.",
      "O ProbeHarbor mostra uma única leitura de referência interna, não cada SmartSensor.",
      "A placa precisa de energia USB. Se faltar luz ela para de informar; o ProbeHarbor envia o alerta de queda, mas não há leituras até a energia voltar, a não ser que você use uma bateria USB.",
      "Você monta e posiciona a sonda; os SmartSensors pareiam com o termostato direto da caixa.",
    ],
    rows: [
      {
        capability: "Função principal",
        probeharbor: "Alertas de congelamento e vazamento para qualquer espaço",
        other: "Controle de aquecimento e refrigeração da casa",
      },
      {
        capability: "Alerta de temperatura baixa",
        probeharbor: "Seu limite, por e-mail, push ou apps de chat; SMS no Pro",
        other: "Alerta de temperatura baixa configurável; o app avisa sobre quedas bruscas",
      },
      {
        capability: "Sensores remotos",
        probeharbor: "Sondas à prova d’água de −55 °C a 125 °C, onde houver Wi‑Fi",
        other: "SmartSensor: 915 MHz, até 18 m, só ambientes internos",
      },
      {
        capability: "Detecção de presença",
        probeharbor: "Não",
        other: "Sim, nos SmartSensors",
      },
      {
        capability: "Controla o aquecimento",
        probeharbor: "Não",
        other: "Sim",
      },
      {
        capability: "Detecção de vazamento",
        probeharbor: "Sim, sensores de vazamento",
        other: "Não informado",
      },
      {
        capability: "Leitura da casa ao lado da sonda",
        probeharbor: "Pelo Home Assistant, em Overview e History",
        other: "N/A",
      },
      {
        capability: "API para desenvolvedores",
        probeharbor: "Ingestão HTTP em todos os planos; chaves de API no Pro",
        other: "Não aceita novos cadastros de desenvolvedores",
      },
    ],
    faqs: [
      {
        question: "Um ecobee envia alertas de congelamento?",
        answer:
          "Para a casa, sim. As configurações do ecobee incluem um alerta de temperatura baixa com o limite que você definir, e a ecobee diz que o app avisa sobre quedas bruscas de temperatura que podem congelar canos. Ele não enxerga uma garagem sem aquecimento sem um sensor lá, e os SmartSensors são só para ambientes internos.",
      },
      {
        question: "Posso colocar um SmartSensor do ecobee na garagem?",
        answer:
          "A ecobee diz que os SmartSensors são só para ambientes internos e devem ficar a até 18 metros do termostato. Ela publica uma faixa de armazenamento (−35 °C a 45 °C), mas não de operação, então uma garagem que congela fica fora do que a ecobee documenta.",
      },
      {
        question: "O ProbeHarbor mostra a leitura do meu ecobee?",
        answer:
          "Pelo Home Assistant. A integração ecobee entra com sua conta ecobee.com (sem chave de desenvolvedor desde o Home Assistant 2026.3); envie a leitura com o serviço thermaltrace.push e escolha-a como referência interna. Ela aparece em Overview e History ao lado da sonda da garagem; os alertas de congelamento não a incluem.",
      },
      {
        question: "Devo trocar meu ecobee pelo ProbeHarbor?",
        answer:
          "Não. O ecobee controla o aquecimento e vigia a casa; o ProbeHarbor vigia o espaço sem aquecimento. Use os dois.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "ecobee SmartSensor (alcance, rádio, alertas)",
        },
        {
          label: "API do ecobee: configurações do termostato (alerta de temperatura baixa)",
        },
        {
          label: "Desenvolvedores ecobee (status de cadastro)",
        },
        {
          label: "Planos ecobee Smart Security",
        },
        {
          label: "Home Assistant: integração ecobee",
        },
      ],
    },
  },
  tempstick: {
    title: "ProbeHarbor vs TempStick",
    seoTitle: "Alternativa DIY ao Temp Stick: alarme de congelamento ESP32",
    headline: "Uma alternativa DIY ao Temp Stick: monte um alarme de congelamento com ESP32",
    description:
      "Alarme de congelamento tipo Temp Stick com ESP32 e sonda de US$ 25, ou o Temp Stick de US$ 149. Passos, custos, limites e quem deve comprar.",
    summary:
      "Se você consegue ligar uma placa e usar um gravador no navegador, um ESP32 com uma sonda à prova d’água faz o trabalho do Temp Stick por cerca de US$ 25 em peças por ponto. Se não, ou se quer SMS grátis sem configurar nada, compre o Temp Stick.",
    lede: "O Temp Stick vende sensores Wi‑Fi prontos: US$ 149 o modelo padrão ou cerca de US$ 199 o PRO com sonda de braçadeira para cano, com alertas grátis por SMS, e-mail e app e sem assinatura. O caminho DIY é um ESP32 com um DS18B20 à prova d’água (cerca de US$ 25 em peças), instalado pelo navegador, que envia para o ProbeHarbor, e o ProbeHarbor manda os alertas: e-mail e apps de chat no plano gratuito, SMS no Pro. Vale a pena se você quer várias sondas, um sensor de vazamento ou leituras no Home Assistant. Para um único sensor com SMS grátis, o Temp Stick é mais simples.",
    whenProbeHarbor: [
      "Você quer sondas em vários pontos (canos, lado da porta, porão) sem comprar um sensor de US$ 149 ou mais para cada um",
      "Você quer contatos de vazamento molhado/seco e alertas de congelamento na mesma conta",
      "Você já usa Home Assistant, ESPHome ou MQTT e quer que as leituras circulem nos dois sentidos",
      "Você quer avisos de congelamento pela previsão, uma estimativa do tempo até congelar ou software cujo código-fonte você pode inspecionar",
    ],
    whenOther: [
      "Você quer um sensor pronto, sem fiação, gravação ou configuração além do Wi‑Fi",
      "Não há tomada onde o sensor vai ficar: o Temp Stick funciona um ano ou mais com duas pilhas AA de lítio",
      "Você quer alertas por SMS grátis e sem assinatura",
      "Você quer alertas de perda de Wi‑Fi, e de queda de energia no PRO, sem configurar nada",
    ],
    diySteps: [
      'Compre uma placa ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total. A página do <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas.',
      "Ligue a sonda: alimentação no 3,3 V, terra no GND e dados no GPIO 4, com o resistor entre dados e 3,3 V.",
      'Crie uma conta gratuita e um dispositivo push em Dashboard → Devices. Depois instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta), que envia seu Wi‑Fi e a chave do dispositivo pelo USB e confirma a primeira leitura.',
      "Prenda a ponta da sonda no trecho de cano mais frio, sob o isolamento se houver, e deixe a placa em um lugar mais seco e menos frio que a sonda.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda, para ser avisado também se a placa ou o Wi‑Fi pararem.",
    ],
    limitations: [
      "Você monta: uma placa, uma sonda, uma fonte USB e uns dez minutos com o gravador web. Um Temp Stick funciona assim que sai da caixa.",
      "A placa precisa de energia USB. Um Temp Stick funciona com pilhas onde não há tomada.",
      "Alertas por SMS exigem o Pro (US$ 10 por mês); os do Temp Stick são grátis.",
      "Se faltar energia, uma placa alimentada por USB fica em silêncio junto. O ProbeHarbor avisa do silêncio, mas você precisa de uma bateria USB ou nobreak para continuar recebendo leituras.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Sensor pronto a pilha ou na tomada",
      },
      {
        capability: "Custo inicial",
        probeharbor: "Cerca de US$ 25 em peças por sonda",
        other: "US$ 149 o padrão; cerca de US$ 199 o PRO com braçadeira para cano",
      },
      {
        capability: "Custo recorrente",
        probeharbor: "Plano Free; Member US$ 4/mês; Pro US$ 10/mês para SMS",
        other: "Nenhum",
      },
      {
        capability: "Sonda presa ao cano",
        probeharbor: "Sim (DS18B20 à prova d’água no cano)",
        other: "Sim no PRO (braçadeira)",
      },
      {
        capability: "Contatos de vazamento / inundação",
        probeharbor: "Sim, alertam automaticamente quando molham",
        other: "Não consta no modelo com braçadeira",
      },
      {
        capability: "Canais de alerta",
        probeharbor: "E-mail, push e apps de chat grátis; SMS e webhooks no Pro",
        other: "SMS, e-mail e app, tudo grátis",
      },
      {
        capability: "Compartilhamento e dados",
        probeharbor: "Convites para a casa, CSV (Member+), API (Pro)",
        other: "Até 10 contatos de alerta, exportação CSV, API pública",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Integração HACS oficial + envio a partir do HA",
        other: "Pela API deles",
      },
      {
        capability: "Avisos pela previsão",
        probeharbor: "Previsão de congelamento (Member+), alertas do NWS (Pro, EUA)",
        other: "Não consta; alertas por limite",
      },
    ],
    faqs: [
      {
        question: "O Temp Stick é mais fácil de configurar que o ProbeHarbor?",
        answer:
          "Sim. Um Temp Stick entra no Wi‑Fi e funciona pelo app. O ProbeHarbor precisa de um ESP32 ou placa parecida gravada com um sketch pré-preenchido, ou de um Home Assistant, ESPHome ou MQTT que você já tenha.",
      },
      {
        question: "Qual é mais barato?",
        answer:
          "Para um sensor com SMS, o Temp Stick: US$ 149–209 uma única vez contra cerca de US$ 25 em peças mais US$ 100/ano do ProbeHarbor Pro. Para várias zonas ou alertas só por e-mail, o ProbeHarbor: três sondas custam cerca de US$ 75 em peças e o plano Free inclui alertas por e-mail, contra US$ 447 ou mais por três Temp Sticks.",
      },
      {
        question: "O Temp Stick cobra assinatura?",
        answer:
          "Não. A Temp Stick diz que o monitoramento, o registro de dados e os alertas por SMS, e-mail e app são grátis durante toda a vida útil do sensor.",
      },
      {
        question: "O ProbeHarbor consegue monitorar uma casa de campo vazia como um Temp Stick?",
        answer:
          "Sim, se a casa tiver Wi‑Fi e energia para um ESP32. Coloque uma sonda à prova d’água no cano mais frio, adicione um contato de vazamento se quiser e escolha alertas por e-mail (grátis) ou SMS (Pro).",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        { label: "Sensor Wi‑Fi Temp Stick (US$ 149)" },
        { label: "Temp Stick PRO com braçadeira para cano" },
        { label: "Perguntas frequentes da Temp Stick (taxas, contatos, exportação, API)" },
      ],
    },
  },
  yolink: {
    title: "ProbeHarbor vs YoLink",
    seoTitle: "Alternativa DIY ao YoLink para alertas de congelamento em canos",
    headline: "Uma alternativa DIY ao YoLink para alertas de congelamento em canos",
    description:
      "O kit com hub do YoLink (US$ 59,99) é barato e pronto, mas o sensor de ambiente só vai a −10 °C. Compare com uma sonda ESP32 de US$ 25: custos, passos, limites.",
    summary:
      "O YoLink é a opção mais barata e simples em sensores prontos: um kit com hub e sensor custa US$ 59,99, e o rádio do hub alcança construções anexas. Mas o sensor de ambiente YS8003 é especificado só até −10 °C, então para um cano num espaço que congela você precisa da sonda YS8004 do YoLink ou de uma sonda ESP32 DIY.",
    lede: "O YoLink vende um kit inicial, o hub YS1603 mais um sensor YS8003, por US$ 59,99, e o rádio do hub alcança até 400 metros em campo aberto, bom para garagens separadas e anexos. Mas atenção ao modelo: o YoLink especifica o YS8003 para −10 °C a 50 °C, em ambientes internos e secos. Para espaços que congelam ele vende o YS8004, com sonda com fio de −40 °C a 105 °C, por US$ 35,49. Alertas push e por e-mail são grátis; o SMS é limitado sem um plano pago. O caminho DIY é um ESP32 com uma sonda à prova d’água no cano, cerca de US$ 25 em peças, enviando direto para o ProbeHarbor sem hub.",
    whenProbeHarbor: [
      "Você quer uma sonda no cano e nenhum hub proprietário: a placa envia direto para a internet",
      "Você já usa Home Assistant, ESPHome ou MQTT e quer mais um destino, não outro hub",
      "Você quer software com código-fonte disponível e uma API HTTP para a qual qualquer placa possa enviar",
      "Você quer avisos de congelamento pela previsão e uma estimativa do tempo até congelar, além dos alertas por limite",
    ],
    whenOther: [
      "Você quer sensores a pilha prontos, sem fiação nem gravação, e um hub não incomoda",
      "O espaço fica longe do seu Wi‑Fi: o rádio do hub YoLink alcança até 400 metros em campo aberto",
      "Você quer os outros dispositivos YoLink (sensores de vazamento, válvulas, sirenes) num só app, com integração nativa no Home Assistant",
      "Não há tomada onde o sensor vai ficar",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas.',
      'Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta). A placa entra no seu Wi‑Fi e envia direto para o ProbeHarbor, sem hub.',
      "Prenda a sonda no cano mais frio e alimente a placa com uma fonte USB em um lugar seco. Uma placa pode levar várias sondas no mesmo fio.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda, para ser avisado também se a placa ou o Wi‑Fi pararem.",
    ],
    limitations: [
      "Os sensores YoLink funcionam com pilhas, e o rádio do hub alcança anexos onde talvez seu Wi‑Fi não chegue. O ESP32 precisa de energia USB e de Wi‑Fi onde estiver.",
      "Um kit YoLink pronto se configura mais rápido do que montar uma sonda.",
      "Para um sensor de ambiente barato num espaço aquecido, um YS8003 de US$ 21,99 custa menos do que montar um.",
      "Alertas por SMS e webhook exigem o Pro (US$ 10 por mês).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Sensores a pilha prontos; exige hub YoLink",
      },
      {
        capability: "Custo inicial",
        probeharbor: "Cerca de US$ 25 em peças por sonda",
        other: "Kit com hub e sensor US$ 59,99; sensor com sonda YS8004 US$ 35,49",
      },
      {
        capability: "Custo recorrente",
        probeharbor: "Plano Free; Member US$ 4/mês; Pro US$ 10/mês para SMS",
        other: "Push e e-mail grátis; SMS limitado sem plano pago",
      },
      {
        capability: "Faixa de temperatura",
        probeharbor: "Sonda DS18B20: −55 °C a 125 °C",
        other: "YS8003: −10 °C a 50 °C, interno; sonda YS8004: −40 °C a 105 °C",
      },
      {
        capability: "Sonda presa ao cano",
        probeharbor: "Sim (DS18B20 à prova d’água no cano)",
        other: "Sim, com o YS8004 (cabo de 1 m)",
      },
      {
        capability: "Distância do roteador",
        probeharbor: "Precisa de Wi‑Fi ou Ethernet na placa",
        other: "Rádio do hub até 400 m em campo aberto",
      },
      {
        capability: "Canais de alerta",
        probeharbor: "E-mail, push e apps de chat grátis; SMS e webhooks no Pro",
        other: "Push e e-mail; SMS limitado ou pago",
      },
      {
        capability: "Exportação de dados",
        probeharbor: "CSV (Member+), API (Pro)",
        other: "Exportação pelo app",
      },
      {
        capability: "Home Assistant",
        probeharbor: "Integração HACS oficial + envio a partir do HA",
        other: "Integração nativa (push pela nuvem)",
      },
    ],
    faqs: [
      {
        question: "O YoLink é mais barato que o ProbeHarbor?",
        answer:
          "Em sensores prontos, geralmente sim. O kit com hub e sensor custa US$ 59,99 e cada YS8003 extra, US$ 21,99. Uma sonda do ProbeHarbor custa cerca de US$ 25 em peças e o plano Free inclui alertas por e-mail, mas você monta, e o SMS exige o Pro.",
      },
      {
        question: "O YoLink precisa de hub?",
        answer:
          "Sim. Os sensores YoLink falam com um hub YoLink, que se conecta à sua rede. Os dispositivos do ProbeHarbor enviam direto para a internet por Wi‑Fi, Ethernet ou rede celular, sem hub.",
      },
      {
        question: "Os sensores YoLink funcionam numa garagem sem aquecimento?",
        answer:
          "Depende do modelo. O YoLink especifica o YS8003 para −10 °C a 50 °C, em ambientes internos e secos, então uma garagem mais fria fica fora da faixa. O YS8004 tem sonda com fio de −40 °C a 105 °C e é o que o YoLink indica para freezers.",
      },
      {
        question: "Por que montar uma sonda ProbeHarbor em vez de comprar YoLink?",
        answer:
          "Mais pela abertura do que pelo hardware: sem hub proprietário, várias sondas numa placa, sensores de vazamento na mesma conta e software com código-fonte disponível que aceita leituras de qualquer dispositivo capaz de enviar uma requisição HTTPS.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "Guia de sensores de temperatura YoLink (preços do kit e dos modelos)",
        },
        {
          label: "Suporte do YoLink YS8003 (manuais)",
        },
        {
          label: "YoLink e Home Assistant",
        },
      ],
    },
  },
  sensorpush: {
    title: "ProbeHarbor vs SensorPush",
    seoTitle: "Alternativa DIY ao SensorPush: sonda Wi‑Fi sem gateway",
    headline: "Uma alternativa DIY ao SensorPush para alertas de congelamento a distância",
    description:
      "O SensorPush exige o gateway G2 de US$ 79,99 para alertas fora de casa. Uma sonda ESP32 de US$ 25 envia sozinha por Wi‑Fi. Custos, passos e limites.",
    summary:
      "A SensorPush faz sensores Bluetooth pequenos e precisos sem mensalidade, mas os alertas fora de casa exigem o G2 Wi‑Fi Gateway de US$ 79,99. Uma sonda ESP32 DIY envia sozinha por Wi‑Fi por cerca de US$ 25 em peças; você monta, e o SMS exige o ProbeHarbor Pro.",
    lede: "Os sensores SensorPush são compactos e precisos: o HT1 custa US$ 54,95 e o HT.w resistente à água US$ 69,99, ambos especificados de −40 °C a 60 °C (−40 °F a 140 °F) com um ano ou mais numa bateria de botão. Eles usam Bluetooth, então você precisa do celular no alcance ou do G2 Wi‑Fi Gateway de US$ 79,99, que acrescenta acesso pela nuvem, alertas por e-mail e uma API sem mensalidade. O caminho DIY começa pelo outro lado: um ESP32 com uma sonda à prova d’água, cerca de US$ 25 em peças, envia sozinho por Wi‑Fi para o ProbeHarbor, onde os alertas por e-mail e chat são grátis e o SMS fica no Pro.",
    whenProbeHarbor: [
      "Você quer alertas remotos sem comprar um gateway",
      "Você quer uma sonda à prova d’água no cano, ou várias sondas numa só placa",
      "Você quer alertas por SMS, app de chat ou webhook, ou um contato de vazamento na mesma conta",
      "Você usa Home Assistant, ESPHome ou MQTT e quer que as leituras cheguem lá",
    ],
    whenOther: [
      "Você quer um sensor pequeno e pronto que dure um ano ou mais com uma bateria de botão, sem tomada",
      "Você quer temperatura e umidade do ar bem precisas (±0,3 °C típico no HT1) para charutos, instrumentos ou vinho",
      "Você terá vários sensores numa mesma área e não se importa de comprar um gateway de US$ 79,99, sem mensalidade",
      "Você costuma estar em casa, então o alcance Bluetooth do celular basta",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas. Acrescente um DHT22 se também quiser umidade.',
      'Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta). Ele envia seu Wi‑Fi e a chave do dispositivo pelo USB, então a placa envia para a internet sem gateway.',
      "Prenda a sonda no cano mais frio e alimente a placa com uma fonte USB em um lugar seco.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda, para ser avisado também se a placa ou o Wi‑Fi pararem.",
    ],
    limitations: [
      "Um DS18B20 tem precisão de cerca de ±0,5 °C; o HT1 é melhor para temperatura do ar, e a sonda não mede umidade sem um DHT22.",
      "A placa precisa de energia USB; os sensores SensorPush funcionam com bateria de botão onde não há tomada.",
      "Alertas por SMS e webhook exigem o Pro (US$ 10 por mês).",
      "Você monta: uma placa, uma sonda e uns dez minutos com o gravador web.",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Sensor Bluetooth pronto",
      },
      {
        capability: "Custo inicial",
        probeharbor: "Cerca de US$ 25 em peças por sonda",
        other: "US$ 54,95 (HT1) ou US$ 69,99 (HT.w) por sensor",
      },
      {
        capability: "Alertas fora de casa",
        probeharbor: "Sim, os sensores enviam pelo Wi‑Fi",
        other: "Exige o G2 Wi‑Fi Gateway (US$ 79,99)",
      },
      {
        capability: "Custo recorrente",
        probeharbor: "Plano Free; Member US$ 4/mês; Pro US$ 10/mês para SMS",
        other: "Nenhum; a nuvem do gateway não tem mensalidade",
      },
      {
        capability: "Indicado para espaços abaixo de zero",
        probeharbor: "Sim (sonda DS18B20: −55 °C a 125 °C (−67 °F a 257 °F))",
        other: "Sim (−40 °C a 60 °C (−40 °F a 140 °F))",
      },
      {
        capability: "Canais de alerta",
        probeharbor: "E-mail, push e apps de chat grátis; SMS e webhooks no Pro",
        other: "No app e por e-mail; SMS não consta",
      },
      {
        capability: "Alimentação",
        probeharbor: "USB na placa",
        other: "Bateria: mais de 1 ano (HT1), mais de 2 anos (HT.w)",
      },
      {
        capability: "API",
        probeharbor: "Envio HTTP em todos os planos; chaves de API no Pro",
        other: "API para a nuvem do gateway",
      },
    ],
    faqs: [
      {
        question: "A SensorPush funciona sem o gateway?",
        answer:
          "Sim, por Bluetooth quando o celular está no alcance (a SensorPush indica cerca de 100 metros (325 pés) em linha de visada). Para ver leituras ou receber alertas quando você está fora, é preciso o G2 Wi‑Fi Gateway.",
      },
      {
        question: "A SensorPush cobra assinatura?",
        answer:
          "Não. A SensorPush diz que o serviço de nuvem incluído com o G2 Wi‑Fi Gateway não tem mensalidade.",
      },
      {
        question: "O que custa menos para alertas remotos de congelamento?",
        answer:
          "Para um sensor com alertas remotos, a SensorPush custa US$ 134,94 (HT1 mais gateway) uma única vez. Uma sonda do ProbeHarbor custa cerca de US$ 25 em peças com alertas por e-mail grátis, ou US$ 100 a mais por ano se você quiser SMS no Pro. Cada sensor SensorPush extra custa US$ 54,95; cada sonda extra do ProbeHarbor, cerca de US$ 25, ou menos se dividirem a mesma placa.",
      },
      {
        question: "A SensorPush é mais precisa?",
        answer:
          "Para a temperatura do ar, sim: a SensorPush indica ±0,3 °C (±0,5 °F) típico para o HT1, contra cerca de ±0,5 °C (±1 °F) de um DS18B20. Para um alarme de congelamento qualquer um dos dois sobra, já que o limite de alerta deve ficar alguns graus acima de 0 °C (32 °F) de qualquer forma.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        { label: "Sensor SensorPush HT1 (US$ 54,95)" },
        { label: "Sensor resistente à água SensorPush HT.w (US$ 69,99)" },
        { label: "SensorPush G2 Wi‑Fi Gateway (US$ 79,99; nuvem, alertas, API)" },
      ],
    },
  },
  shelly: {
    title: "ProbeHarbor vs Shelly H&T",
    seoTitle: "Shelly H&T numa garagem que congela? Monte uma sonda DIY",
    headline: "Shelly H&T Gen3 vs uma sonda DIY contra congelamento para espaços sem aquecimento",
    description:
      "A Shelly especifica o H&T Gen3 para 0–40 °C, então ele não serve para garagem que congela. Uma sonda ESP32 de US$ 25 no cano serve. Cobertura, passos e limites.",
    summary:
      "O Shelly H&T Gen3 é um sensor Wi‑Fi de ambiente bem-feito, com tela e-paper, MQTT e webhooks, mas a Shelly o especifica para 0 °C a 40 °C, o que o descarta para espaços que congelam de verdade. Um ESP32 DIY com uma sonda especificada bem abaixo de zero, no cano, foi feito para isso.",
    lede: "O Shelly H&T Gen3 dura cerca de um ano com quatro pilhas AA ou funciona por USB‑C, mostra temperatura e umidade numa tela e-paper e fala Wi‑Fi, MQTT e webhooks; o Shelly Cloud pode enviar notificações push e por e-mail quando ele fica offline ou as pilhas enfraquecem. É um bom sensor para um cômodo aquecido. Mas a Shelly informa uma faixa de operação de 0 °C a 40 °C e 30–70% de umidade, então uma garagem ou porão sem aquecimento numa onda de frio fica fora da especificação. A resposta DIY é um ESP32 com uma sonda DS18B20 à prova d’água, especificada até −55 °C, no cano, enviando para o ProbeHarbor. Os Shelly dos cômodos aquecidos podem continuar enviando ao ProbeHarbor pelo Home Assistant.",
    whenProbeHarbor: [
      "O espaço pode ficar abaixo de 0 °C (32 °F), fora da faixa especificada do Shelly H&T",
      "Você quer a leitura no cano, sob o isolamento, não a do ar do cômodo",
      "Você quer alertas de congelamento, vazamento e sensor offline, e um aviso pela previsão, sem criar automações",
      "Você quer que as pessoas da casa recebam os alertas por convites para a casa",
    ],
    whenOther: [
      "Você monitora um cômodo aquecido: porão, área de serviço ou espaço da casa",
      "Você quer um sensor a pilha pronto, com tela e sem fiação",
      "Você já usa Home Assistant ou MQTT e vai escrever a automação de temperatura",
      "As notificações de offline e pilha fraca do Shelly Cloud bastam",
    ],
    diySteps: [
      'Compre um ESP32, uma sonda DS18B20 à prova d’água e um resistor de 4,7 kΩ, cerca de US$ 25 no total; o <a class="text-link" href="/about/esp32-freeze-kit">kit ESP32 contra congelamento</a> lista as peças exatas.',
      'Instale o firmware pelo Chrome ou Edge com o <a class="text-link" href="/flash">gravador web</a> (beta), que envia seu Wi‑Fi e a chave do dispositivo pelo USB e confirma a primeira leitura.',
      "Prenda a sonda no cano mais frio, sob o isolamento se houver, e deixe a placa em um lugar mais seco e menos frio que a sonda.",
      "Em Dashboard → Alerts, defina um limite de congelamento entre 34 °F e 38 °F (1–3 °C) e ative o alerta de queda, para ser avisado também se a placa ou o Wi‑Fi pararem.",
      'Mantenha seus Shelly H&T nos cômodos aquecidos. A integração Shelly do Home Assistant os lê localmente, e o <code>thermaltrace.push</code> pode enviar essas leituras ao ProbeHarbor (veja o <a class="text-link" href="/integrations/home-assistant#push">guia do Home Assistant</a>).',
    ],
    limitations: [
      "Não há tela no sensor: a sonda é lida no app ou no painel.",
      "A placa precisa de energia USB; o H&T dura cerca de um ano com pilhas AA.",
      "Sem umidade a não ser que você acrescente um DHT22; o H&T mede as duas.",
      "Alertas por SMS e webhook exigem o Pro (US$ 10 por mês).",
    ],
    rows: [
      {
        capability: "Hardware",
        probeharbor: "DIY: ESP32 / Pico / Arduino + DS18B20 ou DHT22",
        other: "Sensor Wi‑Fi pronto com tela e-paper",
      },
      {
        capability: "Temperatura de operação",
        probeharbor: "Sonda DS18B20: −55 °C a 125 °C",
        other: "0 °C a 40 °C",
      },
      {
        capability: "Sonda presa ao cano",
        probeharbor: "Sim (DS18B20 à prova d’água no cano)",
        other: "Não; mede o ar no próprio aparelho",
      },
      {
        capability: "Alimentação",
        probeharbor: "USB na placa",
        other: "4 pilhas AA (cerca de 1 ano) ou USB‑C",
      },
      {
        capability: "Alertas",
        probeharbor:
          "Limite de congelamento por e-mail, push e apps de chat; SMS no Pro; alerta de queda",
        other:
          "Shelly Cloud: push ou e-mail para offline e pilha fraca; limites de temperatura via Actions",
      },
      {
        capability: "Integrações locais",
        probeharbor: "Home Assistant (HACS), ESPHome, ponte MQTT",
        other: "MQTT e webhooks (ações de URL); integração com Home Assistant",
      },
      {
        capability: "Sensores de vazamento / inundação",
        probeharbor: "Sim, alertam automaticamente ao molhar",
        other: "Não neste aparelho",
      },
    ],
    faqs: [
      {
        question: "Dá para usar um Shelly H&T numa garagem sem aquecimento?",
        answer:
          "A Shelly informa para o H&T Gen3 uma temperatura de operação de 0 °C a 40 °C. Uma garagem que fica abaixo de zero está fora dessa faixa, então ele não é a ferramenta certa para um alarme de congelamento ali.",
      },
      {
        question: "O Shelly H&T envia alertas de temperatura?",
        answer:
          "O Shelly Cloud tem opções de push e e-mail para offline, pilha fraca e problemas no aparelho. Alertas de temperatura alta ou baixa são configurados como uma Action que chama um endereço web quando um limite é cruzado, e a Shelly observa que as Actions exigem conexão com a internet.",
      },
      {
        question: "Um dispositivo Shelly pode enviar leituras ao ProbeHarbor?",
        answer:
          "Sim. O caminho mais simples para um H&T é o Home Assistant, cuja integração Shelly o lê localmente, e depois o serviço thermaltrace.push. O guia de receitas ESPHome e Shelly em probeharbor.dev/about/esphome-shelly-recipes explica o envio direto a partir de módulos Shelly Plus e Gen2.",
      },
    ],
    sources: {
      checkedOn: "dezembro de 2026",
      links: [
        {
          label: "Especificações do Shelly H&T Gen3 (base de conhecimento da Shelly)",
        },
        {
          label: "Notificações e ações do Shelly H&T Gen3",
        },
        {
          label: "Home Assistant: integração Shelly",
        },
        {
          label: "Especificações técnicas do DS18B20 à prova d’água (Adafruit)",
        },
      ],
    },
  },
} satisfies CompareGuideOverlay;
