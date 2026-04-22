/* =============================================
   CONSULTA SAIME · Service Worker
   ============================================= */
const CACHE_NAME = 'consulta-saime-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // API calls: always network-first (no cache)
  if (event.request.url.includes('cedula.com.ve')) {
    event.respondWith(fetch(event.request).catch(() => new Response('{"error":true}', { headers: { 'Content-Type': 'application/json' } })));
    return;
  }
  // Static assets: cache-first
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
