const scope = self.registration.scope;
const prefix = 'kartuli:' + scope + ':';
const cacheName = prefix + version;
const absoluteFiles = files.map((name) => new URL(name, scope).href);
const knownFiles = new Set(absoluteFiles);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) =>
    cache.addAll(absoluteFiles.map((url) => new Request(url, { cache: 'reload' })))
  ));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const older = (await caches.keys()).filter((key) => key.startsWith(prefix) && key !== cacheName);
    // Keep the preceding build available for an open tab that has yet to reload.
    await Promise.all(older.slice(0, -1).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'KARTULI_ACTIVATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    event.respondWith(caches.open(cacheName)
      .then((cache) => cache.match(new URL('index.html', scope).href))
      .then((match) => match || fetch(request)));
  } else if (knownFiles.has(url.href) || url.href.startsWith(new URL('assets/', scope).href)) {
    event.respondWith(caches.open(cacheName).then(async (cache) => {
      // Vite may add Vary: Origin even though these static responses are origin-invariant.
      const match = await cache.match(url.href, { ignoreVary: true });
      if (match) return match;
      for (const key of (await caches.keys()).filter((name) => name.startsWith(prefix) && name !== cacheName)) {
        const previous = await caches.open(key);
        const oldAsset = await previous.match(url.href, { ignoreVary: true });
        if (oldAsset) return oldAsset;
      }
      return fetch(request);
    }));
  }
});
