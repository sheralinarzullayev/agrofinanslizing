import type { Locale } from "@/lib/i18n";
import type { Site } from "@/lib/cms";
import type { CarModel } from "@/content/models";

export type { Site };
/** Til bo‘yicha qiymat yoki null (null → [TO‘LDIRING]) */
export const loc = (v: Record<string, string | null> | null | undefined, l: Locale) => (v ? v[l] ?? null : null);

export type PromoState = { state: "active" | "ended" | "nodate" | "off"; daysLeft?: number; endDate?: string };
export function promoState(site: Site, now = new Date()): PromoState {
  const p = site.promo;
  if (!p || !p.enabled) return { state: "off" };
  if (p.startDate && new Date(p.startDate + "T00:00:00+05:00") > now) return { state: "off" };
  if (!p.endDate) return { state: "nodate" };
  const end = new Date(p.endDate + "T23:59:59+05:00");
  if (end < now) return { state: "ended", endDate: p.endDate };
  return { state: "active", endDate: p.endDate, daysLeft: Math.ceil((end.getTime() - now.getTime()) / 86400000) };
}

export function rateFor(site: Site, type: string): number {
  const r = site.leasing.annualRatePercent as Record<string, number>;
  return r[type] ?? r.individual;
}

export const publishedModels = (models: CarModel[]) => models.filter((m) => m.published);
export const promoModels = (site: Site, models: CarModel[]) => (site.promo?.models ?? []).map((s) => models.find((m) => m.slug === s)).filter((m): m is CarModel => !!m);
