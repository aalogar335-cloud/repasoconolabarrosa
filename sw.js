// Service worker de «Repaso Conocimiento del Medio».
// Estrategia: primero la red (así los exámenes y la app siempre están al día)
// y, si no hay conexión, la última copia guardada.
const VERSION = 'repaso-v1';
const BASICOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSION)
      .then(c => Promise.all(BASICOS.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== location.origin) return; // Supabase, fuentes e iconos de CC van directos
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(r, copia)); }
        return res;
      })
      .catch(() => caches.match(r).then(x => x || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())))
  );
});
