// Cargar variables de entorno desde .env en desarrollo
import 'dotenv/config';
import express from 'express';
import path from 'path';
import { pathToFileURL } from 'url';

async function loadHandler(filePath) {
  const { default: handler } = await import(filePath);
  return handler;
}

async function main() {
  const app = express();
  const port = process.env.DEV_API_PORT || 3001;

  // Parse JSON y form-urlencoded bodies
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS simple
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // Cargar los nuevos handlers
  const sendMessagePath = path.resolve('./api/sendMessage.new.js');
  const webhookPath = path.resolve('./api/webhook.new.js');

  const sendMessageUrl = pathToFileURL(sendMessagePath).href;
  const webhookUrl = pathToFileURL(webhookPath).href;

  console.log('Importando sendMessage desde:', sendMessageUrl);
  console.log('Importando webhook desde:', webhookUrl);

  const sendMessageHandler = await loadHandler(sendMessageUrl);
  const webhookHandler = await loadHandler(webhookUrl);

  // Montar rutas
  app.post('/api/sendMessage', sendMessageHandler);
  app.post('/api/webhook', webhookHandler);

  app.listen(port, () => {
    console.log(`Dev API server running at http://localhost:${port}`);
    console.log('Endpoints: POST /api/sendMessage  POST /api/webhook');
  });
}

main().catch((err) => {
  console.error('Failed to start dev server:', err);
  process.exit(1);
});