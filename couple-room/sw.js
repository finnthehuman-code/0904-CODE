/* ==========================================================================
   Couple Room & Open-World Date App — PWA Service Worker (sw.js v20)
   - Network-First for HTML / JS / CSS / Manifest (instant updates, zero stale code)
   - Stale-While-Revalidate + Quota Cap for Studio Image Assets (0ms transitions)
   ========================================================================== */

const CACHE_STATIC = 'couple-room-code-v26';
const CACHE_ASSETS = 'couple-room-assets-v26';
const MAX_ASSET_ENTRIES = 260;

const CORE_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest'
];

async function trimCache(cache, maxItems) {
  try {
    const keys = await cache.keys();
    if (keys.length <= maxItems) return;
    const excess = keys.length - maxItems;
    for (let i = 0; i < excess; i++) {
      await cache.delete(keys[i]);
    }
  } catch (_) {}
}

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
    event.respondWith(
      caches.open(CACHE_ASSETS).then(async cache => {
        const cached = await cache.match(req);
        const networkFetch = fetch(req).then(res => {
          if (res && res.ok) {
            cache.put(req, res.clone()).then(() => trimCache(cache, MAX_ASSET_ENTRIES)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || networkFetch;
      })
    );
    return;
  }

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
