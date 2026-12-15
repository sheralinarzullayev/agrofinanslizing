import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, setTitleAdmin, titleAdminField, tr, TR_DESCRIPTION } from "../tr";
import { SECTIONS, DOC_TYPES, PERIODS } from "@/lib/sh-meta";

export { SECTIONS, DOC_TYPES } from "@/lib/sh-meta";

export const Documents: CollectionConfig = {
  slug: "documents",
  labels: { singular: "Aksiyadorlar hujjati", plural: "Aksiyadorlar hujjatlari" },
  admin: { useAsTitle: "titleAdmin", description: TR_DESCRIPTION, group: "Ochiq ma’lumotlar", defaultColumns: ["titleAdmin", "section", "docType", "year", "publishedAt"] },
  defaultSort: "-publishedAt",
  access: { read: () => true },
  hooks: { ...revalidateHooks, beforeChange: [autoOzCollection, setTitleAdmin] },
  fields: [
    tr("title", "Nomi (masalan: 2023-yil 3-chorak moliyaviy hisoboti)", { required: true }),
    titleAdminField,
    { type: "row", fields: [
      { name: "section", type: "select", label: "Bo‘lim", required: true, options: SECTIONS.map(([value, label]) => ({ value, label })) },
      { name: "docType", type: "select", label: "Hujjat turi", required: true, options: DOC_TYPES.map(([value, label]) => ({ value, label })) },
    ] },
    { type: "row", fields: [
      { name: "year", type: "number", label: "Yil", required: true, min: 2006, max: 2100 },
      { name: "period", type: "select", label: "Davr", options: PERIODS.map((v) => ({ value: v, label: v === "year" ? "Yil" : v.toUpperCase() })) },
      { name: "publishedAt", type: "date", label: "Nashr sanasi", required: true, admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } } },
    ] },
    { name: "file", type: "upload", relationTo: "files", label: "PDF fayl", required: true },
  ],
};
