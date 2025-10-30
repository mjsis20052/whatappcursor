// Script de prueba directo con Twilio SDK
import 'dotenv/config';
import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const from = process.env.TWILIO_WHATSAPP_FROM?.replace(/^whatsapp:/, '');

if (!accountSid || !authToken || !from) {
  console.error('❌ Faltan variables de entorno. Necesitas:');
  console.log('TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM');
  process.exit(1);
}

// Crear cliente
const client = twilio(accountSid, authToken);

// Número destino (el que pasarás como argumento)
const to = process.argv[2]?.replace(/^whatsapp:/, '');
if (!to) {
  console.error('❌ Debes pasar el número destino como argumento');
  console.log('Ejemplo: node test-twilio.js +5492245506078');
  process.exit(1);
}

console.log('📱 Enviando mensaje de prueba...');
console.log('De:', from);
console.log('Para:', to);

// Enviar mensaje
client.messages.create({
  from: `whatsapp:${from}`,
  to: `whatsapp:${to}`,
  body: '🤖 Mensaje de prueba desde script directo'
})
.then(message => {
  console.log('✅ Mensaje enviado!');
  console.log('SID:', message.sid);
  console.log('Status:', message.status);
})
.catch(error => {
  console.error('❌ Error al enviar:', error.message);
  if (error.code) console.log('Código de error:', error.code);
  if (error.moreInfo) console.log('Más info:', error.moreInfo);
});