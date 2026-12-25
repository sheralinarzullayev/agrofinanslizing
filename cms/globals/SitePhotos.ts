import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

// Sahifalardagi asosiy fotolar. Bo‘sh maydon — saytda [FOTO YUKLANG] belgisi va illyustratsiya.
const photo = (name: string, label: string, description?: string) => ({ name, type: "upload" as const, relationTo: "media" as const, label, admin: description ? { description } : undefined });

export const SitePhotos: GlobalConfig = {
  slug: "site-photos",
  label: "Saytdagi fotolar",
  admin: { group: "Kontent", description: "Real fotolar (kamida 1600 px eniga). Avval “Rasmlar”ga yuklanadi, so‘ng shu yerda tanlanadi. Bitta tanlov barcha 4 til uchun amal qiladi." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    photo("hero", "Bosh sahifa — asosiy foto (elektromobil)", "Fon bilan uyg‘un, yorug‘ foto; avtomobil kadr markazida."),
    photo("driveCar", "Bosh sahifa — yo‘lda yuradigan kichik elektromobil (ixtiyoriy)",
      "Foni shaffof PNG yoki SVG; avtomobil yon tomondan va o‘ngga qarab, rasm chetiga yaqin kesilgan. Bo‘sh bo‘lsa — chizilgan oq avtomobil (faralari kechasi yonadi)."),
    photo("about", "Kompaniya haqida — ofis yoki jamoa fotosi"),
    { type: "collapsible", label: "Agro sahifalari", fields: [
      photo("agroGardens", "Tayyor intensiv bog‘lar va uzumzorlar"),
      photo("agroIrrigation", "Sug‘orish tizimi bilan yer tayyorlash"),
      photo("agroExport", "Meva-sabzavot eksporti"),
      photo("agroMachinery", "Qishloq xo‘jaligi texnikasi va ehtiyot qismlar"),
    ] },
    photo("og", "Ijtimoiy tarmoqlar uchun rasm (ixtiyoriy)", "Bo‘sh bo‘lsa, har bir sahifa uchun brend uslubidagi rasm avtomatik yaratiladi."),
  ],
};
