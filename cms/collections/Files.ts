import type { CollectionConfig } from "payload";
import { mediaDir } from "../media-dir";
import { revalidateHooks } from "../hooks";
import { scheduleDocTextIndex } from "../doc-text-index";

export const Files: CollectionConfig = {
  slug: "files",
  labels: { singular: "Hujjat fayli", plural: "Hujjat fayllari" },
  admin: { group: "Fayllar", description: "PDF (yoki eski Word/Excel). Nomlash standarti: YYYY-turi-davr.pdf (masalan 2023-quarterly-q3.pdf), bo‘sh joysiz." },
  access: { read: () => true },
  custom: { totp: { disableAccessWrapper: { read: true } } },
  upload: { staticDir: mediaDir("files"), mimeTypes: [
    "application/pdf",
    // eski saytdan ko‘chirilgan biznes-reja va dividendlar jadvallari
    "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ] },
  hooks: {
    beforeValidate: [({ data, req }) => {
      const name = req.file?.name;
      if (name && !/^\d{4}-[a-z0-9-]+\.(pdf|docx?|xlsx?)$/.test(name)) throw new Error("Fayl nomi standarti: YYYY-turi-davr.pdf (kichik lotin harflar, bo‘sh joysiz)");
      return data;
    }],
    ...revalidateHooks,
    // PDF ichidan qidirish uchun matn indeksi (cms/doc-text-index.ts)
    afterChange: [...(revalidateHooks.afterChange ?? []), ({ doc, req }) => { scheduleDocTextIndex(req.payload); return doc; }],
    afterDelete: [...(revalidateHooks.afterDelete ?? []), ({ doc, req }) => { scheduleDocTextIndex(req.payload); return doc; }],
  },
  fields: [
    // Eski saytdagi manzil (/documents/...): eski havolalar shu fayl orqali yangi manzilga yo‘naltiriladi
    { name: "legacyPath", type: "text", label: "Eski saytdagi manzil", index: true, admin: { readOnly: true, position: "sidebar", condition: (d) => !!d?.legacyPath } },
  ],
};
