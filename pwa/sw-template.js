/* Service worker de Estudio 8°: precache completo + cache-first. Excepción: /data/* va red primero. */
const CACHE = 'estudio8-__VERSION__';
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(claves.filter((c) => c.startsWith('estudio8-') && c !== CACHE).map((c) => caches.delete(c))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(caches.match('./', { ignoreSearch: true, ignoreVary: true }).then((r) => r || fetch(request)));
    return;
  }

  // Datos de Classroom: siempre lo más nuevo; si no hay red, la última copia guardada.
  if (url.pathname.includes('/data/')) {
    event.respondWith(
      fetch(request)
        .then((red) => {
          if (red.ok) {
            const copia = red.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copia));
          }
          return red;
        })
        .catch(() => caches.match(request, { ignoreSearch: true, ignoreVary: true })),
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true, ignoreVary: true }).then(
      (r) =>
        r ||
        fetch(request).then((red) => {
          if (red.ok && red.type === 'basic') {
            const copia = red.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copia));
          }
          return red;
        }),
    ),
  );
});
