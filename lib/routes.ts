import type { Locale } from "@/lib/i18n";

// Sahifa holati: ready=false bo‘lgan bo‘limlar menyuda ko‘rinmaydi (bo‘sh sahifa va 404 havolalar bo‘lmasligi uchun).
// Har bir bosqich tugagach flag true qilinadi.
export const pages = {
  home: { path: "/", ready: true },
  cars: { path: "/elektromobillar/", ready: true },
  conditions: { path: "/lizing-shartlari/", ready: true },
  promo: { path: "/aksiyalar/", ready: true },
  agro: { path: "/agro/", ready: false },
  about: { path: "/kompaniya/", ready: false },
  news: { path: "/yangiliklar/", ready: false },
  vacancies: { path: "/vakansiyalar/", ready: false },
  contact: { path: "/aloqa/", ready: true },
  apply: { path: "/ariza/", ready: true },
  privacy: { path: "/maxfiylik-siyosati/", ready: true },
  shareholders: { path: "/aksiyadorlarga/", ready: false },
} as const;

export type PageKey = keyof typeof pages;
export const href = (l: Locale, key: PageKey, suffix = "") => `/${l}${pages[key].path}${suffix}`;
export const modelHref = (l: Locale, slug: string) => `/${l}/elektromobillar/${slug}/`;
export const isReady = (k: PageKey) => pages[k].ready;
