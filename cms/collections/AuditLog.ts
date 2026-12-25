import type { CollectionConfig } from "payload";
import { adminOnly } from "../access";
import { AUDIT_SLUG } from "../audit";

// O‘zgarishlar jurnali — faqat ko‘rish uchun (yozuvlarni cms/audit.ts avtomatik qo‘shadi).
// Tahrirlash va o‘chirish hech kimga mumkin emas; 1 yildan eskilari avtomatik tozalanadi.
export const AuditLog: CollectionConfig = {
  slug: AUDIT_SLUG,
  labels: { singular: "Jurnal yozuvi", plural: "O‘zgarishlar jurnali" },
  admin: {
    group: "Tizim",
    useAsTitle: "summary",
    defaultColumns: ["createdAt", "user", "action", "section", "title"],
    description: "Admin panelda kim, qachon va nimani o‘zgartirgani. Faqat administratorlar ko‘radi; yozuvlarni o‘zgartirib yoki o‘chirib bo‘lmaydi. 1 yil saqlanadi.",
    pagination: { defaultLimit: 50 },
    listSearchableFields: ["user", "section", "title", "changes"],
  },
  access: { read: adminOnly, create: () => false, update: () => false, delete: () => false },
  timestamps: true,
  defaultSort: "-createdAt",
  fields: [
    { name: "user", type: "text", label: "Kim", index: true, admin: { readOnly: true } },
    {
      name: "action", type: "select", label: "Amal", index: true, admin: { readOnly: true },
      options: [
        { label: "Yaratildi", value: "create" },
        { label: "O‘zgartirildi", value: "update" },
        { label: "O‘chirildi", value: "delete" },
        { label: "Tizimga kirdi", value: "login" },
      ],
    },
    { name: "section", type: "text", label: "Bo‘lim", index: true, admin: { readOnly: true } },
    { name: "title", type: "text", label: "Nomi", admin: { readOnly: true } },
    { name: "changes", type: "textarea", label: "Nima o‘zgardi (avval → keyin)", admin: { readOnly: true, rows: 12 } },
    { name: "slugRef", type: "text", label: "Bo‘lim kodi", admin: { readOnly: true, hidden: true } },
    { name: "docId", type: "text", label: "Hujjat ID", admin: { readOnly: true, hidden: true } },
    { name: "summary", type: "text", label: "Qisqacha", admin: { readOnly: true, hidden: true } },
  ],
};
