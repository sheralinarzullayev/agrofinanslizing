// Yangiliklar kategoriyalari (CMS qiymati → URL slug) va agro ichki sahifalari. Tarjimalar — dictionaries/*.ts.
export const NEWS_CATS = [["company", "kompaniya"], ["cars", "elektromobillar"], ["promo", "aksiyalar"], ["agro", "agro"]] as const;
export type NewsCat = (typeof NEWS_CATS)[number][0];
export const catSlug = (c: string) => NEWS_CATS.find(([v]) => v === c)?.[1] ?? "kompaniya";
export const catBySlug = (s: string) => NEWS_CATS.find(([, sl]) => sl === s)?.[0] ?? null;

export const AGRO_SLUGS = ["tayyor-boglar", "sugorish-tizimi", "eksport", "texnika"] as const;
export type AgroSlug = (typeof AGRO_SLUGS)[number];
export const isAgro = (s: string): s is AgroSlug => (AGRO_SLUGS as readonly string[]).includes(s);
