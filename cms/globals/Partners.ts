import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";
import { autoOzGlobal, tr } from "../tr";

// Bosh sahifadagi yuguruvchi logotiplar qatori (“Raqamlarda kompaniya” va “Savol-javob” orasida).
export const Partners: GlobalConfig = {
  slug: "partners",
  label: "Hamkorlar (logotiplar)",
  admin: {
    group: "Kontent",
    description:
      "Bosh sahifada qator bo‘lib yurib turadigan logotiplar. Logotipni avval “Rasmlar”ga yuklang (PNG/WebP, shaffof fon, kamida 200 px balandlik), " +
      "so‘ng shu yerda tanlang. Tartibni sudrab o‘zgartiring. Ro‘yxat bo‘sh bo‘lsa — blok saytda ko‘rinmaydi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { beforeChange: [autoOzGlobal], afterChange: [globalAfterChange] },
  fields: [
    {
      name: "speed", type: "radio", label: "Harakat tezligi", defaultValue: "medium",
      options: [
        { label: "Sekin", value: "slow" },
        { label: "O‘rtacha", value: "medium" },
        { label: "Tez", value: "fast" },
      ],
      admin: { layout: "horizontal" },
    },
    tr("title", "Blok sarlavhasi (ixtiyoriy, masalan: “Foydali havolalar”)"),
    {
      name: "items",
      type: "array",
      label: "Logotiplar",
      labels: { singular: "Logotip", plural: "Logotiplar" },
      admin: { initCollapsed: false },
      fields: [
        { name: "logo", type: "upload", relationTo: "media", label: "Logotip", required: true },
        tr("name", "Tashkilot nomi (ekranda ko‘rinmaydi: rasm tavsifi va sichqoncha ustiga kelganda chiqadi)", { required: true }),
        {
          name: "url", type: "text", label: "Havola (ixtiyoriy, https://…)",
          validate: (v: unknown) => !v || /^https?:\/\/\S+$/i.test(String(v)) || "Havola https:// bilan boshlanishi kerak",
        },
      ],
    },
  ],
};
