const express = require('express');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const puppeteer = require('puppeteer');

const app = express();
const PORT = process.env.PORT || 3000;

let qrCodeData = null;
let clientReady = false;

app.get('/', (req, res) => {
  if (clientReady) {
    return res.send('<h1>Bot online! ✅</h1>');
  }
  if (qrCodeData) {
    return res.send(`
      <h1>Escaneie o QR Code</h1>
      <img src="${qrCodeData}" />
      <script>setTimeout(() => location.reload(), 15000)</script>
    `);
  }
  res.send('<h1>Carregando... aguarde</h1><script>setTimeout(() => location.reload(), 5000)</script>');
});

app.get('/qr', async (req, res) => {
  if (!qrCodeData) return res.send('QR ainda não gerado');
  res.send(`<img src="${qrCodeData}" />`);
});

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--single-process', '--no-zygote'],
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
  }
});

client.on('qr', async (qr) => {
  console.log('QR gerado');
  qrCodeData = await qrcode.toDataURL(qr);
});

client.on('ready', () => {
  console.log('Cliente pronto!');
  clientReady = true;
  qrCodeData = null;
});

client.on('authenticated', () => {
  console.log('Autenticado!');
});

client.on('auth_failure', (msg) => {
  console.error('Falha na autenticação', msg);
});

client.on('disconnected', (reason) => {
  console.log('Desconectado', reason);
  clientReady = false;
});

client.on('message', async (msg) => {
  try {
    if (msg.hasMedia) {
      const media = await msg.downloadMedia();
      if (media && media.mimetype && media.mimetype.startsWith('image/')) {
        const sticker = new MessageMedia(media.mimetype, media.data, 'sticker.webp');
        await msg.reply(sticker, undefined, { sendMediaAsSticker: true });
      }
    }
  } catch (e) {
    console.error(e);
  }
});

client.initialize();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Rodando na porta ' + PORT));
