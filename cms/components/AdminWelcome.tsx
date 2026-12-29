// Admin bosh paneli tepasidagi blok: salomlashish, tez amallar, sayt holati va “Saytdagi qaysi joy qayerda” yo‘riqnomasi.
// Server komponent — ma’lumot to‘g‘ridan-to‘g‘ri bazadan olinadi, alohida so‘rov kerak emas.
import type { Payload } from "payload";
import { readLastSync } from "@/lib/sync-status";
import { listBackups } from "@/cms/backup";
import { WhatsNewLink } from "./AdminProvider";

type Props = { payload: Payload; user?: { name?: string | null; email?: string } | null };

const TZ = "Asia/Tashkent";
const fmt = (d: Date, withTime = true) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) }).format(d).replace(",", "");

function ago(iso: string | null): { text: string; tone: "ok" | "warn" | "bad" } {
  if (!iso) return { text: "hali bo‘lmagan", tone: "warn" };
  const h = (Date.now() - Date.parse(iso)) / 3_600_000;
  const text = h < 1 ? "1 soatdan kam oldin" : h < 24 ? `${Math.floor(h)} soat oldin` : `${Math.floor(h / 24)} kun oldin`;
  return { text, tone: h < 13 ? "ok" : h < 48 ? "warn" : "bad" };
}

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hour12: false }).format(new Date()));
  return h < 5 ? "Xayrli tun" : h < 11 ? "Xayrli tong" : h < 18 ? "Xayrli kun" : "Xayrli kech";
}

async function count(payload: Payload, collection: Parameters<Payload["count"]>[0]["collection"], where: Parameters<Payload["count"]>[0]["where"]) {
  try { return (await payload.count({ collection, where, overrideAccess: true })).totalDocs; } catch { return null; }
}

const ACTIONS: { href: string; icon: string; title: string; hint: string }[] = [
  { href: "/admin/collections/news/create/", icon: "📰", title: "Yangilik qo‘shish", hint: "Matn, rasm, nashr vaqti" },
  { href: "/admin/collections/promotions/create/", icon: "🏷️", title: "Aksiya qo‘shish", hint: "Muddati o‘tsa o‘zi yopiladi" },
  { href: "/admin/collections/documents/", icon: "📄", title: "Hujjat yuklash", hint: "Bir nechta PDF birdan" },
  { href: "/admin/collections/car-models/", icon: "🚗", title: "Elektromobillar", hint: "Narx, rasm, tavsif" },
  { href: "/admin/globals/company/", icon: "☎️", title: "Telefon va manzil", hint: "Aloqa, ish vaqti, xarita" },
  { href: "/admin/globals/site-health/", icon: "🩺", title: "Sayt holati", hint: "To‘ldirilmagan joylar, xatolar" },
];

const MAP: { page: string; where: string; href: string }[] = [
  { page: "Bosh sahifa: katta rasm, raqamlar, bloklar", where: "Kontent → Sahifa bloklari / Saytdagi fotolar", href: "/admin/globals/home-blocks/" },
  { page: "Menyu, futer, tugmalardagi yozuvlar", where: "Sayt matnlari → Matnlar: umumiy", href: "/admin/globals/texts-general/" },
  { page: "Lizing shartlari (muddat, boshlang‘ich to‘lov)", where: "Sozlamalar → Lizing shartlari", href: "/admin/globals/leasing/" },
  { page: "Aksiyadorlar bo‘limlari matni (kengash, komissiya…)", where: "Ochiq ma’lumotlar → Aksiyadorlar bo‘limlari", href: "/admin/collections/shareholder-pages/" },
  { page: "Hisobotlar, muhim faktlar, ustav", where: "openinfo.uz’dan o‘zi keladi; qo‘lda — Aksiyadorlar hujjatlari", href: "/admin/collections/documents/" },
  { page: "Viloyat menejerlari va xarita", where: "Kontent → Viloyat menejerlari", href: "/admin/globals/managers/" },
  { page: "Qor, bayram banneri", where: "Kontent → Bezaklar", href: "/admin/globals/decorations/" },
];

