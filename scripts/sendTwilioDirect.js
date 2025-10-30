import 'dotenv/config';
import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const whatsappFrom = process.env.TWILIO_WHATSAPP_FROM; // e.g. +14155238886

if (!accountSid || !authToken || !whatsappFrom) {
  console.error('Faltan variables de entorno. Por favor crea .env o exporta TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN y TWILIO_WHATSAPP_FROM');
  process.exit(1);
}

const client = twilio(accountSid, authToken);

const argv = process.argv.slice(2);
if (argv.length < 2) {
  console.log('Uso: node scripts/sendTwilioDirect.js "+5492245506078" "Mensaje de prueba"');
  process.exit(1);
}

const to = argv[0].startsWith('whatsapp:') ? argv[0] : `whatsapp:${argv[0]}`;
const body = argv[1];

(async () => {
  try {
    const msg = await client.messages.create({
      from: `whatsapp:${whatsappFrom.replace(/^whatsapp:/i, '')}`,
      to,
      body,
      // Si querés usar ContentSid en vez de body, descomenta y ajusta:
      // contentSid: 'HX350d429d32e64a552466cafecbe95f3c',
      // contentVariables: JSON.stringify({ '1': '12/1', '2': '3pm' }),
    });
    console.log('Mensaje enviado. SID:', msg.sid);
  } catch (err) {
    console.error('Error enviando mensaje:', err && (err.message || err));
    if (err?.code) console.error('Twilio error code:', err.code);
    process.exit(1);
  }
})();
