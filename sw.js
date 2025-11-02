
const CACHE_NAME = 'playzone-cache-v1';

// On install, cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Add app shell files. The rest will be cached on-demand.
      return cache.addAll([
        '/',
        '/index.html',
      ]);
    })
  );
});

// On activate, clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// On fetch, use a cache-first strategy
self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // If we have a cached response, return it
      if (cachedResponse) {
        return cachedResponse;
      }

      // Otherwise, fetch from the network
      return fetch(event.request).then((networkResponse) => {
        // Clone the response because it's a one-time-use stream
        const responseToCache = networkResponse.clone();
        
        // Open the cache and add the new response
        caches.open(CACHE_NAME).then((cache) => {
          // We only cache valid responses to avoid caching errors
          if (networkResponse.status === 200) {
            cache.put(event.request, responseToCache);
          }
        });

        // Return the network response
        return networkResponse;
      }).catch(error => {
        // This is where you could return a fallback offline page if you had one
        console.error('Service Worker fetch failed:', error);
        // Throwing the error will allow the browser to handle the network error
        throw error;
      });
    })
  );
});
