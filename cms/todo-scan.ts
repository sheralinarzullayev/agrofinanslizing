// “Sayt holati” → to‘ldirilmagan joylar: saytning barcha sahifalarini (tanlangan tilda) ochib,
// [TO‘LDIRING], [TASDIQLANG], [FOTO YUKLANG] kabi sariq belgilarni yig‘adi va har biri qayerda tuzatilishini ko‘rsatadi.
// Sahifalar ro‘yxati — sitemap.xml bilan bir xil (app/sitemap.ts).
import type { Locale } from "../lib/i18n";

export type TodoItem = { text: string; hint: string; pages: { path: string; title: string }[] };
export type TodoResult = { lang: Locale; scanned: number; failed: string[]; items: TodoItem[] };

const decode = (s: string) =>
  s.replace(/<!--.*?-->/g, "").replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();

/** Belgidan oldingi eng yaqin matn bo‘lagi (masalan “Bank rekvizitlari”, FAQ savoli) */
const label = (html: string) => {
  const parts = html.replace(/<!--.*?-->/g, "").split(/<[^>]+>/).map((x) => decode(x).replace(/[:\s]+$/, "").trim()).filter((x) => x.length > 1);
  return (parts.at(-1) ?? "").slice(0, 90);
};

/** Kompaniya ma’lumotlari va boshqa maydonlar uchun — kalit so‘z bo‘yicha */
const FIELD_HINTS: [RegExp, string][] = [
  [/ish vaqti|иш вақти|часы работы|working hours/i, "Sozlamalar → Kompaniya va aloqa → “Ish jadvali” (yoki “Ish vaqti (matn)”)"],
  [/bank/i, "Sozlamalar → Kompaniya va aloqa → Rekvizitlar → Bank rekvizitlari"],
  [/litsenziya|guvohnoma/i, "Sozlamalar → Kompaniya va aloqa → Rekvizitlar → Litsenziya"],
  [/openinfo/i, "Sozlamalar → Kompaniya va aloqa → Rekvizitlar → openinfo.uz sahifasi URL"],
  [/manzil/i, "Sozlamalar → Kompaniya va aloqa → To‘liq manzil"],
  [/telegram/i, "Sozlamalar → Kompaniya va aloqa → Telegram havolasi"],
  [/email/i, "Sozlamalar → Kompaniya va aloqa → Email"],
  [/narx|%dan/i, "Elektromobillar → model → “Narxi …dan (so‘m)”"],
];

export async function scanTodos(lang: Locale, base?: string): Promise<TodoResult> {
  const [{ default: sitemap }, { getDict }, { PARTS, TAB_LABELS }] = await Promise.all([
    import("../app/sitemap"),
    import("../lib/i18n"),
    import("./globals/SiteTexts"),
  ]);
  const urls = (await sitemap()).map((e) => e.url).filter((u) => new URL(u).pathname.startsWith(`/${lang}/`));
  const dict = getDict(lang) as unknown as Record<string, unknown>;

  // Matn lug‘atdan bo‘lsa — “Sayt matnlari”dagi joyi
  const dictHint = (text: string): string | null => {
    const found: string[] = [];
    const walk = (v: unknown, p: string[]) => {
      if (found.length > 2) return;
      if (typeof v === "string") { if (v.includes(text)) found.push(p.join(" → ")); }
      else if (Array.isArray(v)) v.forEach((x, i) => walk(x, [...p, String(i + 1)]));
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, [...p, k]);
    };
    walk(dict, []);
    if (!found.length) return null;
    return found.map((f) => {
      const [top, ...rest] = f.split(" → ");
      const part = PARTS.find((x) => (x.sections as string[]).includes(top));
      return `Sayt matnlari → ${part?.label ?? "?"} → “${TAB_LABELS[top] ?? top}”${rest.length ? ` → ${rest.join(" → ")}` : ""}`;
    }).join("; ");
  };

  const byText = new Map<string, TodoItem>();
  const failed: string[] = [];
  const queue = [...urls];
  const worker = async () => {
    for (let u = queue.shift(); u; u = queue.shift()) {
      const url = base ? u.replace(/^https?:\/\/[^/]+/, base) : u;
      const p = new URL(u).pathname;
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { "User-Agent": "site-health-scan" } });
        if (!r.ok) throw new Error(String(r.status));
        const html = await r.text();
        const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
        const title = decode(body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? p);
        for (const m of body.matchAll(/<mark class="todo"[^>]*>([\s\S]*?)<\/mark>/g)) {
          const text = decode(m[1]);
          if (!text) continue;
          // Belgi faqat “[TO‘LDIRING]” bo‘lsa — oldidagi yorliq (masalan “Bank rekvizitlari:”) bilan ajratamiz
          const bare = !/[:(]/.test(text);
          const ctx = bare ? label(body.slice(Math.max(0, m.index! - 1500), m.index)) : "";
          const key = ctx ? `${ctx}: ${text}` : text;
          let it = byText.get(key);
          if (!it) {
            const inner = text.replace(/^\[|\]$/g, "");
            const adm = inner.match(/admin panelda “([^”]+)”/)?.[1] ?? inner.match(/\(admin → ([^)]+)\)/)?.[1];
            const modelPage = /^\/[a-z]{2}\/elektromobillar\/[^/]+\/$/.test(p);
            const field = bare ? (ctx.length <= 40 ? ctx : "") : inner.length <= 25 ? inner : "";
            const hint = (adm ? `Kontent → ${adm}` : null)
              ?? (/^TEKSHIRING/.test(inner) ? "Elektromobillar → model: batareya qiymatini tekshiring va “Batareya qiymati tekshirilishi kerak” belgisini olib tashlang" : null)
              ?? (/^FOTO YUKLANG/.test(inner) ? (/model/i.test(inner) ? "Elektromobillar → model → Galereya (5+ foto)" : "Kontent → Saytdagi fotolar") : null)
              ?? (/menejer/i.test(inner) ? "Kontent → Viloyat menejerlari" : null)
              ?? (field ? FIELD_HINTS.find(([re]) => re.test(field))?.[1] : null)
              ?? (modelPage ? `Elektromobillar → har bir model (sahifalar ro‘yxati pastda) → ${bare && ctx ? `“${ctx}”` : "narx / boshlang‘ich to‘lov"} maydoni` : null)
              ?? dictHint(bare ? ctx : text)
              ?? (p.includes("/aksiyalar/") ? (bare ? `Elektromobillar → ${ctx} → “Narxi …dan (so‘m)”` : "Kontent → Aksiyalar → shu aksiya shartlari") : null)
              ?? FIELD_HINTS.find(([re]) => re.test(inner))?.[1]
              ?? "Tegishli bo‘lim (sahifani oching va matnni toping)";
            it = { text: key, hint, pages: [] };
            byText.set(key, it);
          }
          if (!it.pages.some((x) => x.path === p)) it.pages.push({ path: p, title });
        }
      } catch (e) {
        failed.push(`${p} (${(e as Error).message})`);
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  const items = [...byText.values()].sort((a, b) => b.pages.length - a.pages.length);
  return { lang, scanned: urls.length, failed, items };
}
