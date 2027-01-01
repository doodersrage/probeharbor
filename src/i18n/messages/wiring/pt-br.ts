import type { WiringMessages } from "./en";

const messages: WiringMessages = {
  title: "Diagramas de ligação para sondas ESP32",
  description:
    "Veja em qual pino vai cada sensor na sua placa ESP32, ESP32-S3 ou ESP32-C3: DS18B20, DHT22, sensores I²C, contatos de vazamento e porta, e bateria.",
  breadcrumbHome: "Início",
  breadcrumb: "Diagramas de ligação",
  kicker: "Hardware",
  heading: "Qual fio vai onde?",
  lede: "Escolha sua placa e o que você vai conectar. Estes são os pinos que o firmware do ProbeHarbor usa.",
  flashCta: "Gravar um ESP32",
  hardwareCta: "O que posso conectar?",
  chooseBoard: "Sua placa",
  choosePart: "O que você vai conectar",
  boardOnly: "Só a placa",
  wiringTitle: "{part} na {board}",
  pinoutTitle: "{board}: os pinos que o ProbeHarbor usa",
  testedNote:
    "Testado com este chip e estes números de pino. As posições vêm do layout publicado da placa; confira com os nomes impressos na sua.",
  labelsOnly:
    "A posição dos pinos não aparece porque as placas vendidas com este nome variam. Encontre cada pino pelo nome impresso ao lado dele.",
  cameraNote:
    "Experimental: a câmera e um sensor SHT31 foram testados em uma placa, mas os outros sensores nestes pinos ainda não. Este layout vem da foto de um vendedor (FORIOT); outras placas com este nome podem ser diferentes.",
  undersideNote:
    "O desenho mostra a placa vista de cima, mas os nomes dos pinos podem estar impressos só na parte de baixo. Ao virar a placa, a esquerda e a direita se invertem. Outras versões, como a SuperMini Plus, podem ter um layout diferente.",
  colPart: "Fio ou pino",
  colUse: "Para quê",
  colPin: "Pino da placa",
  whereLeft: "Lado esquerdo, nº {n} de cima para baixo",
  whereRight: "Lado direito, nº {n} de cima para baixo",
  whereLabel: "Pelo nome impresso",
  roles: {
    "3V3": "3,3 V",
    GND: "Terra",
    data: "Dados",
    sda: "I²C SDA",
    scl: "I²C SCL",
    leak: "Vazamento",
    door: "Porta",
    battery: "Bateria",
  },
  pins: {
    red: "vermelho",
    yellow: "amarelo",
    black: "preto",
    wire1: "fio 1",
    wire2: "fio 2",
  },
  parts: {
    ds18b20: {
      name: "Sonda DS18B20",
      notes: [
        "Coloque o resistor de 4,7 kΩ entre os fios amarelo e vermelho. Sem ele, a sonda não é encontrada.",
        "Até 4 sondas podem dividir estes três fios, com um só resistor.",
        "As cores podem variar conforme o vendedor; confira o anúncio.",
      ],
    },
    dht22: {
      name: "DHT22 ou DHT11",
      notes: [
        "Módulos em uma plaquinha costumam já ter o resistor; nesse caso, não coloque outro.",
        "A ordem dos pinos varia de módulo para módulo. Siga os nomes impressos no seu.",
        "Um DHT11 também é detectado, mas ainda não testamos nenhum.",
      ],
    },
    i2c: {
      name: "Sensor I²C (BME280, SHT31, AHT20)",
      notes: [
        "É encontrado automaticamente ao ligar. Reinicie a placa depois de conectá-lo.",
        "VIN pode estar impresso como VCC. A ordem dos pinos varia de módulo para módulo.",
        "Use fios curtos, com menos de 1 m, mais ou menos.",
      ],
    },
    "leak-module": {
      name: "Módulo sensor de vazamento (LM393)",
      notes: [
        "Use 3,3 V, nunca 5 V, para que a saída seja segura para a placa.",
        "Marque Vazamento ao gravar. Gire o ajuste até uma gota de água indicar Molhado e confira se depois volta a Seco.",
      ],
    },
    "leak-wires": {
      name: "Contato de vazamento (dois fios desencapados)",
      notes: [
        "Dois parafusos ou hastes de inox a cerca de 5 mm. Qualquer um pode ir em qualquer um dos dois pinos.",
        "Marque Vazamento ao gravar e teste com a sua própria água.",
      ],
    },
    door: {
      name: "Sensor de porta (reed)",
      notes: [
        "Qualquer fio pode ir em qualquer um dos dois pinos. O ímã vai na porta.",
        "Marque Porta ao gravar. Com o ímã longe, indica Aberta.",
      ],
    },
    battery: {
      name: "Nível da bateria",
      notes: [
        "Só para uma célula de lítio de 3,7 V. Os dois resistores de 100 kΩ dividem a tensão pela metade; ligar direto pode danificar a placa.",
        "Isto só mede a bateria. Não alimenta a placa.",
        "Marque Bateria ao gravar.",
      ],
    },
  },
  supportsTitle: "O que você pode conectar à {board}",
  supportsLede:
    "O firmware consegue ler tudo isto ao mesmo tempo, mas DS18B20 e DHT22 dividem um pino:",
  supports: {
    ds18b20: "até 4 em um único pino.",
    dht22: "um, no lugar das sondas DS18B20. Eles usam o mesmo pino.",
    i2c: "um. Se houver vários conectados, só o primeiro encontrado é lido.",
    "leak-module": "um, seja um módulo ou dois fios desencapados.",
    door: "um.",
    battery: "uma célula de lítio, só o nível.",
  },
  sharesPower:
    "Esta placa tem só um pino para cada um destes: {pins}. Para conectar vários sensores, junte os fios correspondentes, por exemplo em uma protoboard ou com um conector de alavanca.",
  otherPins:
    "Um sensor em qualquer outro pino não é lido. Os pinos são definidos no firmware; para usar outros, você precisa alterá-los lá e compilar por conta própria.",
  takenTitle: "Pinos que devem ficar livres",
  colTaken: "Por quê",
  taken: {
    camera: { short: "câmera", long: "A câmera usa estes pinos o tempo todo." },
    memory: {
      short: "memória",
      long: "Ligados à memória da placa. Um fio aqui pode impedir que ela ligue.",
    },
    sd: {
      short: "cartão SD",
      long: "O slot do cartão SD, em placas deste modelo. O ProbeHarbor não usa o cartão.",
    },
    led: { short: "LED", long: "O LED colorido, em placas deste modelo." },
    startup: {
      short: "inicialização",
      long: "Lidos quando a placa liga; um fio aqui pode impedir que ela ligue. O pino 0 também é o botão Boot: mantê-lo no terra por 5 segundos apaga o Wi-Fi e a chave do dispositivo.",
    },
    usb: { short: "USB", long: "A conexão USB da placa." },
    serial: {
      short: "serial",
      long: "A porta serial, usada para gravar o firmware e ver mensagens.",
    },
  },
  beforeTitle: "Antes de ligar a energia",
  before: [
    "Desconecte o cabo USB enquanto faz as ligações.",
    "Os desenhos mostram a placa vista de cima, com o conector USB embaixo.",
    "As placas marcam os pinos de formas diferentes: GPIO 4 pode aparecer como 4, D4, IO4 ou G4.",
    "Clones podem ter outra disposição. Se um nome na sua placa não bater com o desenho, confie no nome impresso.",
    "Pinos com o mesmo nome são equivalentes: qualquer GND serve.",
  ],
  feather: "Placas Adafruit Feather: quais pinos usar",
  source: "De onde vem a disposição dos pinos da {board}",
  diagramLink: "Ver o diagrama de ligação",
};

export default messages;
