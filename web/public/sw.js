/*
 * Gbàmí offline service worker. Info mode must work with no network.
 * - Pages: network-first, falling back to cache (so content updates land
 *   when online, and the card still opens offline).
 * - Static assets (/_next/static, fonts, icons): cache-first.
 * - API calls are never cached.
 */
const VERSION = "gbami-v1";
const PRECACHE = ["/", "/phone", "/timeline", "/manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/_next/static/") || /\.(woff2?|png|svg|ico|webmanifest)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Pages and RSC payloads: network first with a short timeout, then cache.
  e.respondWith(
    new Promise((resolve) => {
      let done = false;
      const fallback = () =>
        caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match(url.pathname) || Response.error());
      const t = setTimeout(() => {
        if (!done) fallback().then((r) => { if (r && r.type !== "error" && !done) { done = true; resolve(r); } });
      }, 3000);
      fetch(req)
        .then((res) => {
          clearTimeout(t);
          if (res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          if (!done) { done = true; resolve(res); }
        })
        .catch(() => {
          clearTimeout(t);
          fallback().then((r) => { if (!done) { done = true; resolve(r); } });
        });
    }),
  );
});
