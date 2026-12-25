import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";
import { autoOzGlobal, tr } from "../tr";
import { writeSiteVars } from "../../lib/site-texts";

/** Boshlang‘ich to‘lov foizini matnlar uchun faylga yozish (lib/site-texts.ts → applySiteVars) */
export const syncLeasingVars = (doc: { downPercent?: number | null } | null) => writeSiteVars({ downPercent: typeof doc?.downPercent === "number" ? doc.downPercent : 10 });

const ok = (name: string, label: string) => ({ name, type: "checkbox" as const, label, defaultValue: false, admin: { description: "Belgilanmagan bo‘lsa saytda [TASDIQLANG] belgisi chiqadi" } });

export const Leasing: GlobalConfig = {
  slug: "leasing",
  label: "Lizing shartlari",
  admin: { group: "Sozlamalar", description: "“Lizing shartlari” sahifasi va bosh sahifadagi shartlar shu qiymatlardan foydalanadi." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { beforeChange: [autoOzGlobal], afterChange: [({ doc }) => { syncLeasingVars(doc); return doc; }, globalAfterChange] },
  fields: [
    {
      name: "downPercent", type: "number", label: "Boshlang‘ich to‘lov, % dan", defaultValue: 10, required: true, min: 0, max: 100,
      admin: {
        step: 0.5,
        description: "Saytdagi barcha joylarda (bosh sahifa matni va kartochkasi, “Lizing shartlari” jadvali, savol-javob) 4 tilda shu son ko‘rsatiladi. Masalan, 15 yozsangiz — “Boshlang‘ich to‘lov 15% dan”.",
      },
    },
    ok("downConfirmed", "Boshlang‘ich to‘lov foizi — kompaniya tasdiqlagan"),
    ok("termConfirmed", "Muddat 12–60 oy (5 yilgacha) — kompaniya tasdiqlagan"),
    ok("currencyConfirmed", "Valyuta — so‘m (tasdiqlangan)"),
    tr("insurance", "Sug‘urta / KASKO talabi", { type: "textarea" }),
    tr("earlyRepayment", "Muddatidan oldin to‘lash shartlari", { type: "textarea" }),
    { name: "reviewDays", type: "number", label: "Arizani ko‘rib chiqish muddati, kun" },
  ],
};
