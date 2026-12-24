import type { Locale } from "@/lib/i18n";
import { abcText } from "@/lib/alphabet";
type T = { title: Record<Locale, string | null>; filename: string };
/** Hujjat nomi tanlangan tilda (bo‘sh bo‘lsa — o‘zbekcha, ruscha, inglizcha, so‘ng fayl nomi) */
export const docTitleOf = (d: T, l: Locale) => (d.title[l] ? abcText(d.title[l]!, l) : d.title.uz || d.title.ru || d.title.en || d.filename);
