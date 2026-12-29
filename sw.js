const CACHE_NAME = "fitplan-ai-v38";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./auth.js",
  "./extras.js",
  "./animations.js",
  "./recipes.js",
  "./features.js",
  "./app.js",
  "./voice-agent.js",
  "./icon.svg",
  "./manifest.webmanifest",
  "./images/north-indian-thali.jpg",
  "./images/south-indian-breakfast.jpg",
  "./images/paneer-tikka-bowl.jpg",
  "./images/rajma-chawal.jpg",
  "./images/chicken-tikka-bowl.jpg",
  "./images/eggs-masala.jpg",
  "./images/indian-drinks.jpg",
  "./images/sprouts-chaat.jpg",
  "./images/dal-khichdi.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
