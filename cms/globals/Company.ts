import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";
import { autoOzGlobal, tr } from "../tr";

export const Company: GlobalConfig = {
  slug: "company",
  label: "Kompaniya va aloqa",
  admin: { group: "Sozlamalar", description: "Bo‘sh maydonlar saytda [TO‘LDIRING] bo‘lib ko‘rinadi." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { beforeChange: [autoOzGlobal], afterChange: [globalAfterChange] },
  fields: [
    { type: "row", fields: [
      { name: "phone", type: "text", label: "Telefon (havola uchun, +998…)", required: true, defaultValue: "+998781134349" },
      { name: "phoneDisplay", type: "text", label: "Telefon (ko‘rinishi)", required: true, defaultValue: "+998 78 113 43 49" },
    ] },
    { type: "row", fields: [
      { name: "email", type: "email", label: "Email" },
      { name: "telegramUrl", type: "text", label: "Telegram havolasi (https://t.me/…)", validate: (v: unknown) => !v || /^https:\/\/t\.me\/\w+/.test(String(v)) || "https://t.me/… ko‘rinishida bo‘lsin" },
    ] },
    tr("address", "To‘liq manzil"),
    tr("hours", "Ish vaqti"),
    { type: "row", fields: [
      { name: "lat", type: "number", label: "Xarita: kenglik", defaultValue: 41.283011 },
      { name: "lng", type: "number", label: "Xarita: uzunlik", defaultValue: 69.220139 },
    ] },
    { type: "collapsible", label: "Rekvizitlar", fields: [
      { name: "inn", type: "text", label: "STIR (INN)" },
      { name: "bankDetails", type: "textarea", label: "Bank rekvizitlari" },
      { name: "license", type: "text", label: "Litsenziya / guvohnoma raqami" },
      {
        name: "licenseFile", type: "upload", relationTo: ["files", "media"], label: "Guvohnoma fayli (PDF yoki rasm)",
        admin: {
          description:
            "Saytda guvohnoma raqami bosilganda shu fayl yangi oynada ochiladi. PDF — “Hujjat fayllari”ga, nomi masalan 2006-guvohnoma.pdf; " +
            "rasm (JPG/PNG) — “Rasmlar”ga istalgan nom bilan. Bo‘sh bo‘lsa, raqam oddiy matn bo‘lib turadi.",
        },
      },
      { name: "openinfoUrl", type: "text", label: "openinfo.uz sahifasi URL" },
    ] },
    { name: "gtmId", type: "text", label: "Google Tag Manager ID", defaultValue: "GTM-MKSWHB9", access: { update: ({ req: { user } }) => (user as { role?: string })?.role === "admin" } },
  ],
};
