// Boshlang‘ich ma’lumotlarni bazaga yozadi (faqat bo‘sh bazada). Ishga tushirish: npm run seed
import { getPayload } from "payload";
import config from "@payload-config";
import settings from "../content/settings.json" with { type: "json" };
import { models } from "../content/models";

const payload = await getPayload({ config });
const L = settings.leasing;

const existing = await payload.count({ collection: "car-models" });
if (existing.totalDocs > 0) {
  payload.logger.info(`Bazada allaqachon ${existing.totalDocs} ta model bor — seed o‘tkazib yuborildi.`);
  process.exit(0);
}

const C = settings.company;
await payload.updateGlobal({ slug: "company", data: { phone: C.phone, phoneDisplay: C.phoneDisplay, email: C.email, telegramUrl: C.telegramUrl, inn: C.inn, bankDetails: C.bankDetails, license: C.license, openinfoUrl: C.openinfoUrl, lat: C.geo.lat, lng: C.geo.lng, gtmId: settings.analytics.gtmId } });
for (const locale of ["uz", "oz", "ru", "en"] as const) {
  await payload.updateGlobal({ slug: "company", locale, data: { address: C.address[locale], hours: C.hours[locale] } });
}
await payload.updateGlobal({
  slug: "leasing",
  data: {
    rateIndividual: L.annualRatePercent.individual, rateLegal: L.annualRatePercent.legal, rateGov: L.annualRatePercent.gov, ratesConfirmed: L.ratesConfirmed,
    termMinMonths: L.termMinMonths, termMaxMonths: L.termMaxMonths, termStepMonths: L.termStepMonths, termConfirmed: L.termConfirmed,
    downMinPercent: L.downMinPercent, downMaxPercent: L.downMaxPercent, downConfirmed: L.downConfirmed,
    defaultManualPrice: L.defaultManualPrice, priceMin: L.priceMin, priceMax: L.priceMax, currencyConfirmed: L.currencyConfirmed,
  },
});
await payload.updateGlobal({ slug: "fuel-compare", data: { kmPerMonth: settings.fuelCompare.kmPerMonth, petrolLitersPer100: settings.fuelCompare.petrolLitersPer100, evKwhPer100: settings.fuelCompare.evKwhPer100 } });

const ids: Record<string, number | string> = {};
for (const [i, m] of models.entries()) {
  const doc = await payload.create({
    collection: "car-models",
    data: {
      name: m.name, brand: m.brand, slug: m.slug, published: m.published, popular: !!m.popular, order: (i + 1) * 10,
      priceFrom: m.priceFrom, availability: m.availability, year: m.year, body: m.body,
      rangeKm: m.rangeKm, topSpeedKmh: m.topSpeedKmh, batteryKwh: m.batteryKwh, batteryNeedsCheck: !!m.batteryNeedsCheck,
      powerKw: m.powerKw, accel0100s: m.accel0100s, seats: m.seats,
      lengthMm: m.dimensionsMm?.[0] ?? null, widthMm: m.dimensionsMm?.[1] ?? null, heightMm: m.dimensionsMm?.[2] ?? null,
      chargeNormalH: m.chargeNormalH, chargeFastMin: m.chargeFastMin, chargeFastFrom: m.chargeFastRange?.[0] ?? null, chargeFastTo: m.chargeFastRange?.[1] ?? null,
    },
  });
  ids[m.slug] = doc.id;
}

const titles = { uz: "Davlat xizmatchilari uchun boshlang‘ich to‘lovsiz lizing", oz: "Давлат хизматчилари учун бошланғич тўловсиз лизинг", ru: "Лизинг без первоначального взноса для госслужащих", en: "Zero down payment leasing for civil servants" } as const;
const promo = await payload.create({
  collection: "promotions", locale: "uz",
  data: { title: titles.uz, slug: settings.promo.id, enabled: settings.promo.enabled, downPercent: settings.promo.downPercent, models: settings.promo.models.map((s) => ids[s]).filter(Boolean) as number[] },
});
for (const l of ["oz", "ru", "en"] as const) await payload.update({ collection: "promotions", id: promo.id, locale: l, data: { title: titles[l] } });

payload.logger.info(`Seed tayyor: ${models.length} ta model, 1 ta aksiya, 3 ta global sozlama.`);
process.exit(0);
