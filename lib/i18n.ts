import { notFound } from "next/navigation";
import uz from "@/dictionaries/uz";
import oz from "@/dictionaries/oz";
import ru from "@/dictionaries/ru";
import en from "@/dictionaries/en";

export const locales = ["uz", "oz", "ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "uz";
export const htmlLang: Record<Locale, string> = { uz: "uz-Latn", oz: "uz-Cyrl", ru: "ru", en: "en" };
export const hreflang: Record<Locale, string> = { uz: "uz", oz: "uz-Cyrl", ru: "ru", en: "en" };
export const localeLabel: Record<Locale, string> = { uz: "UZ", oz: "ЎЗ", ru: "RU", en: "EN" };
export const localeName: Record<Locale, string> = { uz: "O‘zbekcha", oz: "Ўзбекча", ru: "Русский", en: "English" };

const dicts = { uz, oz, ru, en };
export type Dict = typeof uz;
export const isLocale = (s: string): s is Locale => (locales as readonly string[]).includes(s);
/** Noma’lum til (masalan, /favicon.ico yoki botlarning /wp-login.php so‘rovi [lang] ga tushsa) — 500 emas, 404 */
export const getDict = (l: Locale): Dict => {
  const d = dicts[l];
  if (!d) notFound();
  return d;
};

export const SITE_URL = (process.env.SITE_URL || "https://agrofinanslizing.uz").replace(/\/$/, "");

/** Sahifa uchun canonical + hreflang (path: "/elektromobillar/" kabi, tilsiz) */
export function alternates(lang: Locale, path: string) {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[hreflang[l]] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = `${SITE_URL}/${defaultLocale}${path}`;
  return { canonical: `${SITE_URL}/${lang}${path}`, languages };
}
