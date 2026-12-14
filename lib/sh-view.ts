import type { Locale } from "@/lib/i18n";
type T = { title: Record<Locale, string | null>; filename: string };
/** Hujjat nomi tanlangan tilda (bo‘sh bo‘lsa — o‘zbekcha, ruscha, inglizcha, so‘ng fayl nomi) */
export const docTitleOf = (d: T, l: Locale) => d.title[l] || d.title.uz || d.title.ru || d.title.en || d.filename;
