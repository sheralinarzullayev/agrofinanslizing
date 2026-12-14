import { getDict, type Locale } from "@/lib/i18n";
import { settings, promoState, rateFor } from "@/lib/settings";
import { publishedModels, promoModels, models } from "@/content/models";
import { annuity } from "@/lib/calc";
import { href } from "@/lib/routes";
import type { CardModel, CardText } from "@/components/ModelCard";

/** Oylik to‘lov "...dan": minimal boshlang‘ich to‘lov emas, maksimal muddat va jismoniy shaxs stavkasi bo‘yicha */
export function monthlyFrom(price: number | null): number | null {
  if (!price) return null;
  const L = settings.leasing;
  return annuity({ price, downPercent: L.downMaxPercent >= 30 ? 30 : L.downMinPercent, termMonths: L.termMaxMonths, annualRatePercent: rateFor("individual") }).monthly;
}

export function cardText(l: Locale): CardText {
  const d = getDict(l);
  return { priceFrom: d.common.priceFrom, monthlyFrom: d.common.monthlyFrom, sum: d.common.sum, more: d.common.more, leaseIt: d.common.leaseIt, km: d.units.km, kwh: d.units.kwh };
}

export function toCard(m: (typeof models)[number]): CardModel {
  return { slug: m.slug, name: m.name, brand: m.brand, body: m.body, rangeKm: m.rangeKm, batteryKwh: m.batteryKwh, priceFrom: m.priceFrom, monthlyFrom: monthlyFrom(m.priceFrom) };
}

export const govAvailable = () => ["active", "nodate"].includes(promoState().state);

/** Kalkulyator va forma uchun umumiy proplar */
export function calcProps(l: Locale) {
  const d = getDict(l);
  const L = settings.leasing;
  // Kalkulyatorda: katalogdagi + aksiya modellari
  const list = [...publishedModels(), ...promoModels().filter((m) => !m.published)];
  return {
    lang: l,
    t: d.calc,
    sum: d.common.sum,
    monthsLabel: d.common.months,
    leasing: {
      termMinMonths: L.termMinMonths, termMaxMonths: L.termMaxMonths, termStepMonths: L.termStepMonths,
      downMinPercent: L.downMinPercent, downMaxPercent: L.downMaxPercent,
      annualRatePercent: L.annualRatePercent as Record<string, number>, ratesConfirmed: L.ratesConfirmed,
      defaultManualPrice: L.defaultManualPrice, priceMin: L.priceMin, priceMax: L.priceMax,
    },
    models: list.map((m) => ({ slug: m.slug, name: m.name, priceFrom: m.priceFrom })),
    govAvailable: govAvailable(),
    applyHref: href(l, "apply"),
  };
}

export function formProps(l: Locale) {
  const d = getDict(l);
  const list = [...publishedModels(), ...promoModels().filter((m) => !m.published)];
  return {
    lang: l,
    t: d.form,
    types: d.calc.types,
    models: list.map((m) => ({ slug: m.slug, name: m.name })),
    privacyHref: href(l, "privacy"),
    govAvailable: govAvailable(),
    telegramBotUrl: settings.company.telegramBotUrl,
    turnstileKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
    maxFileMb: settings.upload.maxFileMb,
    maxFiles: settings.upload.maxFiles,
  };
}

export function callbackText(l: Locale) {
  const d = getDict(l);
  return {
    button: d.bottomCta.button, success: d.bottomCta.success, phone: d.form.phone, consent: d.form.consent, consentLink: d.form.consentLink,
    errPhone: d.form.errors.phone, errConsent: d.form.errors.consent, errServer: d.form.errors.server, sending: d.form.sending,
  };
}
