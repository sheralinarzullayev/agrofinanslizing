// Aksiyadorlar bo‘limi: bo‘lim slug’lari va hujjat turlari (admin panel va sayt uchun yagona manba).
// Tarjimalar — dictionaries/*.ts → sh.sections / sh.types.
export const SECTIONS = [
  ["jamiyat-boshqaruvi", "Jamiyat boshqaruvi"], ["kuzatuv-kengashi", "Kuzatuv kengashi"], ["taftish-komissiyasi", "Taftish komissiyasi"],
  ["nizomlar", "Nizomlar va ichki hujjatlar"], ["tashkiliy-tuzilma", "Tashkiliy tuzilma"], ["muhim-faktlar", "Muhim faktlar"],
  ["moliyaviy-hisobotlar", "Moliyaviy hisobotlar"], ["audit-xulosalari", "Audit xulosalari"], ["umumiy-yigilish-elonlari", "Umumiy yig‘ilish e’lonlari"],
  ["umumiy-yigilish-bayonnomalari", "Umumiy yig‘ilish bayonnomalari"], ["affillangan-shaxslar", "Affillangan shaxslar"], ["dividendlar", "Dividendlar"],
  ["biznes-reja", "Biznes-reja"], ["tanlovlar-va-tenderlar", "Tanlovlar va tenderlar"], ["aksiyalar-bilan-ishlash", "Aksiyalar bilan ishlash"], ["boshqa-elonlar", "Boshqa e’lonlar"],
] as const;
export const DOC_TYPES = [
  ["annual", "Yillik hisobot"], ["quarterly", "Choraklik hisobot"], ["audit", "Audit xulosasi"], ["fact", "Muhim fakt"],
  ["meeting-notice", "Yig‘ilish e’loni"], ["minutes", "Bayonnoma"], ["charter", "Nizom / ichki hujjat"], ["other", "Boshqa"],
] as const;
export const PERIODS = ["year", "q1", "q2", "q3", "q4"] as const;

export type SectionSlug = (typeof SECTIONS)[number][0];
export type DocType = (typeof DOC_TYPES)[number][0];
export const SECTION_SLUGS = SECTIONS.map(([s]) => s) as SectionSlug[];
export const isSection = (s: string): s is SectionSlug => (SECTION_SLUGS as string[]).includes(s);
