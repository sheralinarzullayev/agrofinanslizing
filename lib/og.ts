import type { Metadata } from "next";
import { getDict, type Locale } from "@/lib/i18n";

const ogLocale: Record<Locale, string> = { uz: "uz_UZ", oz: "uz_UZ", ru: "ru_RU", en: "en_US" };

/** Sarlavhadan brend qo‘shimchasini olib tashlash (rasmda brend alohida ko‘rsatiladi) */
export const ogHeadline = (title: string) => {
  let t = title;
  for (let i = 0; i < 2; i++) t = t.replace(/\s+[—|]\s+[^—|]*Agro Finans Lizing[^—|]*$/, "");
  return t.trim() || title;
};

/**
 * Sahifaning to‘liq Open Graph obyekti. Next.js sahifadagi openGraph’ni layout’dagisi bilan birlashtirmaydi,
 * shuning uchun siteName, locale va rasm har safar shu yerda beriladi.
 * Rasm: /api/og (brend uslubida avtomatik), yoki berilgan foto (masalan, yangilik rasmi).
 */
export function og(lang: Locale, title: string, description: string, extra: { type?: "website" | "article"; publishedTime?: string; image?: string } = {}): NonNullable<Metadata["openGraph"]> {
  const image = extra.image ?? `/api/og/?lang=${lang}&t=${encodeURIComponent(ogHeadline(title))}`;
  return {
    siteName: getDict(lang).meta.siteName,
    locale: ogLocale[lang],
    type: extra.type ?? "website",
    title,
    description,
    ...(extra.publishedTime ? { publishedTime: extra.publishedTime } : {}),
    images: [{ url: image, width: 1200, height: 630, alt: title }],
  };
}
