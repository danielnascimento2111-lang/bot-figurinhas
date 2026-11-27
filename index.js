const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const app = express();
app.get('/', (req,res)=>res.send('Bot online!'));
app.listen(process.env.PORT || 3000);

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { args: ['--no-sandbox','--disable-setuid-sandbox'] }
});

client.on('qr', qr => { qrcode.generate(qr, {small:true}); console.log('QR GERADO - veja nos Logs do Render'); });
client.on('ready', ()=> console.log('BOT PRONTO!'));
client.on('auth_failure', m=> console.log('FALHA AUTH', m));

client.on('message', async msg => {
  try{
    const texto = (msg.body || '').toLowerCase();
    if(texto === '!menu' || texto === '!ajuda'){
      return msg.reply('🤖 *BOT FIGURINHAS*\n\nManda uma foto/video com a legenda *!fig* que eu viro figurinha!\n\nOu responde uma foto com *!fig*');
    }
    const isFig = texto.includes('!fig') || texto.includes('!sticker');
    let mediaMsg = null;
    if(msg.hasMedia && isFig) mediaMsg = msg;
    if(!mediaMsg && isFig && msg.hasQuotedMsg){
      const quoted = await msg.getQuotedMessage();
      if(quoted.hasMedia) mediaMsg = quoted;
    }
    if(!mediaMsg) return;
    const media = await mediaMsg.downloadMedia();
    if(!media) return msg.reply('Não consegui baixar essa mídia, tenta de novo.');
    await msg.reply(media, undefined, { sendMediaAsSticker: true, stickerAuthor: 'Bot Figurinhas', stickerName: 'Fig' });
  }catch(e){ console.log(e); }
});

client.initialize();
