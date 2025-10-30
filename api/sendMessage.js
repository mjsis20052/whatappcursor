export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  // Manejo básico por si el body llega como string (Vercel Node sin parseo JSON)
  let payloadBody = req.body;
  if (typeof payloadBody === 'string') {
    try {
      payloadBody = JSON.parse(payloadBody);
    } catch {}
  }

  const { to, body, contentSid, contentVariables } = payloadBody || {};

  if (!to || !(body || contentSid)) {
    return res.status(400).json({
      success: false,
      error: 'Parámetros requeridos: to y (body o contentSid)'
    });
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  let whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !whatsappFrom) {
    return res.status(500).json({
      success: false,
      error: 'Faltan variables de entorno de Twilio'
    });
  }

  // Normalizar números sin el prefijo para reconstruirlos correctamente
  whatsappFrom = String(whatsappFrom).trim().replace(/^whatsapp:/, '');
  const normalizedTo = String(to).trim().replace(/^whatsapp:/, '');

  const payload = {
    from: `whatsapp:${whatsappFrom}`,
    to: `whatsapp:${normalizedTo}`,
    ...(body ? { body } : {}),
    ...(contentSid ? { contentSid } : {}),
  };

  if (typeof contentVariables !== 'undefined') {
    let vars = contentVariables;
    if (typeof vars === 'string') {
      try { vars = JSON.parse(vars); } catch {}
    }
    payload.contentVariables = vars;
  }

  try {
    const twilioMod = await import('twilio');
    const twilio = twilioMod && (twilioMod.default || twilioMod);
    const client = twilio(accountSid, authToken);
    const message = await client.messages.create(payload);

    return res.status(200).json({ success: true, sid: message.sid });
  } catch (error) {
    console.error('Error Twilio:', error && (error.message || error));
    return res.status(500).json({ success: false, error: error && (error.message || 'Error al enviar mensaje') });
  }
}