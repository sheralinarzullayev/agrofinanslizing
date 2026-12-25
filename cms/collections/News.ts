import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, setTitleAdmin, titleAdminField, tr, TR_DESCRIPTION } from "../tr";

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "Yangilik", plural: "Yangiliklar" },
  admin: { useAsTitle: "titleAdmin", description: TR_DESCRIPTION, group: "Kontent", defaultColumns: ["titleAdmin", "category", "publishedAt", "_status"],
    // “Ko‘rish” tugmasi: oxirgi saqlangan qoralamani saytda ochadi (saytga chiqarmasdan). Avval “Qoralamani saqlash”ni bosing.
    preview: (doc) => (doc?.slug ? `/api/preview/?path=${encodeURIComponent(`/uz/yangiliklar/${doc.slug}/`)}` : null),
  },
  versions: { drafts: true },
  access: { read: ({ req: { user } }) => (user ? true : { _status: { equals: "published" } }) },
  hooks: { ...revalidateHooks, beforeChange: [autoOzCollection, setTitleAdmin] },
  fields: [
    tr("title", "Sarlavha", { required: true }),
    titleAdminField,
    { type: "row", fields: [
      { name: "slug", type: "text", label: "URL slug (lotin)", required: true, unique: true, index: true, validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9-]+$/.test(v)) || "Faqat kichik lotin harflar, raqam va chiziqcha" },
      { name: "category", type: "select", label: "Kategoriya", required: true, options: [
        { label: "Kompaniya", value: "company" }, { label: "Elektromobillar", value: "cars" }, { label: "Aksiyalar", value: "promo" }, { label: "Agro", value: "agro" },
      ] },
      { name: "publishedAt", type: "date", label: "Sana", required: true, admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
    ] },
    { name: "image", type: "upload", relationTo: "media", label: "Asosiy rasm" },
    tr("excerpt", "Qisqa annotatsiya", { type: "textarea", maxLength: 220 }),
    tr("content", "Matn", { type: "richText" }),
  ],
};
