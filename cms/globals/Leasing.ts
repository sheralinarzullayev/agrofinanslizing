import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

const n = (name: string, label: string, defaultValue?: number, extra: object = {}) => ({ name, type: "number" as const, label, required: defaultValue !== undefined, defaultValue, admin: { width: "33%" }, ...extra });
const ok = (name: string, label = "Kompaniya tasdiqlagan") => ({ name, type: "checkbox" as const, label, defaultValue: false, admin: { description: "Belgilanmagan bo‘lsa saytda [TASDIQLANG] belgisi chiqadi" } });

export const Leasing: GlobalConfig = {
  slug: "leasing",
  label: "Lizing shartlari va kalkulyator",
  admin: { group: "Sozlamalar", description: "Kalkulyator, PDF jadval va “Lizing shartlari” sahifasi shu qiymatlardan foydalanadi." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    { type: "collapsible", label: "Yillik stavka, %", fields: [
      { type: "row", fields: [n("rateIndividual", "Jismoniy shaxslar", 24, { min: 0, max: 100 }), n("rateLegal", "Yuridik shaxslar", 24, { min: 0, max: 100 }), n("rateGov", "Davlat xizmatchilari (aksiya)", 24, { min: 0, max: 100 })] },
      ok("ratesConfirmed"),
    ] },
    { type: "collapsible", label: "Muddat, oy", fields: [
      { type: "row", fields: [n("termMinMonths", "Minimal", 12, { min: 1 }), n("termMaxMonths", "Maksimal", 60, { min: 1 }), n("termStepMonths", "Qadam", 6, { min: 1 })] },
      ok("termConfirmed"),
    ] },
    { type: "collapsible", label: "Boshlang‘ich to‘lov, %", fields: [
      { type: "row", fields: [n("downMinPercent", "Minimal", 10, { min: 0, max: 100 }), n("downMaxPercent", "Maksimal", 70, { min: 0, max: 100 })] },
      ok("downConfirmed"),
    ] },
    { type: "collapsible", label: "Kalkulyator narx chegaralari, so‘m", fields: [
      { type: "row", fields: [n("defaultManualPrice", "Standart narx (qo‘lda)", 350000000), n("priceMin", "Minimal", 50000000), n("priceMax", "Maksimal", 2000000000)] },
    ] },
    ok("currencyConfirmed", "Valyuta — so‘m (tasdiqlangan)"),
    { name: "insurance", type: "textarea", label: "Sug‘urta / KASKO talabi", localized: true },
    { name: "earlyRepayment", type: "textarea", label: "Muddatidan oldin to‘lash shartlari", localized: true },
    { name: "reviewDays", type: "number", label: "Arizani ko‘rib chiqish muddati, kun" },
  ],
};
