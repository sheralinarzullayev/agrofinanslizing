import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, setTitleAdmin, titleAdminField, tr, } from "../tr";

export const Promotions: CollectionConfig = {
  slug: "promotions",
  labels: { singular: "Aksiya", plural: "Aksiyalar" },
  admin: { useAsTitle: "titleAdmin", group: "Kontent", defaultColumns: ["titleAdmin", "startDate", "endDate", "enabled"], description: "Tugash sanasi o‘tgach aksiya saytda avtomatik “Aksiya yakunlandi” holatiga o‘tadi va bannerlar yashiriladi." },
  access: { read: () => true },
  hooks: { ...revalidateHooks, beforeChange: [autoOzCollection, setTitleAdmin] },
  fields: [
    tr("title", "Nomi", { required: true }),
    titleAdminField,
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
