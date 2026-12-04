const CACHE_NAME = "red-green-light-v1";

const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/favicon.svg",
  "/cat-paw.svg",
  "/exit-icon.svg",
  "/audio.mp3",
  "/icon.svg",
  "/icon-192.png",
  "/icon-512.png",
  "/manifest.webmanifest",
];

// Install: Precache core shell assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

// Activate: Clean up old cache versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

// Fetch: Stale-While-Revalidate with SPA offline fallback
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Ignore non-GET requests or browser extensions
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) {
    return;
  }

  // Handle SPA navigations (HTML pages)
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/index.html")));
    return;
  }

  // Handle static assets & media: Cache-First with Network fallback & cache update
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch in background to revalidate cache for next time
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              void caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, networkResponse))
                .catch(() => {});
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(request).then((networkResponse) => {
        if (
          !networkResponse ||
          networkResponse.status !== 200 ||
          networkResponse.type !== "basic"
        ) {
          return networkResponse;
        }

        const responseToCache = networkResponse.clone();
        void caches
          .open(CACHE_NAME)
          .then((cache) => {
            void cache.put(request, responseToCache);
          })
          .catch(() => {});

        return networkResponse;
      });
    }),
  );
});
