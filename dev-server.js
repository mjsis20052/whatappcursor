// Cargar variables de entorno desde .env en desarrollo
import 'dotenv/config';

import express from 'express';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

// Cargar handlers escritos como ESM default exports
const sendMessagePath = path.resolve('./api/sendMessage.js');
const webhookPath = path.resolve('./api/webhook.js');

async function loadHandler(filePath) {
  const { default: handler } = await import(filePath);
  return handler;
}

async function main() {
  const app = express();
  const port = process.env.DEV_API_PORT || 3001;

  // Parse JSON and urlencoded bodies (Twilio sends form-urlencoded)
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS simple (permite peticiones desde frontend en localhost:3000)
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // Ruta raíz informativa / redirección al frontend (evita "Cannot GET /" si visitas el puerto del API)
  app.get('/', (req, res) => {
    // Ajusta el puerto si tu frontend corre en otro
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(frontendUrl);
  });

  // Depuración: imprime las URLs generadas
  const sendMessageUrl = pathToFileURL(sendMessagePath).href;
  const webhookUrl = pathToFileURL(webhookPath).href;
  console.log('Importando sendMessage desde:', sendMessageUrl);
  console.log('Importando webhook desde:', webhookUrl);
  const sendMessageHandler = await loadHandler(sendMessageUrl);
  const webhookHandler = await loadHandler(webhookUrl);

  // Montar rutas que replican la estructura serverless (/api/...)
  app.post('/api/sendMessage', (req, res) => {
    // Los handlers esperan (req, res) similares a Vercel/Next
    return sendMessageHandler(req, res);
  });

  app.post('/api/webhook', (req, res) => {
    return webhookHandler(req, res);
  });

  app.listen(port, () => {
    console.log(`Dev API server running at http://localhost:${port}`);
    console.log('Endpoints: POST /api/sendMessage  POST /api/webhook');
  });
}

main().catch((err) => {
  console.error('Failed to start dev server:', err);
  process.exit(1);
});
