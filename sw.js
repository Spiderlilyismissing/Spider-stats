/* Spider Stats service worker.
   Opens instantly from the cache, then refreshes cached files in the background
   (stale-while-revalidate). Images are cache-first because they never change. */
const CACHE_NAME = 'spider-stats-v64';
const CACHE_PREFIXES = ['spider-shell-', 'spider-stats-'];
const SHELL = [
  './', './index.html', './styles.css?v=64', './spider-plus.css?v=64', './game-data.js?v=3', './rank-art.js?v=4', './app.js?v=64',
  './artwork.js?v=11', './spider-features.js?v=64', './privacy-bootstrap.js?v=3', './collection-catalog.json?v=4',
  './artwork-manifest.json?v=2', './manifest.webmanifest', './icon.svg', './spider-logo.svg', './icons/icon-192.png', './icons/apple-touch-icon.png',
  './connect.html', './connect.css', './connect.js', './download.html', './download.js', './icons/icon-512.png'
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
    // The home page is one app shell (#routes); other pages such as download.html are cached by their own URL.
    const file = url.pathname.split('/').pop();
    const key = isPage ? (!file || file === 'index.html' ? './index.html' : './' + file) : request;
    const cached = await cache.match(key);

    if (request.destination === 'image') {
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) cache.put(request, response.clone());
      return response;
    }

    // Pages, scripts, styles and data: answer from cache now, update for next time.
    if (cached) {
      event.waitUntil(refresh(cache, request, key));
      return cached;
    }
    const fresh = await refresh(cache, request, key);
    if (fresh) return fresh;
    const fallback = isPage ? await cache.match('./index.html') : null;
    if (fallback) return fallback;
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});
