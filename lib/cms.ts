import "server-only";
import { versioned } from "@/lib/cms-version";
import { tashkentDay } from "@/lib/alphabet";
import { youtubeId } from "@/lib/youtube";
import { formatPhone, phoneDigits } from "@/lib/format";
import type { RegionId } from "@/lib/uz-regions";
import { ALL_BLOCKS, type PageBlock } from "@/cms/globals/HomeBlocks";
import { getPayload } from "payload";
import config from "@payload-config";
import type { CarModel } from "@/content/models";
import type { Locale } from "@/lib/i18n";

type L10n = Record<Locale, string | null>;
export type Img = { url: string; large: string; alt: L10n; width: number | null; height: number | null } | null;

export type Manager = { name: string; phone: string; phoneDisplay: string; regions: RegionId[]; telegramUrl: string | null };
export type Holiday = "navruz" | "mustaqillik" | "yangiyil" | "ramazon" | "qurbon";
export type Schedule = { wd: [string, string]; sat: [string, string] | null; sun: [string, string] | null };

export type Site = {
  company: {
    phone: string; phoneDisplay: string; email: string | null; telegramUrl: string | null; closedNotice: boolean;
    address: L10n; hours: L10n; geo: { lat: number; lng: number };
    inn: string | null; bankDetails: string | null; license: string | null; openinfoUrl: string | null;
    /** Guvohnoma fayli (PDF yoki rasm) manzili */
    licenseUrl: string | null;
    /** Ish jadvali (Toshkent vaqti): [dan, gacha] yoki null — dam olish. Dushanba–Juma bo‘sh bo‘lsa — null */
    schedule: Schedule | null;
    /** Ofisga qanday kelish (bo‘sh qatorlar ko‘rsatilmaydi) */
    howTo: { metro: L10n; landmark: L10n; parking: L10n; photo: Img };
    /** Tashkil topgan sana (YYYY-MM-DD) yoki null; yubiley nishoni yoqilganmi */
    foundedDate: string | null; jubileeBadge: boolean;
  };
  leasing: {
    termConfirmed: boolean; downConfirmed: boolean; currencyConfirmed: boolean; downPercent: number; termMin: number; termMax: number;
    insurance: L10n; earlyRepayment: L10n; reviewDays: number | null;
  };
  promo: { slug: string; title: L10n; enabled: boolean; startDate: string | null; endDate: string | null; downPercent: number; models: string[] } | null;
  analytics: { gtmId: string };
  photos: { hero: Img; about: Img; og: Img; drive: Img };
  partners: { title: L10n; speed: "slow" | "medium" | "fast"; items: { logo: string; name: L10n; url: string | null }[] };
  /** Viloyat menejerlari (admin → Viloyat menejerlari) */
  managers: Manager[];
  /** Bayram banneri: auto (sanaga qarab) yoki aniq bayram; off — yo‘q */
  holiday: "auto" | "off" | Holiday;
  /** Hayitlar sanasi (Toshkent kuni, YYYY-MM-DD) — har yili admin kiritadi */
  holidayDates: { ramazon: string | null; qurbon: string | null };
  snow: { amount: "light" | "medium" | "heavy"; until: string | null } | null;
  festive: boolean;
  sunTheme: boolean;
  /** Sahifalar orasida o‘tishda yuqoridagi yuklanish chizig‘i (standart: yoqilgan) */
  progressBar: boolean;
  /** Sahifa bloklari: false — yashirilgan (admin → Sahifa bloklari) */
  blocks: Record<PageBlock, boolean>;
};

const LOCALES: Locale[] = ["uz", "oz", "ru", "en"];
/* eslint-disable @typescript-eslint/no-explicit-any */
const l10n = (v: any): L10n => Object.fromEntries(LOCALES.map((l) => [l, (v && typeof v === "object" ? v[l] : v) || null])) as L10n;
/** Payload fayl URL’i: domensiz va oxirgi “/”siz (aks holda 308 yo‘naltirish) */
const fileUrl = (u: string) => u.replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "");

const day = (v: any): string | null => (v ? String(v).slice(0, 10) : null);

const img = (m: any): Img =>
  m && typeof m === "object" && m.url
    ? { url: fileUrl(m.sizes?.card?.url || m.url), large: fileUrl(m.sizes?.large?.url || m.url), alt: l10n(m.alt), width: m.sizes?.card?.width ?? m.width ?? null, height: m.sizes?.card?.height ?? m.height ?? null }
    : null;

