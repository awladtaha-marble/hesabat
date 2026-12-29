const CACHE = "taha-v1";
const FILES = ["./", "index.html"];
const LIBS = ["https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js", "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll(FILES);
    await Promise.all(LIBS.map((u) => fetch(u, { mode: "no-cors" }).then((r) => c.put(u, r)).catch(() => {})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  const own = url.origin === location.origin, lib = url.hostname === "www.gstatic.com";
  if (req.method !== "GET" || (!own && !lib)) return;
  const net = () => fetch(req).then((r) => {
    if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return r;
  });
  const saved = () => caches.match(req, { ignoreSearch: own }).then((r) => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error()));
  e.respondWith(lib ? caches.match(req).then((r) => r || net()) : net().catch(saved));
});
