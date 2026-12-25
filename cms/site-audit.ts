// “Sayt holati” → Saytni tekshirish: barcha sahifalarni (tanlangan tilda) ochib, tezlik, SEO, maxsus imkoniyatlar,
// buzilgan havolalar va og‘ir rasmlar bo‘yicha qisqa hisobot tuzadi. Tashqi xizmatlarsiz — server saytning o‘zini ochadi.
import type { Locale } from "../lib/i18n";

export type AuditCat = "speed" | "seo" | "a11y" | "links" | "images";
export type AuditIssue = { cat: AuditCat; level: "error" | "warn"; text: string; fix: string; pages: string[] };
export type AuditResult = {
  lang: Locale; scanned: number; failed: string[]; avgMs: number; slowest: { path: string; ms: number }[];
  linksChecked: number; imagesChecked: number; issues: AuditIssue[]; tookMs: number;
};

const strip = (s: string) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"))?.[1];
const ent = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const SLOW_WARN = 1500, SLOW_ERR = 3000, HEAVY_IMG = 500 * 1024, HEAVY_HTML = 450 * 1024, MAX_LINKS = 800;

export async function auditSite(lang: Locale, base?: string): Promise<AuditResult> {
  const t0 = Date.now();
  const { default: sitemap } = await import("../app/sitemap");
  const urls = (await sitemap()).map((e) => e.url).filter((u) => new URL(u).pathname.startsWith(`/${lang}/`));
  const origin = base ?? new URL(urls[0] ?? "http://localhost/").origin;
  const local = (u: string) => (base ? u.replace(/^https?:\/\/[^/]+/, base) : u);

  const issues = new Map<string, AuditIssue>();
  const add = (cat: AuditCat, level: AuditIssue["level"], text: string, fix: string, page: string) => {
    const k = `${cat}|${text}`;
    let it = issues.get(k);
    if (!it) issues.set(k, (it = { cat, level, text, fix, pages: [] }));
    if (!it.pages.includes(page)) it.pages.push(page);
  };
  const times: { path: string; ms: number }[] = [];
  const titles = new Map<string, string[]>();
  const links = new Map<string, Set<string>>(); // havola → qaysi sahifalarda
  const images = new Map<string, Set<string>>();
  const failed: string[] = [];

  const queue = [...urls];
  const worker = async () => {
    for (let u = queue.shift(); u; u = queue.shift()) {
      const p = new URL(u).pathname;
      try {
        const s = Date.now();
        const r = await fetch(local(u), { signal: AbortSignal.timeout(30_000), headers: { "User-Agent": "site-health-audit" } });
        const html = await r.text();
        const ms = Date.now() - s;
        if (!r.ok) throw new Error(String(r.status));
        times.push({ path: p, ms });
        if (ms > SLOW_ERR) add("speed", "error", `Sahifa juda sekin ochiladi (${(SLOW_ERR / 1000).toFixed(0)} s dan ko‘p)`, "Sahifadagi rasmlar va hujjatlar sonini kamaytiring; muammo davom etsa — hosting yuklamasini tekshiring.", p);
        else if (ms > SLOW_WARN) add("speed", "warn", `Sahifa sekinroq ochiladi (${(SLOW_WARN / 1000).toFixed(1)} s dan ko‘p)`, "Odatda bir martalik — qayta tekshiring. Doim sekin bo‘lsa, sahifadagi katta ro‘yxat yoki rasmlarni qisqartiring.", p);
        if (html.length > HEAVY_HTML) add("speed", "warn", `Sahifa kodi og‘ir (${Math.round(HEAVY_HTML / 1024)} KB dan ko‘p)`, "Sahifadagi matn yoki ro‘yxat juda uzun — bo‘lib chiqing yoki qisqartiring.", p);

        const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
        const body = (html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<template[\s\S]*?<\/template>/gi, "");
        // SEO
        const title = ent(strip(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ""));
        if (!title) add("seo", "error", "Sahifa sarlavhasi (title) yo‘q", "Sayt matnlari → Umumiy → meta bo‘limida shu sahifa sarlavhasini yozing.", p);
        else {
          titles.set(title, [...(titles.get(title) ?? []), p]);
          if (title.length > 70) add("seo", "warn", "Sarlavha (title) juda uzun — Google’da kesilib chiqadi (70 belgidan ko‘p)", "Sarlavhani qisqartiring (yangilik/model nomi yoki Sayt matnlari → meta).", p);
        }
        const desc = attr(head.match(/<meta[^>]+name="description"[^>]*>/i)?.[0] ?? "", "content");
        if (!desc) add("seo", "warn", "Qisqa tavsif (meta description) yo‘q", "Yangilik bo‘lsa — “Qisqa annotatsiya”; boshqa sahifalar — Sayt matnlari → meta.", p);
        else if (ent(desc).length > 170) add("seo", "warn", "Qisqa tavsif juda uzun (170 belgidan ko‘p)", "Annotatsiya yoki Sayt matnlari → meta matnini qisqartiring.", p);
        if (!/<link[^>]+rel="canonical"/i.test(head)) add("seo", "warn", "Kanonik manzil (canonical) yo‘q", "Dasturchiga xabar bering.", p);
        if (/<meta[^>]+name="robots"[^>]+noindex/i.test(head)) add("seo", "warn", "Sahifa qidiruv tizimlaridan yashirilgan (noindex)", "Ataylab bo‘lmasa — dasturchiga xabar bering.", p);
        const h1 = (body.match(/<h1[\s>]/gi) ?? []).length;
        if (h1 === 0) add("seo", "error", "Sahifada asosiy sarlavha (H1) yo‘q", "Dasturchiga xabar bering.", p);
        else if (h1 > 1) add("seo", "warn", "Sahifada bir nechta asosiy sarlavha (H1)", "Matn ichida “Sarlavha 1” ishlatilgan bo‘lsa — “Sarlavha 2”ga almashtiring.", p);
        // Maxsus imkoniyatlar
        if (!/<html[^>]+lang="/i.test(html)) add("a11y", "error", "Sahifa tili (lang) ko‘rsatilmagan", "Dasturchiga xabar bering.", p);
        for (const m of body.matchAll(/<img\b[^>]*>/gi)) {
          const tag = m[0];
          if (attr(tag, "alt") === undefined && attr(tag, "aria-hidden") !== "true") add("a11y", "error", "Rasmda tavsif (alt) yo‘q — ko‘zi ojizlar uchun o‘qilmaydi", "Fayllar → Rasmlar → shu rasm → “Rasm tavsifi (alt)” maydonini to‘ldiring.", p);
          const src = attr(tag, "src");
          if (src) {
            const abs = new URL(ent(src), origin);
            if (abs.origin === origin && !abs.pathname.endsWith(".svg")) images.set(abs.pathname + abs.search, (images.get(abs.pathname + abs.search) ?? new Set()).add(p));
          }
        }
        for (const m of body.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
          const [, a, inner] = m;
          const named = strip(inner) || attr(a, "aria-label") || attr(a, "title") || /<img[^>]+alt="[^"]+"/i.test(inner) || /<svg[^>]*aria-label=/i.test(inner);
          // tabindex="-1" — ataylab yashirilgan takroriy nusxa (masalan, logotiplar lentasi), tekshirilmaydi
          if (!named && attr(a, "tabindex") !== "-1" && attr(a, "aria-hidden") !== "true") add("a11y", "error", "Havolada matn yo‘q — ekran o‘quvchisi nima ekanini aytolmaydi", "Matn ichidagi bo‘sh havolani o‘chiring yoki unga matn yozing; boshqa joyda bo‘lsa — dasturchiga.", p);
          const href = attr(a, "href");
          if (!href || /^(#|tel:|mailto:|javascript:|data:)/i.test(href)) continue;
          let abs: URL;
          try { abs = new URL(ent(href), origin + p); } catch { add("links", "error", `Noto‘g‘ri havola: ${href.slice(0, 80)}`, "Havolani tuzating.", p); continue; }
          if (abs.origin !== origin || /^\/(admin|api\/(?!media))/.test(abs.pathname)) continue;
          const key = abs.pathname + abs.search;
          links.set(key, (links.get(key) ?? new Set()).add(p));
        }
        for (const m of body.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
          const [, a, inner] = m;
          if (!strip(inner) && !attr(a, "aria-label") && !attr(a, "title") && !attr(a, "aria-labelledby")) add("a11y", "error", "Tugmada nom yo‘q", "Dasturchiga xabar bering.", p);
        }
      } catch (e) {
        failed.push(`${p} (${(e as Error).message})`);
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));

  for (const [t, ps] of titles) if (ps.length > 1) for (const p of ps) add("seo", "warn", `Bir xil sarlavha bir nechta sahifada: «${t.slice(0, 60)}»`, "Har bir sahifaga alohida sarlavha bering.", p);

  // Ichki havolalar va rasmlar: HEAD so‘rovi (ruxsat etilmasa — GET)
  const pagesSet = new Set(urls.map((u) => new URL(u).pathname));
  const toCheck = [...links.keys()].filter((k) => !pagesSet.has(k)).slice(0, MAX_LINKS);
  const check = async (path: string) => {
    const u = origin + path;
    try {
      let r = await fetch(local(u), { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(20_000) });
      if (r.status === 405 || r.status === 501) r = await fetch(local(u), { redirect: "follow", signal: AbortSignal.timeout(20_000) });
      return { status: r.status, size: Number(r.headers.get("content-length") || 0) };
    } catch { return { status: 0, size: 0 }; }
  };
  const run = async <T,>(items: string[], fn: (x: string) => Promise<T>) => {
    const q = [...items];
    await Promise.all(Array.from({ length: 6 }, async () => { for (let x = q.shift(); x; x = q.shift()) await fn(x); }));
  };
  await run(toCheck, async (l) => {
    const { status } = await check(l);
    if (status === 0 || status >= 400) for (const p of links.get(l)!) add("links", "error", `Buzilgan havola: ${decodeURI(l).slice(0, 90)} (${status || "javob yo‘q"})`, "Havolani tuzating yoki o‘chiring (yangilik/sahifa matnida bo‘lsa — o‘sha joyda).", p);
  });
  const imgs = [...images.keys()].slice(0, MAX_LINKS);
  await run(imgs, async (src) => {
    const { status, size } = await check(src);
    const name = decodeURIComponent(src.split("?")[0].split("/").pop() ?? src);
    if (status === 0 || status >= 400) for (const p of images.get(src)!) add("images", "error", `Rasm ochilmaydi: ${name} (${status || "javob yo‘q"})`, "Rasmni qayta yuklang.", p);
    else if (size > HEAVY_IMG) for (const p of images.get(src)!) add("images", "warn", `Og‘ir rasm: ${name} — ${(size / 1024 / 1024).toFixed(1)} MB`, "Rasmni kichikroq (masalan 1600 px, JPG/WebP) qilib qayta yuklang.", p);
  });

  const order: AuditCat[] = ["links", "a11y", "seo", "speed", "images"];
  const list = [...issues.values()].sort((a, b) => Number(a.level !== "error") - Number(b.level !== "error") || order.indexOf(a.cat) - order.indexOf(b.cat) || b.pages.length - a.pages.length);
  times.sort((a, b) => b.ms - a.ms);
  return {
    lang, scanned: urls.length, failed, avgMs: times.length ? Math.round(times.reduce((s, x) => s + x.ms, 0) / times.length) : 0,
    slowest: times.slice(0, 5), linksChecked: toCheck.length, imagesChecked: imgs.length, issues: list, tookMs: Date.now() - t0,
  };
}
