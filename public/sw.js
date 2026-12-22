/**
 * Lightweight, Versioned Offline Service Worker — Abhradeep Pal Portfolio
 * Version v7:
 * - Never caches HTML (prevents stale shells referencing deleted chunk hashes).
 * - Never intercepts dev modules, API routes, /wrapped/2026*, or preview/dev hosts.
 * - Only manages and cleans up ap-portfolio-* caches (preserves unrelated origin caches).
 * - Serves dedicated /offline.html on disconnected navigation requests.
 */

const CACHE_PREFIX = 'ap-portfolio-';
const CACHE_VERSION = `${CACHE_PREFIX}v7`;
const OFFLINE_URL = '/offline.html';
const PRECACHE_ASSETS = [OFFLINE_URL, '/APPLOGOV4.png'];

function isPreviewOrDevHost() {
  const host = self.location.hostname || '';
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app')
  );
}

self.addEventListener('install', (event) => {
  if (isPreviewOrDevHost()) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith(CACHE_PREFIX) &&
              (isPreviewOrDevHost() || key !== CACHE_VERSION)
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();

      if (isPreviewOrDevHost()) {
        const windowClients = await self.clients.matchAll({ type: 'window' });
        await self.registration.unregister();
        for (const client of windowClients) {
          try {
            const clientUrl = new URL(client.url);
            if (!/^\/offline(?:\.html)?$/i.test(clientUrl.pathname)) {
              client.navigate(client.url).catch(() => {});
            }
          } catch {
            // ignore navigation refresh errors
          }
        }
      }
    })()
  );
});

function shouldBypass(url) {
  if (isPreviewOrDevHost()) return true;
  if (url.origin !== self.location.origin) return true;
  const p = url.pathname;
  if (
    p.startsWith('/api/') ||
    p.startsWith('/@') ||
    p.startsWith('/src/') ||
    p.startsWith('/node_modules/') ||
    p.startsWith('/server-dist/') ||
    p === '/server.cjs' ||
    p === '/server.cjs.map' ||
    /^\/wrapped\/2026(?:\/|$)/i.test(p)
  ) {
    return true;
  }
  return false;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (shouldBypass(url)) return;

  // Navigation: network-only for fresh HTML, dedicated /offline.html when disconnected
  if (request.mode === 'navigate') {
    const isHomePath = url.pathname === '/' || url.pathname === '/index.html';
    if (!isHomePath) {
      return;
    }

    event.respondWith(
      fetch(request, { cache: 'no-store' }).catch(async () => {
        const offlinePage = await caches.match(OFFLINE_URL);
        if (offlinePage) return offlinePage;
        return new Response('Offline', {
          status: 503,
          statusText: 'Offline',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })
    );
    return;
  }

  // Only cache static images/fonts (never HTML, JS, CSS, or Wrapped HTML documents)
  if (/\.(?:png|jpe?g|webp|gif|svg|ico|woff2?)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(request);
        // Versioned film atlases are immutable. Reversing scroll must not re-fetch them.
        if (cached && /^\/engineering\/frames-v[12]\//.test(url.pathname)) return cached;
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              cache.put(request, response.clone()).catch(() => {});
            }
            return response;
          })
          .catch(() => cached || new Response('', { status: 504, statusText: 'Gateway Timeout' }));

        return cached || networkPromise;
      })
    );
  }
});
