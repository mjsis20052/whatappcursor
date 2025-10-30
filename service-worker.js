// service-worker.js
const CACHE_NAME = 'redganadora-cache-v1';
const urlsToCache = [
  './', // Raíz de la aplicación
  './index.html',
  '/manifest.json', // Asegúrate de que este path coincida con la referencia en index.html
  // Iconos - Deben existir en la ruta especificada
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-192x192.png',
  '/icons/icon-384x384.png',
  '/icons/icon-512x512.png',
  '/icons/apple-touch-icon.png' // Para iOS
  // Agrega aquí cualquier otro recurso estático crítico que necesites precachear.
  // Es importante NO precachear los .tsx directamente, ya que son módulos y su ruta
  // de servicio puede ser diferente o requerir transpilación.
  // El index.tsx se cargará como módulo y su request será interceptada por el fetch event.
];

self.addEventListener('install', (event) => {
  console.log('[Service Worker] Instalando y precacheando...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Cache abierta, añadiendo URLs para precachear:', urlsToCache);
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting()) // Activa el nuevo service worker inmediatamente
      .catch((error) => {
        console.error('[Service Worker] Fallo el precaching durante la instalación:', error);
        // Si el precaching falla, el SW no se instalará.
        // Podría ser un problema de red o que algún recurso no existe.
        // En entornos sandboxed, podría ser un bloqueo.
        // Lanzar el error para que sea capturado por el .catch en index.html
        throw error;
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activando...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log(`[Service Worker] Borrando caché antigua: ${cacheName}`);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Toma control de todas las pestañas de la aplicación
  );
});

self.addEventListener('fetch', (event) => {
  // Ignorar peticiones de extensiones de Chrome, peticiones POST, y archivos .tsx o .map
  // .tsx y .map files should not be cached by the service worker as they are source files
  // or source maps, and may cause issues if cached incorrectly or if the build process changes.
  const url = new URL(event.request.url);
  if (
    url.pathname.endsWith('.tsx') ||
    url.pathname.endsWith('.map') ||
    event.request.url.startsWith('chrome-extension://') ||
    event.request.method !== 'GET'
  ) {
    return;
  }

  // Estrategia: Cache First, then Network
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Si la petición está en la caché, la devuelve.
      if (response) {
        // console.log('[Service Worker] Sirviendo desde caché:', event.request.url);
        return response;
      }

      // Si no está en caché, va a la red.
      // console.log('[Service Worker] Buscando en la red y cacheando:', event.request.url);
      return fetch(event.request).then((networkResponse) => {
        // Verifica si la respuesta es válida antes de cachearla
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }

        // Clona la respuesta porque un stream de respuesta solo se puede leer una vez
        const responseToCache = networkResponse.clone();

        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch((error) => {
        console.warn('[Service Worker] Fallo la petición de red:', event.request.url, error);
        // Aquí podrías servir una página offline si es una navegación.
        // if (event.request.mode === 'navigate') {
        //   return caches.match('/offline.html');
        // }
        // O simplemente rechazar para que el navegador maneje el error de red.
        throw error;
      });
    })
  );
});