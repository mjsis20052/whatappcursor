// Script de prueba con template
import 'dotenv/config';
import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

if (!accountSid || !authToken) {
  console.error('❌ Faltan variables de entorno. Necesitas:');
  console.log('TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN');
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

console.log('📱 Enviando mensaje de prueba usando template...');
console.log('De: whatsapp:+14155238886');
console.log('Para: whatsapp:' + to);

// Enviar mensaje usando template
client.messages.create({
  from: 'whatsapp:+14155238886',
  to: `whatsapp:${to}`,
  contentSid: 'HXb5b62575e6e4ff6129ad7c8efe1f983e',
  contentVariables: '{"1":"12/1","2":"3pm"}'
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