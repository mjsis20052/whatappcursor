// services/twilioService.ts
import { TwilioConfig, Message, MessageStatus } from '../types';

/**
 * Función para enviar un mensaje a través de la API serverless.
 * @param to Número de teléfono del destinatario.
 * @param text Contenido del mensaje.
 * @returns Promesa que resuelve a un booleano indicando el éxito.
 */
export const sendMessage = async (
  to: string, // La configuración de Twilio se gestiona en el backend serverless.
  text: string,
): Promise<boolean> => {
  console.log('--- Enviando mensaje a través de serverless API ---');
  console.log('Destinatario:', to);
  console.log('Mensaje:', text);

  try {
    const response = await fetch('/api/sendMessage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ to, body: text }), // 'body' en el payload se mapea a 'body' en serverless
    });

    // Leer texto primero: algunos errores (404/500) pueden devolver cuerpo vacío
    const responseText = await response.text();
    let data: any = {};
    try {
      data = responseText ? JSON.parse(responseText) : {};
    } catch (parseErr) {
      console.warn('Respuesta no es JSON válido:', responseText);
      data = { error: 'Respuesta no JSON', raw: responseText };
    }

    if (!response.ok) {
      console.error('Error en la API serverless de Twilio:', data.error || data);
      return false;
    }

    console.log('Mensaje enviado con éxito (via serverless). SID:', data.sid);
    return true;
  } catch (error) {
    console.error('Error al conectar con la API serverless:', error);
    return false;
  }
};

/**
 * Obtiene la conversación (últimos mensajes) con un número específico desde Twilio vía API serverless.
 * Devuelve un arreglo con objetos mínimos para que el caller los mapee a su modelo.
 */
export const fetchConversation = async (
  to: string,
): Promise<Array<{ sid: string; from: string; to: string; body: string; direction: string; status?: string; dateCreated: string }>> => {
  try {
    const url = new URL('/api/listMessages', window.location.origin);
    url.searchParams.set('phone', to);
    const resp = await fetch(url.toString(), { method: 'GET' });
    if (!resp.ok) return [];
    const data = await resp.json();
    if (!data || !data.success || !Array.isArray(data.messages)) return [];
    return data.messages as Array<{ sid: string; from: string; to: string; body: string; direction: string; status?: string; dateCreated: string }>;
  } catch (e) {
    console.error('Error al obtener conversación:', e);
    return [];
  }
};

/**
 * Función simulada para verificar la conexión a Twilio.
 * En un entorno real, esto podría intentar una llamada ligera a la API,
 * como listar mensajes o verificar un número.
 * @param config Configuración de Twilio.
 * @returns Promesa que resuelve a un booleano indicando si la conexión es válida.
 */
export const checkTwilioConnection = async (
  config: TwilioConfig,
): Promise<boolean> => {
  console.log('--- Simulación de verificación de conexión Twilio ---');
  // Evitar imprimir secretos en los logs. Mostramos solo información no sensible.
  const safeConfig = {
    accountSid: config.accountSid ? `${config.accountSid.slice(0, 4)}***` : undefined,
    whatsappFromNumber: config.whatsappFromNumber,
  };
  console.log('Config (masked):', safeConfig);

  if (!config.accountSid || !config.authToken || !config.whatsappFromNumber) {
    return false;
  }

  // Simula un retardo de red
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Simula la validación de credenciales.
  // En un entorno real, esto podría ser una llamada a una API de Twilio que verifica las credenciales.
  const isValid =
    config.accountSid.startsWith('AC') && config.authToken.length > 10; // Criterio de validación simple

  if (isValid) {
    console.log('Conexión Twilio verificada con éxito (simulado).');
  } else {
    console.error('Fallo en la verificación de conexión Twilio (simulado).');
  }

  return isValid;
};