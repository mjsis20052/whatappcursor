<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# App WhatsApp + Twilio (Vite + React) — Deploy en Vercel

Esta app permite enviar y leer mensajes de WhatsApp vía Twilio. Frontend en Vite/React y funciones serverless en `api/` (Vercel).

## Requisitos
- Node.js 20
- Cuenta Twilio con WhatsApp (Sandbox o Business)

## Variables de entorno (Vercel)
Configura en Project Settings → Environment Variables:
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM` (ej: `+54911...`, sin prefijo `whatsapp:`)
- `GEMINI_API_KEY` (opcional, solo para IA)

## Desarrollo local
1. Instalar dependencias: `npm install`
2. Correr frontend: `npm run dev` (http://localhost:3000)
3. Correr API local (opcional): `npm run dev:api` (http://localhost:3001)

Endpoints locales (dev-server):
- POST `http://localhost:3001/api/sendMessage`
- POST `http://localhost:3001/api/webhook`
- GET  `http://localhost:3001/api/listMessages?phone=+54911...`

## Despliegue en Vercel
1. Conecta el repositorio de GitHub a Vercel.
2. Vercel ejecutará `npm run build` y servirá `dist`. Las rutas `api/` se publican como funciones serverless.
3. Configura el webhook de Twilio a `https://TU-DOMINIO-VERCEL/api/webhook` (método POST).

## Uso desde el frontend
- Enviar: la app usa `POST /api/sendMessage`.
- Ver conversación: al abrir un chat, la app consulta `GET /api/listMessages` y sincroniza mensajes.

## GitHub — Comandos iniciales
```bash
git init
git add .
git commit -m "init: app twilio + vercel"
git branch -M main
git remote add origin https://github.com/USUARIO/REPO.git
git push -u origin main
```

