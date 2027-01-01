import type { HardwareRecipeOverlay } from "..";

const flash = { label: "Gravador web" };
const checker = { label: "Verificador de payload" };

export default {
  "esp32-ds18b20": {
    title: "Sonda anticongelamento para a garagem",
    hardware: "Placa de desenvolvimento ESP32 + sonda à prova d’água DS18B20 + resistor de 4,7 kΩ",
    path: "Gravador web (sem código)",
    notes:
      "Dados no GPIO 4 e resistor entre dados e 3,3 V. Prenda a sonda no cano, não no ar. Várias sondas podem compartilhar o mesmo fio.",
    links: [flash, { label: "Kit anticongelamento ESP32" }],
  },
  "esp32-dht22": {
    title: "Temperatura + umidade",
    hardware: "Placa de desenvolvimento ESP32 + módulo DHT22 (AM2302)",
    path: "Gravador web (sem código)",
    notes:
      "Mesmo GPIO 4 do DS18B20. Monte longe da placa: o ESP32 aquece um sensor que fica ao lado dele. Um DHT11 também é detectado, mas não foi testado em hardware e mede com menos precisão.",
    links: [flash, { label: "Ligação do DHT22" }],
  },
  "esp32-bme280": {
    title: "Temperatura, umidade + pressão",
    hardware: "Placa de desenvolvimento ESP32 + BME280 via I²C",
    path: "Gravador web (sem código)",
    notes:
      "Detectado automaticamente na inicialização: SDA no GPIO 21, SCL no GPIO 22, mais 3,3 V e GND. Também informa a pressão do ar. Um BMP280 parece igual, mas não mede umidade, então confira o anúncio.",
    links: [flash],
  },
  "esp32-sht31": {
    title: "Temperatura + umidade via I²C",
    hardware: "Placa de desenvolvimento ESP32 + SHT31 via I²C",
    path: "Gravador web (sem código)",
    notes:
      "Detectado automaticamente na inicialização: SDA no GPIO 21, SCL no GPIO 22, mais 3,3 V e GND. Mede só temperatura e umidade, sem pressão.",
    links: [flash],
  },
  "esp32-i2c": {
    title: "Outros sensores de ar I²C",
    hardware: "ESP32 + AHT20 via I²C",
    path: "Gravador web (sem código)",
    notes:
      "Detectado automaticamente na inicialização. Testado em um ESP32-S3 (SDA 8, SCL 9) e em um ESP32 clássico, ligado como o BME280 e o SHT31 (SDA 21, SCL 22).",
    links: [flash],
  },
  "esp32-door": {
    title: "Contato de porta",
    hardware: "Placa de desenvolvimento ESP32 + interruptor magnético (reed)",
    path: "Gravador web, opção de extras",
    notes:
      "Ative Porta nos extras do gravador. Em um ESP32 clássico, o reed switch vai do GPIO 26 ao GND; sem o ímã, ele indica Aberta. Monte o ímã na porta e o interruptor no batente.",
    links: [flash],
  },
  "esp32-leak": {
    title: "Contato de vazamento",
    hardware: "ESP32 + um módulo sensor de água LM393 ou dois fios desencapados",
    path: "Gravador web, opção de extras",
    notes:
      "Ative Vazamento nos extras do gravador. Em um ESP32 clássico, o contato vai do GPIO 27 ao GND. Um contato molhado dispara um alerta de vazamento sem nenhuma outra configuração.",
    links: [flash],
  },
  "esp32-battery": {
    title: "Sonda a bateria",
    hardware: "ESP32 com uma LiPo por um divisor de tensão 1:1 (GPIO 35 em um ESP32 clássico)",
    path: "Gravador web, opção de extras",
    notes:
      "Informa a porcentagem da bateria para que Devices avise antes que ela acabe. No Wi-Fi, conte com semanas, não meses.",
    links: [flash],
  },
  "esp32-s3": {
    title: "Placas ESP32-S3",
    hardware: "Placa de desenvolvimento ESP32-S3",
    path: "Gravador web (sem código)",
    notes:
      "Testado em hardware com um AHT20 em SDA 8, SCL 9. As configurações vão por qualquer uma das portas USB (firmware 1.2.4 ou mais recente). Um DS18B20 ou DHT22 vai no GPIO 4, como em um ESP32 clássico.",
    links: [flash],
  },
  "esp32-c3": {
    title: "Placas ESP32-C3",
    hardware: "Placa de desenvolvimento ESP32-C3",
    path: "Gravador web (sem código)",
    notes:
      "Testado em hardware com um DHT22 no GPIO 4. As configurações vão por qualquer uma das portas USB (firmware 1.2.5 ou mais recente).",
    links: [flash],
  },
  "esp32-s3-cam": {
    title: "Placa com câmera ESP32-S3-CAM",
    hardware: "ESP32-S3-CAM com 16 MB de flash, 8 MB de PSRAM e câmera OV3660",
    path: "Compilar o firmware com PlatformIO",
    notes:
      "Requer o plano Pro. Mostra vídeo ao vivo na sua rede doméstica, protegido por uma senha que você define. Você também pode tirar uma foto pelo painel, até 50 por dia, guardadas por 30 dias, ou gravar um clipe de cerca de 5 segundos sem som, até 10 por dia. Ela também pode enviar uma foto quando algo se mexe (desligado até você ativar; lâmpadas e sombras podem acionar). A imagem ao vivo não funciona fora de casa. A visualização ao vivo e um sensor SHT31 foram testados em uma placa FORIOT; os outros sensores nesta placa ainda não foram testados em hardware. Os passos estão em firmware/README.md, no nosso repositório do GitHub.",
    links: [{ label: "Planos" }],
  },
  "home-assistant": {
    title: "Sensores que já estão no Home Assistant",
    hardware: "Qualquer sensor Zigbee, Z-Wave ou Wi-Fi que o Home Assistant enxergue",
    path: "Integração HACS",
    notes:
      "Uma automação envia os estados das entidades para o ProbeHarbor, então os alertas chegam até você mesmo se o Home Assistant ou a energia cair. Exige um pouco de YAML.",
    links: [{ label: "Home Assistant" }, { label: "Receitas de notificação" }],
  },
  "esphome-shelly": {
    title: "Dispositivos ESPHome ou Shelly",
    hardware: "Firmware ESPHome, ou um Shelly H&T / Flood",
    path: "http_request / webhook",
    notes:
      "Aponte a ação HTTP do dispositivo para a sua URL de ingestão. Copie o trecho de ESPHome na página do seu dispositivo.",
    links: [{ label: "Receitas para ESPHome e Shelly" }, checker],
  },
  mqtt: {
    title: "Um feed MQTT",
    hardware: "Qualquer coisa que já publique em um broker MQTT",
    path: "Ponte MQTT ou Node-RED",
    notes:
      "Encaminhe os tópicos para o endpoint de ingestão. Confira uma mensagem no verificador de payload antes de montar o fluxo.",
    links: [{ label: "Ponte MQTT" }, { label: "Node-RED" }, checker],
  },
  arduino: {
    title: "Sketches de Arduino",
    hardware: "Arduino com Ethernet/Wi-Fi, ESP8266 ou ESP32 no Arduino IDE",
    path: "Sketch de Arduino que envia JSON",
    notes: "Comece de um sketch de exemplo e troque a chave e os pinos.",
    links: [{ label: "Sketches de Arduino" }, checker],
  },
  "pico-w": {
    title: "Raspberry Pi Pico W",
    hardware: "Pico W + DS18B20 ou DHT22, MicroPython",
    path: "Script MicroPython",
    notes: "Um script curto lê o sensor e envia JSON pelo Wi-Fi.",
    links: [{ label: "Guia do Pico W" }, checker],
  },
  "https-feed": {
    title: "Seu próprio feed JSON via HTTPS",
    hardware: "Um servidor, script ou dispositivo que já disponibiliza leituras em JSON",
    path: "Feed consultado (nós buscamos)",
    notes: "Adicione a URL em Devices → Pull feeds; nós consultamos periodicamente.",
    links: [{ label: "Feeds em Python" }, { label: "Adicionar dispositivos" }],
  },
  cellular: {
    title: "Sem Wi-Fi no local",
    hardware: "Placa com modem celular (ex.: SIM7000 / LTE-M)",
    path: "POST pela rede celular",
    notes:
      "Para chalés e construções anexas sem Wi-Fi. O plano de dados e a alimentação são as partes difíceis.",
    links: [{ label: "Ingestão celular" }, checker],
  },
} satisfies HardwareRecipeOverlay;