const span = (a?: string | null, b?: string | null): [string, string] | null => (a && b ? [a, b] : null);
const schedule = (c: any): Schedule | null => {
  const wd = span(c?.wdFrom, c?.wdTo);
  return wd ? { wd, sat: span(c?.satFrom, c?.satTo), sun: span(c?.sunFrom, c?.sunTo) } : null;
};

async function load(): Promise<{ site: Site; models: CarModel[] }> {
  const payload = await getPayload({ config });
  const [c, ls, promos, cars, ph, pt, dc, hb, mg] = await Promise.all([
    payload.findGlobal({ slug: "company", depth: 1 }) as Promise<any>,
    payload.findGlobal({ slug: "leasing", depth: 0 }) as Promise<any>,
    payload.find({ collection: "promotions", depth: 1, limit: 1, sort: "-startDate", where: { enabled: { equals: true } } }),
    payload.find({ collection: "car-models", depth: 1, limit: 500, sort: "order" }),
    payload.findGlobal({ slug: "site-photos", depth: 1 }) as Promise<any>,
    payload.findGlobal({ slug: "partners", depth: 1 }) as Promise<any>,
    payload.findGlobal({ slug: "decorations", depth: 0 }) as Promise<any>,
    payload.findGlobal({ slug: "home-blocks", depth: 0 }) as Promise<any>,
    payload.findGlobal({ slug: "managers", depth: 0 }) as Promise<any>,
  ]);
  const p: any = promos.docs[0];
  const promoSlugs: string[] = (p?.models || []).map((m: any) => (typeof m === "object" ? m.slug : null)).filter(Boolean);

  const site: Site = {
    company: {
      phone: c.phone, phoneDisplay: c.phoneDisplay, email: c.email || null, telegramUrl: c.telegramUrl || null, closedNotice: c.closedNotice !== false,
      address: l10n(c.address), hours: l10n(c.hours), schedule: schedule(c), geo: { lat: c.lat ?? 41.283011, lng: c.lng ?? 69.220139 },
      inn: c.inn || null, bankDetails: c.bankDetails || null, license: c.license || null, openinfoUrl: c.openinfoUrl || null,
      licenseUrl: typeof c.licenseFile?.value === "object" && c.licenseFile.value?.url ? fileUrl(c.licenseFile.value.url) : null,
      howTo: { metro: l10n(c.metro), landmark: l10n(c.landmark), parking: l10n(c.parking), photo: img(c.entrancePhoto) },
      foundedDate: c.foundedDate ? new Date(Date.parse(c.foundedDate) + 5 * 3600_000).toISOString().slice(0, 10) : null, jubileeBadge: c.jubileeBadge !== false,
    },
    leasing: {
      termConfirmed: !!ls.termConfirmed, downConfirmed: !!ls.downConfirmed, currencyConfirmed: !!ls.currencyConfirmed, downPercent: typeof ls.downPercent === "number" ? ls.downPercent : 10, termMin: typeof ls.termMin === "number" ? ls.termMin : 12, termMax: typeof ls.termMax === "number" ? ls.termMax : 60,
      insurance: l10n(ls.insurance), earlyRepayment: l10n(ls.earlyRepayment), reviewDays: ls.reviewDays ?? null,
    },
    promo: p ? { slug: p.slug, title: l10n(p.title), enabled: !!p.enabled, startDate: day(p.startDate), endDate: day(p.endDate), downPercent: p.downPercent ?? 0, models: promoSlugs } : null,
    analytics: { gtmId: c.gtmId || "GTM-MKSWHB9" },
    photos: {
      hero: img(ph?.hero), about: img(ph?.about), og: img(ph?.og), drive: img(ph?.driveCar),
    },
    partners: {
      title: l10n(pt?.title),
      speed: (["slow", "fast"].includes(pt?.speed) ? pt.speed : "medium") as "slow" | "medium" | "fast",
      items: (pt?.items || [])
        .filter((it: any) => it?.logo && typeof it.logo === "object" && it.logo.url)
        .map((it: any) => ({ logo: fileUrl(it.logo.sizes?.card?.url || it.logo.url), name: l10n(it.name), url: it.url || null })),
    },
    managers: (mg?.items ?? []).filter((m: any) => m?.name && m?.phone && m?.regions?.length).map((m: any) => {
      const phone = String(m.phone).replace(/[\s()-]/g, "");
      return { name: m.name, phone, phoneDisplay: formatPhone(phoneDigits(phone)), regions: m.regions, telegramUrl: m.telegram || null };
    }),
    holiday: (["off", "navruz", "mustaqillik", "yangiyil", "ramazon", "qurbon"].includes(dc?.holiday) ? dc.holiday : "auto") as Site["holiday"],
    holidayDates: { ramazon: dc?.ramazonDate ? tashkentDay(dc.ramazonDate) : null, qurbon: dc?.qurbonDate ? tashkentDay(dc.qurbonDate) : null },
    festive: dc?.festive !== false,
    sunTheme: dc?.sunTheme !== false,
    snow: dc?.snow
      ? { amount: (["light", "heavy"].includes(dc.snowAmount) ? dc.snowAmount : "medium") as "light" | "medium" | "heavy", until: dc.snowUntil ? tashkentDay(dc.snowUntil) : null }
      : null,
    progressBar: dc?.progressBar !== false,
    blocks: Object.fromEntries(ALL_BLOCKS.map((k) => [k, hb?.[k] !== false])) as Record<PageBlock, boolean>,
  };

  const models: CarModel[] = cars.docs.map((d: any) => ({
    slug: d.slug, brand: d.brand, name: d.name, year: d.year ?? null, body: d.body ?? null, priceFrom: d.priceFrom ?? null,
    availability: d.availability ?? null, published: !!d.published, popular: !!d.popular, promo: promoSlugs.includes(d.slug),
    rangeKm: d.rangeKm ?? null, topSpeedKmh: d.topSpeedKmh ?? null, batteryKwh: d.batteryKwh ?? null, batteryNeedsCheck: !!d.batteryNeedsCheck,
    powerKw: d.powerKw ?? null, accel0100s: d.accel0100s ?? null, seats: d.seats ?? null,
    dimensionsMm: d.lengthMm && d.widthMm && d.heightMm ? [d.lengthMm, d.widthMm, d.heightMm] : null,
    chargeNormalH: d.chargeNormalH ?? null, chargeFastMin: d.chargeFastMin ?? null,
    chargeFastRange: d.chargeFastFrom != null && d.chargeFastTo != null ? [d.chargeFastFrom, d.chargeFastTo] : null,
    video: d.video ? youtubeId(d.video) : null,
    images: (d.gallery || []).filter((g: any) => g && typeof g === "object" && g.url).map((g: any) => ({ url: fileUrl(g.sizes?.large?.url || g.url), alt: (typeof g.alt === "object" ? g.alt?.uz : g.alt) || d.name })),
  }));
  return { site, models };
}

