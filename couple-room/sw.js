/* ==========================================================================
   Couple Room & Open-World Date App — PWA Service Worker (sw.js v18)
   - Network-First for HTML / JS / CSS / Manifest (instant updates, zero stale code)
   - Stale-While-Revalidate for Studio Image Assets (0ms map/sprite transitions)
   ========================================================================== */

const CACHE_STATIC = 'couple-room-code-v18';
const CACHE_ASSETS = 'couple-room-assets-v18';

const CORE_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_STATIC).then(cache => cache.addAll(CORE_SHELL)).catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k.startsWith('couple-room-') && k !== CACHE_STATIC && k !== CACHE_ASSETS)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isAssetImage =
    url.pathname.includes('/assets/') ||
    /\.(?:png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname);

  if (isAssetImage) {
    // Stale-While-Revalidate for HD sprites & map backgrounds
    event.respondWith(
      caches.open(CACHE_ASSETS).then(async cache => {
        const cached = await cache.match(req);
        const networkFetch = fetch(req).then(res => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

  // Network-First for HTML, JS, CSS, and WebManifest so new deployments take effect immediately
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_STATIC).then(c => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
