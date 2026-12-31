// Offline support.
// The page (index.html) is fetched from the network first, so updates show on the next open;
// the cached copy is only used when offline. Other files are served from cache and refreshed in the background.
// Keep VERSION in step with APP_VERSION in index.html.
const VERSION = 14;
const CACHE = 'kodo-v' + VERSION;
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/kodo2-180.png', './icons/kodo2-192.png', './icons/kodo2-512.png', './icons/logo.svg', './img/car-side.webp', './img/rim-front.webp', './img/rim-rear.webp'];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache so we never store a stale copy.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html')) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await withTimeout(fetch(req.url, { cache: 'no-store' }), 4000);
        if (res.ok) cache.put('./index.html', res.clone());
        return res;
      } catch {
        return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => cached);
    return cached || fresh;
  }));
});
