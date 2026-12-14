import raw from "@/content/settings.json";
import type { Locale } from "@/lib/i18n";

export const settings = raw;
export type Leasing = typeof raw.leasing;

/** Til bo‘yicha qiymat yoki null (null → [TO‘LDIRING]) */
export const loc = (v: Record<string, string | null> | null | undefined, l: Locale) => (v ? v[l] ?? null : null);

export type PromoState = { state: "active" | "ended" | "nodate" | "off"; daysLeft?: number; endDate?: string };
export function promoState(now = new Date()): PromoState {
  const p = raw.promo;
  if (!p.enabled) return { state: "off" };
  if (p.startDate && new Date(p.startDate) > now) return { state: "off" };
  if (!p.endDate) return { state: "nodate" };
  const end = new Date(p.endDate + "T23:59:59+05:00");
  if (end < now) return { state: "ended", endDate: p.endDate };
  return { state: "active", endDate: p.endDate, daysLeft: Math.ceil((end.getTime() - now.getTime()) / 86400000) };
}

export function rateFor(type: string): number {
  const r = raw.leasing.annualRatePercent as Record<string, number>;
  return r[type] ?? r.individual;
}
