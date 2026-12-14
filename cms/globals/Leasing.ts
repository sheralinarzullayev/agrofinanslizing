import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

const ok = (name: string, label: string) => ({ name, type: "checkbox" as const, label, defaultValue: false, admin: { description: "Belgilanmagan bo‘lsa saytda [TASDIQLANG] belgisi chiqadi" } });

export const Leasing: GlobalConfig = {
  slug: "leasing",
  label: "Lizing shartlari",
  admin: { group: "Sozlamalar", description: "“Lizing shartlari” sahifasi va bosh sahifadagi shartlar shu qiymatlardan foydalanadi." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    ok("downConfirmed", "Boshlang‘ich to‘lov 10% dan — kompaniya tasdiqlagan"),
    ok("termConfirmed", "Muddat 12–60 oy (5 yilgacha) — kompaniya tasdiqlagan"),
    ok("currencyConfirmed", "Valyuta — so‘m (tasdiqlangan)"),
    { name: "insurance", type: "textarea", label: "Sug‘urta / KASKO talabi", localized: true },
    { name: "earlyRepayment", type: "textarea", label: "Muddatidan oldin to‘lash shartlari", localized: true },
    { name: "reviewDays", type: "number", label: "Arizani ko‘rib chiqish muddati, kun" },
  ],
};
