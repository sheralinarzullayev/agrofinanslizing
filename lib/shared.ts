import { getDict, type Locale } from "@/lib/i18n";
import { promoState, rateFor, publishedModels, promoModels, type Site } from "@/lib/settings";
import type { CarModel } from "@/content/models";
import { annuity } from "@/lib/calc";
import type { CardModel, CardText } from "@/components/ModelCard";

/** Oylik to‘lov "...dan": 30% boshlang‘ich to‘lov, maksimal muddat va jismoniy shaxs stavkasi bo‘yicha */
export function monthlyFrom(site: Site, price: number | null): number | null {
  if (!price) return null;
  const L = site.leasing;
  return annuity({ price, downPercent: L.downMaxPercent >= 30 ? 30 : L.downMinPercent, termMonths: L.termMaxMonths, annualRatePercent: rateFor(site, "individual") }).monthly;
}

export function cardText(l: Locale): CardText {
  const d = getDict(l);
  return { priceFrom: d.common.priceFrom, monthlyFrom: d.common.monthlyFrom, sum: d.common.sum, more: d.common.more, calculate: d.common.calculate, km: d.units.km, kwh: d.units.kwh };
}

export function toCard(site: Site, m: CarModel): CardModel {
  return { slug: m.slug, name: m.name, brand: m.brand, body: m.body, rangeKm: m.rangeKm, batteryKwh: m.batteryKwh, priceFrom: m.priceFrom, monthlyFrom: monthlyFrom(site, m.priceFrom), image: m.images[0] };
}

export const govAvailable = (site: Site) => ["active", "nodate"].includes(promoState(site).state);

/** Kalkulyator uchun umumiy proplar */
export function calcProps(l: Locale, site: Site, models: CarModel[]) {
  const d = getDict(l);
  const L = site.leasing;
  // Kalkulyatorda: katalogdagi + aksiya modellari
  const list = [...publishedModels(models), ...promoModels(site, models).filter((m) => !m.published)];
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
    govAvailable: govAvailable(site),
    phone: site.company.phone,
  };
}
