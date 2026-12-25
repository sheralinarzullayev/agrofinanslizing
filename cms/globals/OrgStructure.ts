import type { Field, GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";
import { autoOzGlobal, tr } from "../tr";

// Tashkiliy tuzilma: Aksiyadorlarga → “Tashkiliy tuzilma” sahifasidagi interaktiv sxema (components/sh/OrgChart.tsx).
// 3 darajagacha: masalan, Kuzatuv kengashi → Direktor → bo‘limlar. Bo‘sh bo‘lsa — sxema ko‘rsatilmaydi.
const node = (depth: number): Field[] => [
  tr("title", "Nomi (organ, lavozim yoki bo‘lim)", { required: true }),
  { name: "person", type: "text", label: "Rahbar F.I.Sh. (ixtiyoriy)", admin: { description: "ЎЗ versiyada avtomatik kirill yozuvida chiqadi." } },
  tr("note", "Qisqa izoh (ixtiyoriy)", { type: "textarea" }),
  ...(depth < 3
    ? [{
        name: depth === 1 ? "units" : "subunits", type: "array", label: depth === 1 ? "Quyi bo‘linmalar" : "Quyi bo‘linmalar (3-daraja)",
        labels: { singular: "Bo‘linma", plural: "Bo‘linmalar" },
        admin: { components: { RowLabel: "/cms/components/TextLabel#TextRowLabel" } },
        fields: node(depth + 1),
      } as Field]
    : []),
];

export const OrgStructure: GlobalConfig = {
  slug: "org-structure",
  label: "Tashkiliy tuzilma",
  admin: {
    group: "Kontent",
    description:
      "Aksiyadorlarga → “Tashkiliy tuzilma” sahifasidagi sxema. Yuqoridan pastga tartibda kiriting (masalan: Umumiy yig‘ilish → Kuzatuv kengashi → Direktor). " +
      "Har bir bandning ichiga quyi bo‘linmalar qo‘shish mumkin (3 darajagacha). Saytda bosilganda ochiladi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { beforeChange: [autoOzGlobal], afterChange: [globalAfterChange] },
  fields: [
    {
      name: "nodes", type: "array", label: "Tuzilma (yuqori daraja)", labels: { singular: "Band", plural: "Bandlar" },
      admin: { components: { RowLabel: "/cms/components/TextLabel#TextRowLabel" } },
      fields: node(1),
    },
  ],
};
