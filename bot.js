/*  Baileys
 * npm install @whiskeysockets/baileys
 * npm install qrcode-terminal
 * npm install pino
 * npm install @hapi/boom
 */

// Importar função para criar o socket
//const { default: makeWASocket, DisconnectReason, useMultiFileAuthState } = require('@whiskeysockets/baileys');
//const { Boom } = require ('@hapi/boom');

const pino = require("pino");
const qrcode = require("qrcode-terminal");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { Console } = require("console");

const lmstudioUrl = "http://127.0.0.1:1234"; // URL LMStudio
const conversationHistory = new Map();

const KNOWNLEDGE_FOLDER = path.join(__dirname, "knowledge");

// Números autorizados
const numerosAutorizados = [
  "5516992009000",// Seu número
  "204706848743514",    // Outro número
];

console.log("Bot com LMStudio iniciando....");
console.log(
  `Configurado para responder aos números: ${numerosAutorizados.join(",")}\n`
);

// Adicionar carregamento de arquivos
function loadknowledgeBase() {
  console.log("Carregando nossa base de conhecimento");

  if (!fs.existsSync(KNOWNLEDGE_FOLDER)) {
    fs.mkdirSync(KNOWNLEDGE_FOLDER, { recursive: true });
    console.log("Pasta Criada, adicione os arquivos de conhecimento nela");
    return "";
  }

  let allContent = "";
  const files = fs.readdirSync(KNOWNLEDGE_FOLDER);

  files.forEach((file) => {
    if (file.endsWith(".txt") || file.endsWith(".json")) {
      const filePath = path.join(KNOWNLEDGE_FOLDER, file);
      const content = fs.readFileSync(filePath, "utf-8");
      allContent += `\n===${file} ===\n${content}\n`;
    }
  });
  return allContent;
}

const knowledgeContent = loadknowledgeBase();

// Conectando ao Whatsapp

async function connectToWhatsApp() {
  const {
    default: makeWASocket,
    DisconnectReason,
    useMultiFileAuthState,
  } = await import("@whiskeysockets/baileys");
  const { Boom } = await import("@hapi/boom");

  const { state, saveCreds } = await useMultiFileAuthState("auth_info_baileys");
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["Bot", "Chrome", "1.0"],
  });

  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      console.log("Escaneio o QRCODE");
      qrcode.generate(qr, { small: true });
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error instanceof Boom
          ? lastDisconnect.error.output.statusCode !==
            DisconnectReason.loggedOut
          : true;
      if (shouldReconnect) connectToWhatsApp();
    } else if (connection === "open") {
      console.log("Conectado");
      // Verificar LmStudio
      axios
        .get(`${lmstudioUrl}/v1/models`, { timeout: 5000 })
        .then(() => console.log("LMStudio online e pronto para uso!"))
        .catch(() =>
          console.log("Erro ao iniciar o LMStudio. Tente inicia-lo novamente")
        );
    }
  });

  // Verificar novas mensagens recebidas
  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;

    // Responder somente autorizados
    const numeroRemetente = from.split("@")[0];

    if (!numerosAutorizados.includes(numeroRemetente)) {
      console.log("mensagem ignorada");
      console.log(`Remetente: ${numeroRemetente}`);
      return;
    }

    const text =
      msg.message.conversation || msg.message.extendedTextMessage?.text || "";
    console.log(`mensagem ${from}: ${text}`);

    // enviar uma mensagem
    try {
      // Verifica se o LMStudio esta pronto para responder
      const isOnline = await axios
        .get(`${lmstudioUrl}/v1/models`, { timeout: 3000 })
        .then(() => true)
        .catch(() => false);

      if (!isOnline) {
        await sock.sendMessage(from, { text: "Inicie o LmStudio" });
        console.log("LMStudio off!!!");
        return;
      }
      const history = conversationHistory.get(from) || [];

      let systemMessage =
        "Você é um assistente útil que reponde em português brasileiro";

      // Adicionar arquivos ao contexto
      if (knowledgeContent) {
        systemMessage += "\n Base de Conhecimento:\n" + knowledgeContent;
        systemMessage +=
          "\nUse as informações acima para responder quando relevante";
      }

      const messagesForAi = [
        { role: "system", content: systemMessage },
        ...history,
        { role: "user", content: text },
      ];

      const response = await axios.post(
        `${lmstudioUrl}/v1/chat/completions`,
        {
          model: "local-model",
          messages: messagesForAi,
          temperature: 0.3,
          max_tokens: 300,
        },
        { timeout: 30000 }
      );

      const aiResponse = response.data.choices[0].message.content;
      history.push({ role: "user", content: text });
      history.push({ role: "assistant", content: aiResponse });

      if (history.length > 20) history.splice(0, 4);
      conversationHistory.set(from, history);

      await sock.sendMessage(from, { text: aiResponse });
      console.log(`IA: ${aiResponse}`);
    } catch (error) {
      console.error("Erro", error.message);
      await sock.sendMessage(from, {
        text: "Erro ao processar a mensagem, tente novamente",
      });
    }
  });
}
connectToWhatsApp();
