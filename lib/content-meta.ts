// Yangiliklar kategoriyalari (CMS qiymati → URL slug). Tarjimalar — dictionaries/*.ts.
export const NEWS_CATS = [["company", "kompaniya"], ["cars", "elektromobillar"], ["promo", "aksiyalar"]] as const;
export type NewsCat = (typeof NEWS_CATS)[number][0];
export const catSlug = (c: string) => NEWS_CATS.find(([v]) => v === c)?.[1] ?? "kompaniya";
export const catBySlug = (s: string) => NEWS_CATS.find(([, sl]) => sl === s)?.[0] ?? null;

