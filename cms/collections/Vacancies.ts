import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";

export const Vacancies: CollectionConfig = {
  slug: "vacancies",
  labels: { singular: "Vakansiya", plural: "Vakansiyalar" },
  admin: { useAsTitle: "title", group: "Kontent", defaultColumns: ["title", "location", "active"] },
  access: { read: () => true },
  hooks: revalidateHooks,
  fields: [
    { name: "title", type: "text", label: "Lavozim", required: true, localized: true },
    { type: "row", fields: [
      { name: "location", type: "text", label: "Joylashuv", localized: true },
      { name: "employment", type: "text", label: "Bandlik turi", localized: true },
      { name: "active", type: "checkbox", label: "Faol", defaultValue: true },
    ] },
    { name: "description", type: "richText", label: "Talablar va shartlar", localized: true },
  ],
};
