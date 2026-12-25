import { notFound } from "next/navigation";
import uz from "@/dictionaries/uz";
import oz from "@/dictionaries/oz";
import ru from "@/dictionaries/ru";
import en from "@/dictionaries/en";
import { applySiteVars, mergeTexts, readSiteTexts, readSiteVars } from "@/lib/site-texts";
import { newAbcOn } from "@/lib/alphabet";
import { deepNewAbc } from "@/lib/abc";

export const locales = ["uz", "oz", "ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "uz";
export const htmlLang: Record<Locale, string> = { uz: "uz-Latn", oz: "uz-Cyrl", ru: "ru", en: "en" };
export const hreflang: Record<Locale, string> = { uz: "uz", oz: "uz-Cyrl", ru: "ru", en: "en" };
export const localeLabel: Record<Locale, string> = { uz: "O‘Z", oz: "ЎЗ", ru: "РУ", en: "EN" };
export const localeName: Record<Locale, string> = { uz: "O‘zbekcha", oz: "Ўзбекча", ru: "Русский", en: "English" };

const dicts = { uz, oz, ru, en };
export type Dict = typeof uz;
export const isLocale = (s: string): s is Locale => (locales as readonly string[]).includes(s);
const merged = new Map<Locale, { src: unknown; vars: unknown; dict: Dict }>();
/** Lug‘at: koddagi matnlar + admin paneldagi “Sayt matnlari” (lib/site-texts.ts).
 *  Noma’lum til (masalan, /favicon.ico yoki botlarning /wp-login.php so‘rovi [lang] ga tushsa) — 500 emas, 404 */
export const getDict = (l: Locale): Dict => {
  const dict = mergedDict(l);
  if (l !== "uz" || !newAbcOn()) return dict;
  // Yangi alifbo (admin → Sozlamalar → “Yangi alifbo”): O‘Z lug‘ati o‘girilgan nusxasi keshlanadi
  let n = newAbc.get(dict);
  if (!n) { n = deepNewAbc(dict); newAbc.set(dict, n); }
  return n;
};
const newAbc = new WeakMap<Dict, Dict>();

const mergedDict = (l: Locale): Dict => {
  const base = dicts[l];
  if (!base) notFound();
  const src = readSiteTexts()[l];
  const vars = readSiteVars();
  const hit = merged.get(l);
  if (hit && hit.src === src && hit.vars === vars) return hit.dict;
  // Admin matnlari koddagi lug‘at ustiga, so‘ng sozlama qiymatlari (boshlang‘ich to‘lov foizi — Lizing shartlari)
  const dict = applySiteVars(src ? mergeTexts(base, src) : base, l, vars);
  merged.set(l, { src, vars, dict });
  return dict;
};

export const SITE_URL = (process.env.SITE_URL || "https://agrofinanslizing.uz").replace(/\/$/, "");

/** Sahifa uchun canonical + hreflang (path: "/elektromobillar/" kabi, tilsiz) */
export function alternates(lang: Locale, path: string) {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[hreflang[l]] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = `${SITE_URL}/${defaultLocale}${path}`;
  return { canonical: `${SITE_URL}/${lang}${path}`, languages };
}
