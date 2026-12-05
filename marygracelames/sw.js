const CACHE_NAME = "nfc-card-marygracelames-1796456816350";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(["./", "./index.html"]);
      await cache.add("./profile.jpg").catch(() => {});
    })
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});