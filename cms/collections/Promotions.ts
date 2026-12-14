import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";

export const Promotions: CollectionConfig = {
  slug: "promotions",
  labels: { singular: "Aksiya", plural: "Aksiyalar" },
  admin: { useAsTitle: "title", group: "Kontent", defaultColumns: ["title", "startDate", "endDate", "enabled"], description: "Tugash sanasi o‘tgach aksiya saytda avtomatik “Aksiya yakunlandi” holatiga o‘tadi va bannerlar yashiriladi." },
  access: { read: () => true },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", label: "Nomi", required: true, localized: true },
    { name: "slug", type: "text", label: "Slug", required: true, unique: true },
    { type: "row", fields: [
      { name: "enabled", type: "checkbox", label: "Yoqilgan", defaultValue: true },
      { name: "startDate", type: "date", label: "Boshlanish sanasi", admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
      { name: "endDate", type: "date", label: "Tugash sanasi (yil bilan)", admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
    ] },
    { name: "downPercent", type: "number", label: "Boshlang‘ich to‘lov, %", defaultValue: 0, min: 0, max: 100 },
    { name: "models", type: "relationship", relationTo: "car-models", hasMany: true, label: "Aksiya modellari" },
  ],
};
