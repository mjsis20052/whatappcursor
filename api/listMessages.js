export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const customerPhone = (req.query && (req.query.phone || req.query.to)) || null;
  if (!customerPhone) {
    return res.status(400).json({ error: 'Falta parámetro phone' });
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  let whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !whatsappFrom) {
    return res.status(500).json({ error: 'Faltan variables de entorno de Twilio' });
  }

  try {
    const twilioMod = await import('twilio');
    const twilio = twilioMod && (twilioMod.default || twilioMod);
    const client = twilio(accountSid, authToken);

    // Normalizar números sin prefijo, Twilio espera `whatsapp:` en filtros from/to
    const normalizedFrom = String(whatsappFrom).trim().replace(/^whatsapp:/, '');
    const normalizedTo = String(customerPhone).trim().replace(/^whatsapp:/, '');

    const fromFilter = `whatsapp:${normalizedFrom}`;
    const toFilter = `whatsapp:${normalizedTo}`;

    // Dos consultas: mensajes salientes (from=tu número -> to=cliente) y entrantes (from=cliente -> to=tu número)
    const [outbound, inbound] = await Promise.all([
      client.messages.list({ from: fromFilter, to: toFilter, limit: 100 }),
      client.messages.list({ from: toFilter, to: fromFilter, limit: 100 }),
    ]);

    const all = [...outbound, ...inbound]
      .sort((a, b) => new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime())
      .map((m) => ({
        sid: m.sid,
        from: m.from,
        to: m.to,
        body: m.body,
        direction: m.direction, // 'inbound' | 'outbound-api' | ...
        status: m.status,       // queued, sent, delivered, etc.
        dateCreated: m.dateCreated,
      }));

    return res.status(200).json({ success: true, messages: all });
  } catch (error) {
    console.error('Error listando mensajes:', error && (error.message || error));
    return res.status(500).json({ success: false, error: error && (error.message || 'Error listando mensajes') });
  }
}


