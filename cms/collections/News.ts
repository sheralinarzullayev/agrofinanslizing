import type { CollectionConfig, Where } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, setTitleAdmin, titleAdminField, tr, TR_DESCRIPTION } from "../tr";

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "Yangilik", plural: "Yangiliklar" },
  admin: { useAsTitle: "titleAdmin", description: TR_DESCRIPTION, group: "Kontent", defaultColumns: ["titleAdmin", "category", "publishedAt", "publishAt", "_status"],
    // “Ko‘rish” tugmasi: oxirgi saqlangan qoralamani saytda ochadi (saytga chiqarmasdan). Avval “Qoralamani saqlash”ni bosing.
    preview: (doc) => (doc?.slug ? `/api/preview/?path=${encodeURIComponent(`/uz/yangiliklar/${doc.slug}/`)}` : null),
  },
  versions: { drafts: true },
  access: {
    read: ({ req: { user } }): Where | true => (user ? true : { and: [{ _status: { equals: "published" } }, { or: [{ publishAt: { exists: false } }, { publishAt: { less_than_equal: new Date().toISOString() } }] }] }),
  },
  hooks: {
    ...revalidateHooks,
    beforeChange: [autoOzCollection, setTitleAdmin, ({ data }) => {
      // Rejalashtirilgan yangilik: sahifadagi sana — chiqish kuni (Toshkent vaqti)
      if (data?.publishAt) data.publishedAt = new Date(Date.parse(data.publishAt) + 5 * 3600_000).toISOString().slice(0, 10) + "T00:00:00.000Z";
      return data;
    }],
  },
  fields: [
    tr("title", "Sarlavha", { required: true }),
    titleAdminField,
    { type: "row", fields: [
      { name: "slug", type: "text", label: "URL slug (lotin)", required: true, unique: true, index: true, validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9-]+$/.test(v)) || "Faqat kichik lotin harflar, raqam va chiziqcha" },
      { name: "category", type: "select", label: "Kategoriya", required: true, options: [
        { label: "Kompaniya", value: "company" }, { label: "Elektromobillar", value: "cars" }, { label: "Aksiyalar", value: "promo" },
      ] },
      { name: "publishedAt", type: "date", label: "Sana", required: true, admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
    ] },
    {
      name: "publishAt", type: "date", label: "Saytga chiqish vaqti (ixtiyoriy)", index: true,
      admin: {
        position: "sidebar", date: { pickerAppearance: "dayAndTime", displayFormat: "dd.MM.yyyy HH:mm", timeIntervals: 15 },
        description: "Kelajakdagi sana va vaqtni qo‘ysangiz, “Nashr qilish”dan keyin ham yangilik saytda o‘sha paytda chiqadi. Bo‘sh — darhol.",
      },
    },
    { name: "image", type: "upload", relationTo: "media", label: "Asosiy rasm" },
    tr("excerpt", "Qisqa annotatsiya", { type: "textarea", maxLength: 220 }),
    tr("content", "Matn", { type: "richText" }),
  ],
};
