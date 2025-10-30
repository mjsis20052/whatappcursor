// services/geminiService.ts
import { GoogleGenAI, GenerateContentResponse, Content, Part } from "@google/genai"; // Importar Content y Part

/**
 * Función para inicializar GoogleGenAI.
 * Se crea una nueva instancia cada vez para asegurar que se usa la clave de API más reciente.
 * @returns Instancia de GoogleGenAI o null si la API_KEY no está disponible.
 */
const getGeminiClient = (): GoogleGenAI | null => {
  if (!process.env.API_KEY) {
    console.warn('GEMINI_API_KEY no encontrada en process.env.API_KEY.');
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

/**
 * Genera una respuesta de IA utilizando Google Gemini, con soporte para historial de chat.
 * @param chatContents Los contenidos del chat, incluyendo el historial y el prompt actual, en formato Content[].
 * @param model El nombre del modelo Gemini a utilizar (por defecto 'gemini-2.5-flash').
 * @returns Promesa que resuelve al texto de la respuesta de la IA.
 */
export const generateAIResponse = async (
  chatContents: Content[], // Cambiado de 'prompt: string' a 'chatContents: Content[]'
  model: string = 'gemini-2.5-flash',
): Promise<string> => {
  const ai = getGeminiClient();
  if (!ai) {
    return 'Error: Clave de API de Gemini no configurada. Por favor, asegúrate de que process.env.API_KEY esté disponible.';
  }

  try {
    console.log(`Enviando conversación a Gemini (${model}):`, chatContents);
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: chatContents, // Pasar directamente el array de Content
      config: {
        // Configuraciones opcionales, como temperatura, topK, topP
        temperature: 0.7,
        topK: 64,
        topP: 0.95,
      },
    });
    const text = response.text;
    console.log('Respuesta de Gemini:', text);
    return text;
  } catch (error) {
    console.error('Error al generar respuesta de IA con Gemini:', error);
    return `Error al generar respuesta de IA: ${error instanceof Error ? error.message : String(error)}`;
  }
};

/**
 * Prueba la conexión con la API de Google Gemini.
 * @param model El nombre del modelo Gemini a utilizar (por defecto 'gemini-2.5-flash').
 * @returns Promesa que resuelve a un objeto con estado de conexión y mensaje.
 */
export const testGeminiConnection = async (
  model: string = 'gemini-2.5-flash',
): Promise<{ success: boolean; message: string }> => {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      success: false,
      message: '❌ Clave de API de Gemini no configurada.',
    };
  }

  try {
    console.log(`Probando conexión con Gemini (${model})...`);
    // Una solicitud ligera para verificar la conectividad
    // FIX: Updated contents property to adhere to @google/genai guidelines with role
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: model,
      contents: [{ role: 'user', parts: [{ text: 'Di "hola" para probar la conexión.' }] }], // Actualizado para usar role y parts
      config: {
        maxOutputTokens: 10,
        thinkingConfig: { thinkingBudget: 5 },
      },
    });
    if (response.text.toLowerCase().includes('hola')) {
      console.log('Conexión Gemini exitosa.');
      return { success: true, message: '✅ Conexión Gemini exitosa.' };
    } else {
      console.error('Respuesta inesperada al probar conexión Gemini:', response.text);
      return { success: false, message: '⚠️ Conexión Gemini exitosa, pero respuesta inesperada.' };
    }
  } catch (error) {
    console.error('Error al probar conexión con Gemini:', error);
    // Verificar si el error es 'Requested entity was not found.' para sugerir re-seleccionar la clave
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      return { success: false, message: '❌ Error: "Requested entity was not found.". Por favor, intenta seleccionar tu clave API de Gemini nuevamente.' };
    }
    return {
      success: false,
      message: `❌ Error al conectar con Gemini: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
};