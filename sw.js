// 有網路時一律拿最新版，沒網路時用上次存下來的版本。
const CACHE = "kr-shopping";
const FILES = ["./", "style.css", "data.js", "app.js", "manifest.webmanifest", "icons/icon-192.png",
  "fonts/round-500.woff2", "fonts/round-800.woff2", "fonts/round-900.woff2",
  ...["anua", "skin1004-ampoule", "melamate", "exoproxyl", "skin1004-toner", "mediheal", "spao-yellow", "spao-purple", "spao-raglan", "lotteria", "sulwhasoo-first", "sulwhasoo-ginseng", "medicube", "booster-cleanser"].map((n) => `img/${n}.webp`),
  ...["bag", "chiikawa", "chiikawa-flag", "fan", "flower", "hachiware", "knot", "spoon", "star-blue", "star-pink", "star-purple", "star-yellow", "usagi"].map((n) => `deco/${n}.webp`)];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
