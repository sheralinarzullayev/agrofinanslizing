import type { CollectionConfig } from "payload";
import { mediaDir } from "../media-dir";

export const Files: CollectionConfig = {
  slug: "files",
  labels: { singular: "PDF fayl", plural: "PDF fayllar" },
  admin: { group: "Fayllar", description: "Nomlash standarti: YYYY-turi-davr.pdf (masalan 2023-quarterly-q3.pdf), bo‘sh joysiz." },
  access: { read: () => true },
  custom: { totp: { disableAccessWrapper: { read: true } } },
  upload: { staticDir: mediaDir("files"), mimeTypes: ["application/pdf"] },
  hooks: {
    beforeValidate: [({ data, req }) => {
      const name = req.file?.name;
      if (name && !/^\d{4}-[a-z0-9-]+\.pdf$/.test(name)) throw new Error("Fayl nomi standarti: YYYY-turi-davr.pdf (kichik lotin harflar, bo‘sh joysiz)");
      return data;
    }],
  },
  fields: [],
};
