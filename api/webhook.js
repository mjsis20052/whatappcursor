export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).send('Método no permitido');
  }

  try {
    // Twilio envía application/x-www-form-urlencoded; manejar string o objeto
    let body = req.body || {};
    if (typeof body === 'string') {
      try {
        const params = new URLSearchParams(body);
        body = Object.fromEntries(params.entries());
      } catch {}
    }

    const {
      Body: messageBody,
      From: fromNumber,
      ProfileName: profileName,
      WaId: whatsappId,
      MediaUrl0: mediaUrl,
      NumMedia: numMediaRaw
    } = body || {};

    const numMedia = parseInt(numMediaRaw || '0', 10) || 0;

    console.log(`📩 Mensaje recibido de ${fromNumber || 'desconocido'} (${profileName || 'sin nombre'}): ${messageBody || '<vacío>'}`);

    const normalizedFrom = fromNumber ? String(fromNumber).replace(/^whatsapp:/i, '') : null;

    const messageData = {
      from: normalizedFrom,
      body: messageBody || null,
      profileName: profileName || null,
      whatsappId: whatsappId || null,
      timestamp: new Date().toISOString(),
      mediaUrl: mediaUrl || null,
      hasMedia: numMedia > 0
    };

    if (messageBody && String(messageBody).toLowerCase().includes('hola')) {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      let whatsappFrom = process.env.TWILIO_WHATSAPP_FROM;

      if (accountSid && authToken && whatsappFrom) {
        if (!/^whatsapp:/i.test(whatsappFrom)) whatsappFrom = `whatsapp:${whatsappFrom}`;
        try {
          const twilioMod = await import('twilio');
          const twilio = twilioMod && (twilioMod.default || twilioMod);
          const client = twilio(accountSid, authToken);
          await client.messages.create({
            from: whatsappFrom,
            to: `whatsapp:${normalizedFrom}`,
            body: `¡Hola ${profileName || ''}! Gracias por tu mensaje.`
          });
          console.log('✅ Respuesta automática enviada');
        } catch (sendErr) {
          console.error('❌ Error enviando respuesta automática con Twilio:', sendErr && (sendErr.message || sendErr));
        }
      } else {
        console.warn('Webhook: credenciales Twilio faltantes — se omite respuesta automática.');
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Mensaje recibido correctamente',
      data: messageData
    });
  } catch (error) {
    console.error('Error procesando mensaje:', error && (error.stack || error));
    return res.status(500).json({
      success: false,
      message: 'Error procesando el mensaje',
      error: error && (error.message || String(error))
    });
  }
}