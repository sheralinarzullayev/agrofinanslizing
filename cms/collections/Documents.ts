import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";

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

export const Documents: CollectionConfig = {
  slug: "documents",
  labels: { singular: "Aksiyadorlar hujjati", plural: "Aksiyadorlar hujjatlari" },
  admin: { useAsTitle: "title", group: "Ochiq ma’lumotlar", defaultColumns: ["title", "section", "docType", "year", "publishedAt"] },
  defaultSort: "-publishedAt",
  access: { read: () => true },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", label: "Nomi (masalan: 2023-yil 3-chorak moliyaviy hisoboti)", required: true, localized: true },
    { type: "row", fields: [
      { name: "section", type: "select", label: "Bo‘lim", required: true, options: SECTIONS.map(([value, label]) => ({ value, label })) },
      { name: "docType", type: "select", label: "Hujjat turi", required: true, options: DOC_TYPES.map(([value, label]) => ({ value, label })) },
    ] },
    { type: "row", fields: [
      { name: "year", type: "number", label: "Yil", required: true, min: 2006, max: 2100 },
      { name: "period", type: "select", label: "Davr", options: ["year", "q1", "q2", "q3", "q4"].map((v) => ({ value: v, label: v === "year" ? "Yil" : v.toUpperCase() })) },
      { name: "publishedAt", type: "date", label: "Nashr sanasi", required: true, admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
    ] },
    { name: "file", type: "upload", relationTo: "files", label: "PDF fayl", required: true },
  ],
};
