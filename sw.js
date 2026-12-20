const CACHE_NAME = 'cssd-pwa-73bd47c8091a';
const PRECACHE_URLS = [
  "./",
  "./assets/index-C2FbPAQE.js",
  "./assets/index-DjOQ1VsB.css",
  "./assets/web-B_SgxEwe.js",
  "./assets/web-DXiEoK8y.js",
  "./icons/apple-touch-icon.png",
  "./icons/cssd-badge.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./index.html",
  "./manifest.webmanifest",
  "./print-qr.html"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('cssd-pwa-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    const lastSegment = url.pathname.split('/').pop() || '';
    if (lastSegment && lastSegment.endsWith('.html') && lastSegment !== 'index.html') {
      event.respondWith(
        fetch(request)
          .then((response) => {
            if (response && response.status === 200 && response.type === 'basic') {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put('./' + lastSegment, copy));
            }
            return response;
          })
          .catch(() => caches.match('./' + lastSegment).then((c) => c || caches.match(request)))
      );
      return;
    }
    if (!lastSegment.includes('.') || lastSegment === 'index.html') {
      event.respondWith(
        caches.match('./index.html').then((cached) => {
          if (cached) return cached;
          return fetch(request).catch(() => caches.match('./'));
        })
      );
      return;
    }
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
