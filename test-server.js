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

  // Parse JSON bodies
  app.use(express.json());

  // CORS simple
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // Test con un único handler mínimo
  const testPath = path.resolve('./api/test-handler.js');
  const testUrl = pathToFileURL(testPath).href;
  console.log('Importando handler de prueba desde:', testUrl);
  const testHandler = await loadHandler(testUrl);

  // Ruta de prueba
  app.post('/api/test', (req, res) => {
    return testHandler(req, res);
  });

  app.listen(port, () => {
    console.log(`Dev API server running at http://localhost:${port}`);
    console.log('Endpoint de prueba: POST /api/test');
  });
}

main().catch((err) => {
  console.error('Failed to start dev server:', err);
  process.exit(1);
});