import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

// Sahifa bloklarini ko‘rsatish/yashirish (admin → Kontent → “Sahifa bloklari”). Har bir sahifa — alohida tab.
// Sahifa sarlavhasi va asosiy ro‘yxatlar (katalog, yangiliklar, hujjatlar) har doim ko‘rinadi.
// Bosh sahifa maydon nomlari prefikssiz (avvalgi versiya bilan mos), qolganlari — sahifa prefiksi bilan.
export const PAGE_BLOCKS = [
  {
    label: "Bosh sahifa",
    blocks: [["heroDrive", "Yuqori blokdagi jonli elektromobil (animatsiya)"], ["heroLights", "Qorong‘i rejimda avtomobil faralari yonadi"], ["heroSeason", "Jonli elektromobil yo‘lida fasl manzarasi (qish, bahor, yoz, kuz)"], 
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
    ],
  },
  {
    label: "Lizing shartlari",
    blocks: [
      ["condMain", "Lizing nima, bo‘lib to‘lash, muddatidan oldin to‘lash, asosiy shartlar jadvali"],
      ["condDocs", "Jismoniy va yuridik shaxslar uchun hujjatlar"],
      ["condStages", "Bosqichlar va muddatlar, namunaviy shartnoma"],
      ["condFaq", "Ko‘p beriladigan savollar"],
      ["condCta", "Pastki blok: qo‘ng‘iroq va Telegram"],
    ],
  },
  {
    label: "Aksiyalar",
    blocks: [
      ["promoWho", "Aksiya kimlar uchun"],
      ["promoModels", "Aksiya modellari"],
      ["promoConditions", "Aksiya shartlari va qanday tasdiqlash kerak"],
      ["promoCta", "Pastki blok: qo‘ng‘iroq va Telegram"],
    ],
  },
  {
    label: "Agro xizmatlar",
    blocks: [
      ["agroCta", "Agro bosh sahifasi: pastki blok “Taklif so‘rash”"],
      ["agroOffer", "Har bir agro sahifa: kirish matni va “Nimalar taklif qilamiz”"],
      ["agroGroups", "Har bir agro sahifa: yo‘nalishlar va “Raqamlar va shartlar”"],
      ["agroOther", "Har bir agro sahifa: “Boshqa agro xizmatlar”"],
      ["agroPageCta", "Har bir agro sahifa: pastki blok “Taklif so‘rash”"],
    ],
  },
  {
    label: "Kompaniya haqida",
    blocks: [
      ["aboutIntro", "Kirish matni, raqamlar, foto va tarix"],
      ["aboutActivities", "Faoliyat yo‘nalishlari"],
      ["aboutMission", "Missiya va qadriyatlar, Rahbariyat, Hamkorlar (3 ta kartochka)"],
      ["aboutRequisites", "Rekvizitlar va litsenziyalar, Kompaniya bo‘limlari"],
      ["aboutCta", "Pastki blok: qo‘ng‘iroq va Telegram"],
    ],
  },
  {
    label: "Aksiyadorlarga",
    blocks: [["shIndicators", "Asosiy ko‘rsatkichlar (openinfo.uz’dan grafik va jadval)"], ["shDividends", "Dividendlar sahifasi: dividendlar tarixi grafigi"], ["shOrgChart", "Tashkiliy tuzilma sahifasi: interaktiv sxema"]],
  },
  {
    label: "Aloqa",
    blocks: [
      ["contactMap", "Xarita"],
      ["contactManagers", "Viloyat menejerlari"],
      ["contactQr", "Kontakt QR-kodi va .vcf fayl"],
    ],
  },
  {
    label: "Boshqa sahifalar",
    blocks: [
      ["modelCta", "Elektromobil sahifasi: pastki blok “qo‘ng‘iroq va Telegram”"],
      ["newsRelated", "Yangilik sahifasi: “Boshqa yangiliklar”"],
      ["cardTilt", "Model kartochkalari: sichqoncha ustida 3D egilish (kompyuterda)"],
      ["readProgress", "Yangilik sahifasi: tepada o‘qish chizig‘i (qancha o‘qilgani)"],
    ],
  },
] as const;

export type PageBlock = (typeof PAGE_BLOCKS)[number]["blocks"][number][0];
export const ALL_BLOCKS: PageBlock[] = PAGE_BLOCKS.flatMap((p) => p.blocks.map(([k]) => k));

export const HomeBlocks: GlobalConfig = {
  slug: "home-blocks",
  label: "Sahifa bloklari",
  admin: {
    group: "Kontent",
    description:
      "Belgi qo‘yilgan bloklar saytda ko‘rinadi, belgisi olinganlari yashiriladi (o‘chirilmaydi — matnlari saqlanib qoladi). " +
      "Barcha 4 til uchun bir xil. Sahifa sarlavhasi, bosh sahifaning birinchi qizil bloki va asosiy ro‘yxatlar (katalog, yangiliklar, hujjatlar) har doim ko‘rinadi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    {
      type: "tabs",
      tabs: PAGE_BLOCKS.map((p) => ({
        label: p.label,
        fields: p.blocks.map(([name, label]) => ({ name, type: "checkbox" as const, label, defaultValue: true })),
      })),
    },
  ],
};
