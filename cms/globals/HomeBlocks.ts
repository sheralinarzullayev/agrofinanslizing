import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

// Bosh sahifa bloklarini ko‘rsatish/yashirish. Birinchi (qizil) blok har doim ko‘rinadi.
// Tartib saytdagi bilan bir xil; app/(frontend)/[lang]/page.tsx
export const HOME_BLOCKS = [
  ["benefits", "Afzalliklar — birinchi blok ostidagi 4 ta kartochka"],
  ["models", "Mashhur modellar"],
  ["promo", "Aksiya banneri (faqat faol aksiya bo‘lsa chiqadi)"],
  ["steps", "Qanday ishlaydi"],
  ["audience", "Kimlar uchun"],
  ["agro", "Bog‘dorchilik va agro xizmatlar"],
  ["numbers", "Raqamlarda kompaniya"],
  ["partners", "Hamkorlar (logotiplar qatori)"],
  ["faq", "Ko‘p beriladigan savollar"],
  ["news", "So‘nggi yangiliklar (yangilik bo‘lsa chiqadi)"],
  ["cta", "Pastki blok: qo‘ng‘iroq va Telegram"],
  ["map", "Ofis xaritada"],
] as const;

export type HomeBlock = (typeof HOME_BLOCKS)[number][0];

export const HomeBlocks: GlobalConfig = {
  slug: "home-blocks",
  label: "Bosh sahifa bloklari",
  admin: {
    group: "Kontent",
    description:
      "Belgi qo‘yilgan bloklar bosh sahifada ko‘rinadi, belgisi olinganlari yashiriladi (o‘chirilmaydi — matnlari saqlanib qoladi). " +
      "Barcha 4 til uchun bir xil. Birinchi qizil blok har doim ko‘rinadi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: HOME_BLOCKS.map(([name, label]) => ({ name, type: "checkbox" as const, label, defaultValue: true })),
};
