// 有網路時一律拿最新版，沒網路時用上次存下來的版本。版本號由 tools/stamp.py 產生。
const VERSION = "a5ac1cb574";
const CACHE = `kr-shopping-${VERSION}`;
const FILES = ["./", "style.css?v=a3064fd6ea", "data.js?v=52d499d290", "app.js?v=f22b05c0f1", "manifest.webmanifest", "icons/icon-192.png",
  "fonts/round-500.woff2?v=36f845db53", "fonts/round-800.woff2?v=a41834ad82", "fonts/round-900.woff2?v=1d4807759c",
  ...["anua", "skin1004-ampoule", "melamate", "exoproxyl", "skin1004-toner", "mediheal", "spao-yellow", "spao-purple", "spao-raglan", "lotteria", "sulwhasoo-first", "sulwhasoo-ginseng", "medicube", "booster-cleanser"].map((n) => `img/${n}.webp`),
  ...["bag", "chiikawa", "chiikawa-flag", "fan", "flower", "hachiware", "knot", "spoon", "star-blue", "star-pink", "star-purple", "star-yellow", "usagi"].map((n) => `deco/${n}.webp`)];
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => e.waitUntil(caches.keys()
  .then((keys) => Promise.all(keys.filter((k) => k.startsWith("kr-shopping") && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const page = request.mode === "navigate";
  // no-cache：每次都先問伺服器有沒有新版，不直接拿手機暫存的舊檔。
  e.respondWith(fetch(request.url, { cache: "no-cache" }).catch(() => caches.open(CACHE)
    .then((c) => c.match(page ? "./" : request, { ignoreSearch: page }).then((r) => r || c.match(request, { ignoreSearch: true })))
    .then((r) => r || Response.error())));
});
