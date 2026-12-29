import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";
import { autoOzGlobal, tr } from "../tr";
import { writeSiteVars } from "../../lib/site-texts";

/** Telefon va email’ni matnlar uchun faylga yozish (maxfiylik siyosati, aloqa tavsifi, aksiyadorlar bo‘limi) */
export const syncCompanyVars = (doc: { phoneDisplay?: string | null; email?: string | null } | null) =>
  writeSiteVars({ phone: doc?.phoneDisplay || null, email: doc?.email || null });

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const time = (name: string, label: string) => ({
  name, type: "text" as const, label, admin: { width: "50%", placeholder: "09:00" },
  validate: (v: unknown) => !v || TIME.test(String(v)) || "Vaqtni 09:00 ko‘rinishida yozing",
});

export const Company: GlobalConfig = {
  slug: "company",
  label: "Kompaniya va aloqa",
  admin: { group: "Sozlamalar", description: "Bo‘sh maydonlar saytda [TO‘LDIRING] bo‘lib ko‘rinadi." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { beforeChange: [autoOzGlobal], afterChange: [({ doc }) => { syncCompanyVars(doc); return doc; }, globalAfterChange] },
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
    tr("hours", "Ish vaqti (matn)", { description: "Bo‘sh qoldirsangiz, saytda pastdagi ish jadvalidan avtomatik yoziladi." }),
    {
      type: "collapsible", label: "Ish jadvali — “Hozir ochiq / yopiq” belgisi uchun",
      admin: { description: "Vaqt 24 soatlik ko‘rinishda: 09:00, 18:00. Kun bo‘sh qolsa — dam olish kuni. Dushanba–Juma bo‘sh bo‘lsa, belgi ko‘rsatilmaydi. Toshkent vaqti bo‘yicha hisoblanadi." },
      fields: [
        { type: "row", fields: [time("wdFrom", "Dushanba–Juma: dan"), time("wdTo", "Dushanba–Juma: gacha")] },
        { type: "row", fields: [time("satFrom", "Shanba: dan"), time("satTo", "Shanba: gacha")] },
        { type: "row", fields: [time("sunFrom", "Yakshanba: dan"), time("sunTo", "Yakshanba: gacha")] },
      ],
    },
    { type: "row", fields: [
      { name: "lat", type: "number", label: "Xarita: kenglik", defaultValue: 41.283011 },
      { name: "lng", type: "number", label: "Xarita: uzunlik", defaultValue: 69.220139 },
    ] },
    {
      type: "collapsible", label: "Ofisga qanday kelish (Aloqa sahifasi)",
      admin: { description: "To‘ldirilgan qatorlargina saytda chiqadi. “Yandex Go’da taksi” va “Yo‘lni ko‘rsatish” tugmalari xaritadagi nuqtadan (kenglik/uzunlik) avtomatik." },
      fields: [
        tr("metro", "Eng yaqin metro bekati (masalan: “Chilonzor” bekati, 7 daqiqa piyoda)"),
        tr("landmark", "Mo‘ljal"),
        tr("parking", "Mashina qo‘yish joyi"),
        { name: "entrancePhoto", type: "upload", relationTo: "media", label: "Kirish eshigi fotosi", admin: { description: "Mehmon binoni oson topishi uchun kirish joyining fotosi." } },
      ],
    },
    {
      type: "collapsible", label: "Yubiley (kompaniya tashkil topgan kun)",
      admin: { description: "Yubiley yillarida (har 5 yilda: 20, 25, 30…) logotip yonida “20 yil” nishoni turadi. Tashkil topgan kuni saytda tabrik qatori va konfetti chiqadi." },
      fields: [
        { type: "row", fields: [
          { name: "foundedDate", type: "date", label: "Tashkil topgan sana", admin: { width: "50%", date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" }, description: "Bo‘sh bo‘lsa — yil 2006 deb olinadi, tabrik kuni chiqmaydi." } },
          { name: "jubileeBadge", type: "checkbox", label: "Yubiley nishoni va tabrigini ko‘rsatish", defaultValue: true, admin: { width: "50%" } },
        ] },
      ],
    },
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
      { name: "closedNotice", type: "checkbox", label: "Ish vaqtidan tashqari eslatma", defaultValue: true, admin: { description: "Ofis yopiq paytda saytdagi ofis telefoni bosilsa, “Hozir ofis yopiq — Telegram’da yozib qoldiring” oynasi chiqadi (qachon ochilishi ish jadvalidan). Menejerlar raqamlariga tegmaydi." } },
    ] },
    { name: "gtmId", type: "text", label: "Google Tag Manager ID", defaultValue: "GTM-MKSWHB9", access: { update: ({ req: { user } }) => (user as { role?: string })?.role === "admin" } },
  ],
};
