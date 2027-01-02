const CACHE = "hesabat-v1";
const FB = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
const FILES = ["./", "index.html", "manifest.json", "icon.png",
  FB + "app-compat.js", FB + "auth-compat.js", FB + "firestore-compat.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("hesabat-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const own = req.url.startsWith(self.registration.scope);
  if (!own && !req.url.startsWith(FB)) return;
  const save = (res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
    return res;
  };
  const cached = () => caches.match(req, { ignoreSearch: own });
  // ملفات البرنامج: من النت الأول عشان التحديثات توصل، ولو مفيش نت من المحفوظ
  e.respondWith(own
    ? fetch(req).then(save).catch(() => cached().then((r) => r || caches.match("index.html")))
    : cached().then((r) => r || fetch(req).then(save)));
});