/** Sayt ma’lumotlari (kesh: admin panelda saqlanganda yangilanadi — lib/cms-version.ts) */
export const getData = versioned(load);

/* ---------- Aksiyadorlar bo‘limi ---------- */
export type ShDoc = {
  id: string; title: L10n; section: string; docType: string; year: number; period: string | null;
  publishedAt: string; url: string; filename: string; size: number | null;
  /** PDF o‘rniga tashqi sahifa (openinfo.uz’dagi muhim fakt) */
  external: string | null;
};
export type OrgRaw = { id: string; title: L10n; person: string | null; note: L10n; children: OrgRaw[] };
export type ShData = { docs: ShDoc[]; pages: Record<string, Record<Locale, unknown | null>>; org: OrgRaw[] };
const orgNodes = (a: any[] | null | undefined, pre = "o"): OrgRaw[] =>
  (a ?? []).filter((n) => n?.title?.uz).map((n, i) => ({
    id: `${pre}-${n.id ?? i}`, title: l10n(n.title), person: n.person || null, note: l10n(n.note), children: orgNodes(n.units ?? n.subunits, `${pre}-${n.id ?? i}`),
  }));

async function loadSh(): Promise<ShData> {
  const payload = await getPayload({ config });
  const [docs, pages, org] = await Promise.all([
    payload.find({ collection: "documents", depth: 1, limit: 5000, sort: "-publishedAt", pagination: false }),
    payload.find({ collection: "shareholder-pages", depth: 1, limit: 100, pagination: false }),
    payload.findGlobal({ slug: "org-structure", depth: 0 }) as Promise<any>,
  ]);
  return {
    docs: (docs.docs as any[])
      .filter((d) => !d.hidden && ((d.file && typeof d.file === "object" && d.file.url) || d.externalUrl))
      .map((d) => {
        const f = d.file && typeof d.file === "object" && d.file.url ? d.file : null;
        return {
          id: String(d.id), title: l10n(d.title), section: d.section, docType: d.docType, year: d.year, period: d.period || null,
          publishedAt: day(d.publishedAt) || "", url: f ? fileUrl(f.url) : d.externalUrl, filename: f?.filename ?? "", size: f?.filesize ?? null,
          external: f ? null : d.externalUrl,
        };
      }),
    pages: Object.fromEntries((pages.docs as any[]).map((p) => [p.section, Object.fromEntries(LOCALES.map((l) => [l, p.body?.[l] ?? null]))])),
    org: orgNodes(org?.nodes),
  };
}

