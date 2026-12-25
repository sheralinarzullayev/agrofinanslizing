// Service worker: (1) saytni telefon ekraniga o‘rnatish (PWA), (2) internet yo‘q paytda “Internet aloqasi yo‘q” sahifasi.
// Sahifalar keshlanmaydi (har doim yangi ma’lumot) — faqat oflayn sahifa, logotip va Next.js’ning o‘zgarmas fayllari.
// /admin va /api ga umuman aralashmaydi.
const VERSION = "afl-v1";
const OFFLINE = "/offline.html";
const PRECACHE = [OFFLINE, "/logo.svg", "/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => caches.open(VERSION)).then((c) => c.add(new Request(OFFLINE, { cache: "reload" })).catch(() => {}))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api")) return;

  // Sahifa: har doim tarmoqdan; internet yo‘q bo‘lsa — oflayn sahifa
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
    return;
  }
  // Oflayn sahifa uchun logotip va belgi — keshdan
  if (PRECACHE.includes(url.pathname)) {
    e.respondWith(caches.match(url.pathname).then((hit) => hit || fetch(req)));
    return;
  }
  // Next.js’ning nomida xesh bo‘lgan fayllari o‘zgarmaydi — keshdan
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
  }
});
