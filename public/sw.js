// Lightweight service worker to ensure WebAPK / beforeinstallprompt support on Android
// without caching dynamic pages, API responses, or admin sessions.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
