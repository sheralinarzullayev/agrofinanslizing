import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, tr } from "../tr";
import { SECTIONS } from "@/lib/sh-meta";

// /aksiyadorlarga/{bo‘lim}/ sahifalaridagi matn (tarkib, rekvizitlar, tushuntirishlar). Hujjatlar alohida — “Aksiyadorlar hujjatlari”.
export const ShareholderPages: CollectionConfig = {
  slug: "shareholder-pages",
  labels: { singular: "Aksiyadorlar bo‘limi matni", plural: "Aksiyadorlar bo‘limlari" },
  admin: {
    useAsTitle: "section",
    group: "Ochiq ma’lumotlar",
    defaultColumns: ["section", "updatedAt"],
    description: "Har bir bo‘lim uchun bitta yozuv. Matn bo‘sh bo‘lsa, saytda [TO‘LDIRING] belgisi ko‘rinadi. Hujjatlar (PDF) “Aksiyadorlar hujjatlari”da qo‘shiladi.",
  },
  access: { read: () => true },
  hooks: { ...revalidateHooks, beforeChange: [autoOzCollection] },
  fields: [
    { name: "section", type: "select", label: "Bo‘lim", required: true, unique: true, options: SECTIONS.map(([value, label]) => ({ value, label })) },
    tr("body", "Matn", { type: "richText" }),
  ],
};
