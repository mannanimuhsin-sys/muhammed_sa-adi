// Usthad app service worker — network-first navigation, no stale page cache.
// Build revision is updated with each cache/navigation reliability release.
const SW_BUILD = "2026-12-08-cache-refresh-2";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // This origin is dedicated to the Usthad website. Remove old CacheStorage
    // entries so an outdated app shell or route cannot be reused.
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always request fresh HTML and Next.js client-navigation payloads.
  // Hashed static assets remain under the browser's normal immutable caching.
  const isPageNavigation = request.mode === "navigate";
  const isNextNavigationPayload =
    request.headers.has("RSC") ||
    request.headers.has("Next-Router-State-Tree") ||
    request.headers.has("Next-Url");

  if (isPageNavigation || isNextNavigationPayload) {
    event.respondWith(fetch(new Request(request, { cache: "no-store" })));
  }
});
