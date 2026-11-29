const PREFIX = 'moy-ritm-claude-pages-';
const VERSION = PREFIX + '5';
const INDEX = new URL('index.html', self.registration.scope).href;
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'icon-wave-180.png', 'icon-wave-192.png', 'icon-wave-512.png']
  .map((path) => new URL(path, self.registration.scope).href);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION)
    .then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== VERSION)
      .map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request, { cache: 'no-cache' })
      .catch(async () => (await caches.open(VERSION)).match(INDEX)));
    return;
  }
  if (ASSETS.includes(request.url)) {
    event.respondWith(caches.open(VERSION).then(async (cache) => (await cache.match(request)) || fetch(request)));
  }
});