export default async function AdminWelcome({ payload, user }: Props) {
  const now = new Date().toISOString();
  const [published, drafts, scheduled, promos, vacancies, docs] = await Promise.all([
    count(payload, "news", { _status: { equals: "published" } }),
    count(payload, "news", { _status: { equals: "draft" } }),
    count(payload, "news", { and: [{ _status: { equals: "published" } }, { publishAt: { greater_than: now } }] }),
    count(payload, "promotions", { and: [{ enabled: { equals: true } }, { or: [{ endDate: { exists: false } }, { endDate: { greater_than_equal: now } }] }] }),
    count(payload, "vacancies", { active: { equals: true } }),
    count(payload, "documents", { hidden: { not_equals: true } }),
  ]);
  const sync = ago(readLastSync());
  let backup: { text: string; tone: "ok" | "warn" | "bad" } = { text: "hali bo‘lmagan", tone: "warn" };
  try {
    const b = listBackups()[0];
    if (b) {
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
      const days = Math.round((Date.parse(today) - Date.parse(b.date)) / 86_400_000);
      backup = { text: days <= 0 ? "bugun" : days === 1 ? "kecha" : `${days} kun oldin`, tone: days <= 1 ? "ok" : days <= 3 ? "warn" : "bad" };
    }
  } catch { /* zaxira papkasi yo‘q */ }
  const name = user?.name?.trim().split(/\s+/)[0];

  const stats: { label: string; value: string; sub?: string; href: string; tone?: "ok" | "warn" | "bad" }[] = [
    { label: "Yangiliklar saytda", value: String(published ?? "—"), sub: [drafts ? `${drafts} qoralama` : "", scheduled ? `${scheduled} rejada` : ""].filter(Boolean).join(" · ") || undefined, href: "/admin/collections/news/" },
    { label: "Faol aksiyalar", value: String(promos ?? "—"), href: "/admin/collections/promotions/" },
    { label: "Ochiq vakansiyalar", value: String(vacancies ?? "—"), href: "/admin/collections/vacancies/" },
    { label: "Aksiyadorlar hujjatlari", value: String(docs ?? "—"), href: "/admin/collections/documents/" },
    { label: "openinfo.uz bilan sinxron", value: sync.text, href: "/admin/collections/documents/", tone: sync.tone },
    { label: "Oxirgi zaxira nusxa", value: backup.text, href: "/admin/globals/site-health/", tone: backup.tone },
  ];

  return (
    <section className="afl-welcome" aria-label="Bosh panel">
      <div className="afl-welcome__head">
        <div>
          <h1 className="afl-welcome__title">{greeting()}{name ? `, ${name}` : ""}!</h1>
          <p className="afl-welcome__date">Bugun {fmt(new Date(), false)} · Toshkent vaqti</p>
        </div>
        <div className="afl-welcome__btns">
          <WhatsNewLink />
          <a className="afl-btn afl-btn--ghost" href="/uz/" target="_blank" rel="noopener">Saytni ochish ↗</a>
        </div>
      </div>

      <h2 className="afl-h2">Tez amallar</h2>
      <div className="afl-actions">
        {ACTIONS.map((a) => (
          <a key={a.href} className="afl-action" href={a.href}>
            <span className="afl-action__icon" aria-hidden="true">{a.icon}</span>
            <span><strong>{a.title}</strong><small>{a.hint}</small></span>
          </a>
        ))}
      </div>

      <h2 className="afl-h2">Sayt holati</h2>
      <div className="afl-stats">
        {stats.map((s) => (
          <a key={s.label} className={`afl-stat${s.tone ? ` afl-stat--${s.tone}` : ""}`} href={s.href}>
            <span className="afl-stat__label">{s.label}</span>
            <span className="afl-stat__value">{s.value}</span>
            {s.sub && <span className="afl-stat__sub">{s.sub}</span>}
          </a>
        ))}
      </div>

      <details className="afl-map">
        <summary>Saytdagi qaysi joy admin’da qayerda o‘zgartiriladi?</summary>
        <ul>
          {MAP.map((m) => (
            <li key={m.page}><span>{m.page}</span><a href={m.href}>{m.where} →</a></li>
          ))}
        </ul>
        <p className="afl-map__note">Har bir matn 4 tilda yonma-yon: O‘Z, Ўз, РУ, EN. Kirillcha (Ўз) bo‘sh qolsa, O‘Z dan avtomatik yoziladi. Saqlagach sayt darhol yangilanadi.</p>
      </details>

      <h2 className="afl-h2 afl-h2--sections">Barcha bo‘limlar</h2>
    </section>
  );
}
