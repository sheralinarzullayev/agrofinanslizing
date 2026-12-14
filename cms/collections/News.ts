import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "Yangilik", plural: "Yangiliklar" },
  admin: { useAsTitle: "title", group: "Kontent", defaultColumns: ["title", "category", "publishedAt", "_status"] },
  versions: { drafts: true },
  access: { read: ({ req: { user } }) => (user ? true : { _status: { equals: "published" } }) },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", label: "Sarlavha", required: true, localized: true },
    { type: "row", fields: [
      { name: "slug", type: "text", label: "URL slug (lotin)", required: true, unique: true, index: true, validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9-]+$/.test(v)) || "Faqat kichik lotin harflar, raqam va chiziqcha" },
      { name: "category", type: "select", label: "Kategoriya", required: true, options: [
        { label: "Kompaniya", value: "company" }, { label: "Elektromobillar", value: "cars" }, { label: "Aksiyalar", value: "promo" }, { label: "Agro", value: "agro" },
      ] },
      { name: "publishedAt", type: "date", label: "Sana", required: true, admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
    ] },
    { name: "image", type: "upload", relationTo: "media", label: "Asosiy rasm" },
    { name: "excerpt", type: "textarea", label: "Qisqa annotatsiya", localized: true, maxLength: 220 },
    { name: "content", type: "richText", label: "Matn", localized: true },
  ],
};
