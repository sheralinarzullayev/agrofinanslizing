import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, setTitleAdmin, titleAdminField, tr, TR_DESCRIPTION } from "../tr";

export const Vacancies: CollectionConfig = {
  slug: "vacancies",
  labels: { singular: "Vakansiya", plural: "Vakansiyalar" },
  admin: { useAsTitle: "titleAdmin", description: TR_DESCRIPTION, group: "Kontent", defaultColumns: ["titleAdmin", "active"] },
  access: { read: () => true },
  hooks: { ...revalidateHooks, beforeChange: [autoOzCollection, setTitleAdmin] },
  fields: [
    tr("title", "Lavozim", { required: true }),
    titleAdminField,
    { name: "active", type: "checkbox", label: "Faol", defaultValue: true },
    tr("location", "Joylashuv"),
    tr("employment", "Bandlik turi"),
    tr("description", "Talablar va shartlar", { type: "richText" }),
  ],
};
