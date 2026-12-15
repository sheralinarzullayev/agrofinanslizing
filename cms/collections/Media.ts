import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, tr } from "../tr";
import { mediaDir } from "../media-dir";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Rasm", plural: "Rasmlar" },
  admin: { group: "Fayllar", description: "Fayl nomi modelga mos bo‘lsin: byd-qin-ev-1.webp. Alt-matn — 4 tilda." },
  access: { read: () => true },
  custom: { totp: { disableAccessWrapper: { read: true } } },
  upload: {
    staticDir: mediaDir("images"),
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    formatOptions: { format: "webp", options: { quality: 82 } },
    imageSizes: [
      { name: "card", width: 640, formatOptions: { format: "webp", options: { quality: 80 } } },
      { name: "large", width: 1600, formatOptions: { format: "webp", options: { quality: 82 } } },
    ],
  },
  hooks: { ...revalidateHooks, beforeChange: [autoOzCollection] },
  fields: [tr("alt", "Alt-matn (tavsif)", { required: true })],
};
