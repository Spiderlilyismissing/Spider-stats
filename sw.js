/* Spider Stats service worker.
   Opens instantly from the cache, then refreshes cached files in the background
   (stale-while-revalidate). Images are cache-first because they never change. */
const CACHE_NAME = 'spider-stats-v60';
const CACHE_PREFIXES = ['spider-shell-', 'spider-stats-'];
const SHELL = [
  './', './index.html', './styles.css?v=60', './spider-plus.css?v=60', './game-data.js?v=2', './rank-art.js?v=4', './app.js?v=60',
  './artwork.js?v=10', './spider-features.js?v=60', './privacy-bootstrap.js?v=2', './collection-catalog.json?v=3',
  './artwork-manifest.json', './manifest.webmanifest', './icon.svg', './spider-logo.svg',
  './connect.html', './connect.css', './connect.js'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(SHELL.map(async file => {
      const response = await fetch(new Request(file, { cache: 'no-cache' }));
      if (response.ok) await cache.put(file, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => CACHE_PREFIXES.some(prefix => key.startsWith(prefix)) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function refresh(cache, request, key) {
  try {
    // A navigation request cannot be re-sent with options, so fetch pages by URL.
    const response = await fetch(request.mode === 'navigate' ? request.url : request, { cache: 'no-cache' });
    if (response.ok) await cache.put(key, response.clone());
    return response;
  } catch (error) {
    return null;
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const isPage = request.mode === 'navigate';
    const key = isPage ? './index.html' : request;
    const cached = isPage
      ? (url.pathname.endsWith('connect.html') ? await cache.match(request) : await cache.match('./index.html'))
      : await cache.match(request);

    if (request.destination === 'image') {
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    }

    // Pages, scripts, styles and data: answer from cache now, update for next time.
    if (cached) {
      event.waitUntil(refresh(cache, request, isPage && !url.pathname.endsWith('connect.html') ? key : request));
      return cached;
    }
    const fresh = await refresh(cache, request, isPage && !url.pathname.endsWith('connect.html') ? key : request);
    if (fresh) return fresh;
    const fallback = isPage ? await cache.match('./index.html') : null;
    if (fallback) return fallback;
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});
