import "server-only";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import type { CarModel } from "@/content/models";
import type { Locale } from "@/lib/i18n";

type L10n = Record<Locale, string | null>;
export type Img = { url: string; large: string; alt: L10n; width: number | null; height: number | null } | null;

export type Site = {
  company: {
    phone: string; phoneDisplay: string; email: string | null; telegramUrl: string | null;
    address: L10n; hours: L10n; geo: { lat: number; lng: number };
    inn: string | null; bankDetails: string | null; license: string | null; openinfoUrl: string | null;
  };
  leasing: {
    termMinMonths: number; termMaxMonths: number; termStepMonths: number; termConfirmed: boolean;
    downMinPercent: number; downMaxPercent: number; downConfirmed: boolean;
    annualRatePercent: { individual: number; legal: number; gov: number }; ratesConfirmed: boolean;
    defaultManualPrice: number; priceMin: number; priceMax: number; currencyConfirmed: boolean;
    insurance: L10n; earlyRepayment: L10n; reviewDays: number | null;
  };
  promo: { slug: string; title: L10n; enabled: boolean; startDate: string | null; endDate: string | null; downPercent: number; models: string[] } | null;
  fuelCompare: { kmPerMonth: number; petrolLitersPer100: number; petrolPricePerLiter: number | null; evKwhPer100: number; electricityPricePerKwh: number | null };
  analytics: { gtmId: string };
  photos: { hero: Img; about: Img; og: Img; agro: Record<"tayyor-boglar" | "sugorish-tizimi" | "eksport" | "texnika", Img> };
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

async function load(): Promise<{ site: Site; models: CarModel[] }> {
  const payload = await getPayload({ config });
  const [c, ls, f, promos, cars, ph] = await Promise.all([
    payload.findGlobal({ slug: "company", locale: "all", depth: 0 }) as Promise<any>,
    payload.findGlobal({ slug: "leasing", locale: "all", depth: 0 }) as Promise<any>,
    payload.findGlobal({ slug: "fuel-compare", depth: 0 }) as Promise<any>,
    payload.find({ collection: "promotions", locale: "all", depth: 1, limit: 1, sort: "-startDate", where: { enabled: { equals: true } } }),
    payload.find({ collection: "car-models", depth: 1, limit: 500, sort: "order", locale: "uz" }),
    payload.findGlobal({ slug: "site-photos", locale: "all", depth: 1 }) as Promise<any>,
  ]);
  const p: any = promos.docs[0];
  const promoSlugs: string[] = (p?.models || []).map((m: any) => (typeof m === "object" ? m.slug : null)).filter(Boolean);

  const site: Site = {
    company: {
      phone: c.phone, phoneDisplay: c.phoneDisplay, email: c.email || null, telegramUrl: c.telegramUrl || null,
      address: l10n(c.address), hours: l10n(c.hours), geo: { lat: c.lat ?? 41.283011, lng: c.lng ?? 69.220139 },
      inn: c.inn || null, bankDetails: c.bankDetails || null, license: c.license || null, openinfoUrl: c.openinfoUrl || null,
    },
    leasing: {
      termMinMonths: ls.termMinMonths, termMaxMonths: ls.termMaxMonths, termStepMonths: ls.termStepMonths, termConfirmed: !!ls.termConfirmed,
      downMinPercent: ls.downMinPercent, downMaxPercent: ls.downMaxPercent, downConfirmed: !!ls.downConfirmed,
      annualRatePercent: { individual: ls.rateIndividual, legal: ls.rateLegal, gov: ls.rateGov }, ratesConfirmed: !!ls.ratesConfirmed,
      defaultManualPrice: ls.defaultManualPrice, priceMin: ls.priceMin, priceMax: ls.priceMax, currencyConfirmed: !!ls.currencyConfirmed,
      insurance: l10n(ls.insurance), earlyRepayment: l10n(ls.earlyRepayment), reviewDays: ls.reviewDays ?? null,
    },
    promo: p ? { slug: p.slug, title: l10n(p.title), enabled: !!p.enabled, startDate: day(p.startDate), endDate: day(p.endDate), downPercent: p.downPercent ?? 0, models: promoSlugs } : null,
    fuelCompare: { kmPerMonth: f.kmPerMonth, petrolLitersPer100: f.petrolLitersPer100, petrolPricePerLiter: f.petrolPricePerLiter ?? null, evKwhPer100: f.evKwhPer100, electricityPricePerKwh: f.electricityPricePerKwh ?? null },
    analytics: { gtmId: c.gtmId || "GTM-MKSWHB9" },
    photos: {
      hero: img(ph?.hero), about: img(ph?.about), og: img(ph?.og),
      agro: { "tayyor-boglar": img(ph?.agroGardens), "sugorish-tizimi": img(ph?.agroIrrigation), eksport: img(ph?.agroExport), texnika: img(ph?.agroMachinery) },
    },
  };

  const models: CarModel[] = cars.docs.map((d: any) => ({
    slug: d.slug, brand: d.brand, name: d.name, year: d.year ?? null, body: d.body ?? null, priceFrom: d.priceFrom ?? null,
    availability: d.availability ?? null, published: !!d.published, popular: !!d.popular, promo: promoSlugs.includes(d.slug),
    rangeKm: d.rangeKm ?? null, topSpeedKmh: d.topSpeedKmh ?? null, batteryKwh: d.batteryKwh ?? null, batteryNeedsCheck: !!d.batteryNeedsCheck,
    powerKw: d.powerKw ?? null, accel0100s: d.accel0100s ?? null, seats: d.seats ?? null,
    dimensionsMm: d.lengthMm && d.widthMm && d.heightMm ? [d.lengthMm, d.widthMm, d.heightMm] : null,
    chargeNormalH: d.chargeNormalH ?? null, chargeFastMin: d.chargeFastMin ?? null,
    chargeFastRange: d.chargeFastFrom != null && d.chargeFastTo != null ? [d.chargeFastFrom, d.chargeFastTo] : null,
    images: (d.gallery || []).filter((g: any) => g && typeof g === "object" && g.url).map((g: any) => ({ url: fileUrl(g.sizes?.large?.url || g.url), alt: g.alt || d.name })),
  }));
  return { site, models };
}

/** Sayt ma’lumotlari (kesh: “cms” tegi; admin panelda saqlanganda yangilanadi, aks holda 1 soatda bir marta) */
export const getData = unstable_cache(load, ["cms-data-v1"], { tags: ["cms"], revalidate: 3600 });

/* ---------- Aksiyadorlar bo‘limi ---------- */
export type ShDoc = {
  id: string; title: L10n; section: string; docType: string; year: number; period: string | null;
  publishedAt: string; url: string; filename: string; size: number | null;
};
export type ShData = { docs: ShDoc[]; pages: Record<string, Record<Locale, unknown | null>> };

async function loadSh(): Promise<ShData> {
  const payload = await getPayload({ config });
  const [docs, pages] = await Promise.all([
    payload.find({ collection: "documents", locale: "all", depth: 1, limit: 5000, sort: "-publishedAt", pagination: false }),
    payload.find({ collection: "shareholder-pages", locale: "all", depth: 1, limit: 100, pagination: false }),
  ]);
  return {
    docs: (docs.docs as any[])
      .filter((d) => d.file && typeof d.file === "object" && d.file.url)
      .map((d) => ({
        id: String(d.id), title: l10n(d.title), section: d.section, docType: d.docType, year: d.year, period: d.period || null,
        publishedAt: day(d.publishedAt) || "", url: fileUrl(d.file.url), filename: d.file.filename, size: d.file.filesize ?? null,
      })),
    pages: Object.fromEntries((pages.docs as any[]).map((p) => [p.section, Object.fromEntries(LOCALES.map((l) => [l, p.body?.[l] ?? null]))])),
  };
}

/** Aksiyadorlar hujjatlari va bo‘lim matnlari (kesh: “cms” tegi) */
export const getShData = unstable_cache(loadSh, ["cms-sh-v1"], { tags: ["cms"], revalidate: 3600 });

/* ---------- Yangiliklar, vakansiyalar, aksiyalar arxivi ---------- */
export type NewsItem = { slug: string; title: L10n; excerpt: L10n; content: Record<Locale, unknown | null>; category: string; publishedAt: string; updatedAt: string; image: Img };
export type Vacancy = { id: string; title: L10n; location: L10n; employment: L10n; description: Record<Locale, unknown | null> };
export type PromoItem = { slug: string; title: L10n; enabled: boolean; startDate: string | null; endDate: string | null; downPercent: number; models: string[] };
export type Content = { news: NewsItem[]; vacancies: Vacancy[]; promotions: PromoItem[] };

const perLocale = (v: any): Record<Locale, unknown | null> => Object.fromEntries(LOCALES.map((l) => [l, v?.[l] ?? null])) as Record<Locale, unknown | null>;

async function loadContent(): Promise<Content> {
  const payload = await getPayload({ config });
  const [news, vac, promos] = await Promise.all([
    payload.find({ collection: "news", locale: "all", depth: 1, limit: 1000, pagination: false, sort: "-publishedAt", where: { _status: { equals: "published" } } }),
    payload.find({ collection: "vacancies", locale: "all", depth: 0, limit: 200, pagination: false, sort: "-createdAt", where: { active: { equals: true } } }),
    payload.find({ collection: "promotions", locale: "all", depth: 1, limit: 200, pagination: false, sort: "-startDate" }),
  ]);
  return {
    news: (news.docs as any[]).map((n) => ({
      slug: n.slug, title: l10n(n.title), excerpt: l10n(n.excerpt), content: perLocale(n.content), category: n.category,
      publishedAt: day(n.publishedAt) || "", updatedAt: day(n.updatedAt) || day(n.publishedAt) || "", image: img(n.image),
    })),
    vacancies: (vac.docs as any[]).map((v) => ({ id: String(v.id), title: l10n(v.title), location: l10n(v.location), employment: l10n(v.employment), description: perLocale(v.description) })),
    promotions: (promos.docs as any[]).map((p) => ({
      slug: p.slug, title: l10n(p.title), enabled: !!p.enabled, startDate: day(p.startDate), endDate: day(p.endDate), downPercent: p.downPercent ?? 0,
      models: (p.models || []).map((m: any) => (typeof m === "object" ? m.name : null)).filter(Boolean),
    })),
  };
}

/** Yangiliklar, faol vakansiyalar va barcha aksiyalar (kesh: “cms” tegi) */
export const getContent = unstable_cache(loadContent, ["cms-content-v1"], { tags: ["cms"], revalidate: 3600 });
