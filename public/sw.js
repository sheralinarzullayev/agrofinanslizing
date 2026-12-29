// Service worker: (1) saytni telefon ekraniga o‘rnatish (PWA), (2) internet yo‘q paytda oxirgi ko‘rilgan sahifalar
// va aloqa sahifasi saqlangan nusxadan ochiladi; nusxa bo‘lmasa — “Internet aloqasi yo‘q” sahifasi.
// Sahifa har doim tarmoqdan olinadi (yangi ma’lumot); faqat tarmoq umuman bo‘lmasa — saqlangan nusxa.
// /admin, /api va ko‘rib chiqish (preview/draft) havolalariga umuman aralashmaydi.
const VERSION = "afl-v2";
const PAGES = "afl-pages-v2";
const MAX_PAGES = 25;
const OFFLINE = "/offline.html";
const PRECACHE = [OFFLINE, "/logo.svg", "/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== PAGES).map((k) => caches.delete(k))))
      .then(() => caches.open(VERSION)).then((c) => c.add(new Request(OFFLINE, { cache: "reload" })).catch(() => {}))
      .then(() => self.clients.claim()),
  );
});

const OFFLINE_TEXT = {
  uz: "Internet yo‘q — sahifaning saqlangan nusxasi ko‘rsatilmoqda.",
  oz: "Интернет йўқ — саҳифанинг сақланган нусхаси кўрсатилмоқда.",
  ru: "Нет интернета — показана сохранённая копия страницы.",
  en: "You are offline — showing a saved copy of this page.",
};
/** Saqlangan nusxa tepasiga “Internet yo‘q” yozuvi (sahifa skriptlari yuklanmasa ham ko‘rinadi) */
async function markOffline(res, url) {
  const l = url.pathname.split("/")[1];
  const text = OFFLINE_TEXT[l] || OFFLINE_TEXT.uz;
  // CSS orqali (body::before) — sahifa HTML’i o‘zgarmaydi, React gidratsiyasiga xalaqit bermaydi
  const css = `body::before{content:${JSON.stringify(text)};display:block;position:sticky;top:0;z-index:70;background:#111;color:#fff;padding:8px 16px;text-align:center;font:700 14px/1.4 system-ui,sans-serif}`;
  // Skriptlarsiz: oflaynda yuklanmagan JS bo‘laklari sahifani xato oynasiga almashtirmasligi uchun (matn, telefon, havolalar ishlaydi)
  const html = (await res.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace("</head>", `<style id="offline-copy">${css}</style></head>`);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
const skip = (url) => url.pathname.startsWith("/admin") || url.pathname.startsWith("/api") || /preview|draft/i.test(url.search);
/** Nusxa kaliti: ?source=pwa kabi parametrlarsiz */
const keyOf = (url) => url.origin + url.pathname;

async function savePage(url, res) {
  if (!res.ok || res.type !== "basic" || !(res.headers.get("content-type") || "").includes("text/html")) return;
  const c = await caches.open(PAGES);
  await c.put(keyOf(url), res);
  const keys = await c.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_PAGES))) await c.delete(k);
}

self.addEventListener("message", (e) => {
  // Sahifa ochilganda: shu tildagi bosh sahifa va aloqa sahifasini oldindan saqlab qo‘yish
  if (e.data?.type !== "warm" || !Array.isArray(e.data.urls)) return;
  e.waitUntil(Promise.all(e.data.urls.slice(0, 5).map(async (u) => {
    try {
      const url = new URL(u, self.location.origin);
      if (url.origin !== self.location.origin || skip(url)) return;
      const c = await caches.open(PAGES);
      if (await c.match(keyOf(url))) return;
      const res = await fetch(url, { credentials: "same-origin" });
      const html = await res.clone().text();
      await savePage(url, res);
      // Sahifa uslublari (CSS) ham oflaynda kerak
      const st = await caches.open(VERSION);
      for (const css of new Set(html.match(/\/_next\/static\/[^"'\s)]+\.css/g) || []))
        if (!(await st.match(css))) await st.add(css).catch(() => {});
    } catch { /* */ }
  })));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || skip(url)) return;

  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        e.waitUntil(savePage(url, res.clone()).catch(() => {}));
        return res;
      } catch {
        const cached = await caches.match(keyOf(url), { cacheName: PAGES });
        return cached ? markOffline(cached, url) : (await caches.match(OFFLINE));
      }
    })());
    return;
  }
  if (PRECACHE.includes(url.pathname)) {
    e.respondWith(caches.match(url.pathname).then((hit) => hit || fetch(req)));
    return;
  }
  // Next.js’ning nomida xesh bo‘lgan fayllari o‘zgarmaydi — keshdan (saqlangan sahifalar oflaynda ham chiroyli ochilishi uchun)
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/fonts/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      })),
    );
  }
});
