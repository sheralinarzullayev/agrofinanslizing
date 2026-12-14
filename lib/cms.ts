import "server-only";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import type { CarModel } from "@/content/models";
import type { Locale } from "@/lib/i18n";

type L10n = Record<Locale, string | null>;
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
};

const LOCALES: Locale[] = ["uz", "oz", "ru", "en"];
/* eslint-disable @typescript-eslint/no-explicit-any */
const l10n = (v: any): L10n => Object.fromEntries(LOCALES.map((l) => [l, (v && typeof v === "object" ? v[l] : v) || null])) as L10n;
const day = (v: any): string | null => (v ? String(v).slice(0, 10) : null);

async function load(): Promise<{ site: Site; models: CarModel[] }> {
  const payload = await getPayload({ config });
  const [c, ls, f, promos, cars] = await Promise.all([
    payload.findGlobal({ slug: "company", locale: "all", depth: 0 }) as Promise<any>,
    payload.findGlobal({ slug: "leasing", locale: "all", depth: 0 }) as Promise<any>,
    payload.findGlobal({ slug: "fuel-compare", depth: 0 }) as Promise<any>,
    payload.find({ collection: "promotions", locale: "all", depth: 1, limit: 1, sort: "-startDate", where: { enabled: { equals: true } } }),
    payload.find({ collection: "car-models", depth: 1, limit: 500, sort: "order", locale: "uz" }),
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
  };

  const models: CarModel[] = cars.docs.map((d: any) => ({
    slug: d.slug, brand: d.brand, name: d.name, year: d.year ?? null, body: d.body ?? null, priceFrom: d.priceFrom ?? null,
    availability: d.availability ?? null, published: !!d.published, popular: !!d.popular, promo: promoSlugs.includes(d.slug),
    rangeKm: d.rangeKm ?? null, topSpeedKmh: d.topSpeedKmh ?? null, batteryKwh: d.batteryKwh ?? null, batteryNeedsCheck: !!d.batteryNeedsCheck,
    powerKw: d.powerKw ?? null, accel0100s: d.accel0100s ?? null, seats: d.seats ?? null,
    dimensionsMm: d.lengthMm && d.widthMm && d.heightMm ? [d.lengthMm, d.widthMm, d.heightMm] : null,
    chargeNormalH: d.chargeNormalH ?? null, chargeFastMin: d.chargeFastMin ?? null,
    chargeFastRange: d.chargeFastFrom != null && d.chargeFastTo != null ? [d.chargeFastFrom, d.chargeFastTo] : null,
    images: (d.gallery || []).filter((g: any) => g && typeof g === "object" && g.url).map((g: any) => ({ url: g.sizes?.large?.url || g.url, alt: g.alt || d.name })),
  }));
  return { site, models };
}

/** Sayt ma’lumotlari (kesh: “cms” tegi; admin panelda saqlanganda yangilanadi, aks holda 1 soatda bir marta) */
export const getData = unstable_cache(load, ["cms-data-v1"], { tags: ["cms"], revalidate: 3600 });