/** Aksiyadorlar hujjatlari va bo‘lim matnlari (kesh: lib/cms-version.ts) */
export const getShData = versioned(loadSh);

/* ---------- Yangiliklar, vakansiyalar, aksiyalar arxivi ---------- */
export type NewsItem = { slug: string; title: L10n; excerpt: L10n; content: Record<Locale, unknown | null>; category: string; publishedAt: string; updatedAt: string; image: Img; publishAt?: string | null };
export type Vacancy = { id: string; title: L10n; location: L10n; employment: L10n; description: Record<Locale, unknown | null> };
export type PromoItem = { slug: string; title: L10n; enabled: boolean; startDate: string | null; endDate: string | null; downPercent: number; models: string[] };
export type Content = { news: NewsItem[]; vacancies: Vacancy[]; promotions: PromoItem[] };

const perLocale = (v: any): Record<Locale, unknown | null> => Object.fromEntries(LOCALES.map((l) => [l, v?.[l] ?? null])) as Record<Locale, unknown | null>;

const mapNews = (n: any): NewsItem => ({
  slug: n.slug, title: l10n(n.title), excerpt: l10n(n.excerpt), content: perLocale(n.content), category: n.category,
  publishedAt: day(n.publishedAt) || "", updatedAt: day(n.updatedAt) || day(n.publishedAt) || "", image: img(n.image),
  publishAt: n.publishAt || null,
});

/** Ko‘rish rejimi (admin → “Ko‘rish”): yangilikning eng so‘nggi qoralamasi. Keshsiz; faqat kirgan xodim uchun. */
export async function getNewsDraft(slug: string, headers: Headers): Promise<(NewsItem & { status: "draft" | "published" }) | null> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers });
  if (!user) return null;
  const r = await payload.find({ collection: "news", draft: true, depth: 1, limit: 1, where: { slug: { equals: slug } }, user, overrideAccess: false });
  const n = r.docs[0] as any;
  return n ? { ...mapNews(n), status: n._status === "draft" ? "draft" : "published" } : null;
}

async function loadContent(): Promise<Content> {
  const payload = await getPayload({ config });
  const [news, vac, promos] = await Promise.all([
    payload.find({ collection: "news", depth: 1, limit: 1000, pagination: false, sort: "-publishedAt", where: { _status: { equals: "published" } } }),
    payload.find({ collection: "vacancies", depth: 0, limit: 200, pagination: false, sort: "-createdAt", where: { active: { equals: true } } }),
    payload.find({ collection: "promotions", depth: 1, limit: 200, pagination: false, sort: "-startDate" }),
  ]);
  return {
    news: (news.docs as any[]).map(mapNews),
    vacancies: (vac.docs as any[]).map((v) => ({ id: String(v.id), title: l10n(v.title), location: l10n(v.location), employment: l10n(v.employment), description: perLocale(v.description) })),
    promotions: (promos.docs as any[]).map((p) => ({
      slug: p.slug, title: l10n(p.title), enabled: !!p.enabled, startDate: day(p.startDate), endDate: day(p.endDate), downPercent: p.downPercent ?? 0,
      models: (p.models || []).map((m: any) => (typeof m === "object" ? m.name : null)).filter(Boolean),
    })),
  };
}

const loadCached = versioned(loadContent);
/** Yangiliklar, faol vakansiyalar va barcha aksiyalar (kesh: lib/cms-version.ts).
 *  “Saytga chiqish vaqti” kelmagan yangiliklar har so‘rovda filtrlanadi — vaqt kelganda o‘zi ko‘rinadi. */
export async function getContent(): Promise<Content> {
  const c = await loadCached();
  const now = Date.now();
  return c.news.some((n) => n.publishAt && Date.parse(n.publishAt) > now)
    ? { ...c, news: c.news.filter((n) => !n.publishAt || Date.parse(n.publishAt) <= now) }
    : c;
}
