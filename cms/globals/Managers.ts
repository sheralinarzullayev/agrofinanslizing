import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";
import { REGIONS } from "../../lib/uz-regions";

// Viloyat menejerlari: Aloqa sahifasidagi O‘zbekiston xaritasi va ro‘yxat (components/ManagersMap.tsx).
// Ro‘yxat bo‘sh bo‘lsa — saytda avvalgidek [TO‘LDIRING] eslatmasi turadi.
export const Managers: GlobalConfig = {
  slug: "managers",
  label: "Viloyat menejerlari",
  admin: {
    group: "Kontent",
    description:
      "Aloqa sahifasidagi xaritada viloyat bosilganda shu viloyat menejeri chiqadi. Bitta menejer bir nechta viloyatga javob berishi mumkin. " +
      "Menejeri yo‘q viloyat uchun markaziy ofis raqami ko‘rsatiladi. Ismlar ЎЗ versiyada avtomatik kirill yozuvida chiqadi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    {
      name: "items", type: "array", label: "Menejerlar", labels: { singular: "Menejer", plural: "Menejerlar" },
      fields: [
        { type: "row", fields: [
          { name: "name", type: "text", label: "F.I.Sh.", required: true, admin: { width: "50%" } },
          {
            name: "phone", type: "text", label: "Telefon (+998…)", required: true, admin: { width: "50%", placeholder: "+998901234567" },
            validate: (v: unknown) => (typeof v === "string" && /^\+998\d{9}$/.test(v.replace(/[\s()-]/g, ""))) || "+998 bilan boshlanadigan 12 xonali raqam",
          },
        ] },
        {
          name: "regions", type: "select", hasMany: true, required: true, label: "Hududlar",
          options: REGIONS.map((r) => ({ label: r.name.uz, value: r.id })),
        },
        {
          name: "telegram", type: "text", label: "Telegram (ixtiyoriy, https://t.me/…)",
          validate: (v: unknown) => !v || /^https:\/\/t\.me\/\w+/.test(String(v)) || "https://t.me/… ko‘rinishida bo‘lsin",
        },
      ],
    },
  ],
};
