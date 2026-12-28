import type { CollectionBeforeValidateHook, CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";
import { autoOzCollection, tr } from "../tr";
import { mediaDir } from "../media-dir";
import { MAX_SIDE } from "../media-check";

// Alt-matn yozilmasa — fayl nomidan (byd-qin-ev-1.webp → “Byd qin ev 1”); ЎЗ undan avtomatik, РУ/EN bo‘sh bo‘lsa saytda O‘Z
const altFromFilename: CollectionBeforeValidateHook = ({ data, req, originalDoc }) => {
  if (!data) return data;
  const alt = { ...(originalDoc?.alt ?? {}), ...(data.alt ?? {}) };
  if (!String(alt.uz ?? "").trim()) {
    const name = String(req.file?.name || data.filename || originalDoc?.filename || "").replace(/\.[a-z0-9]+$/i, "");
    const t = name.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
    if (t) data.alt = { ...alt, uz: t[0].toUpperCase() + t.slice(1) };
  }
  return data;
};

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Rasm", plural: "Rasmlar" },
  admin: { group: "Fayllar", description: "JPG, PNG, WebP, AVIF yoki SVG (logotiplar uchun). Fayl nomi modelga mos bo‘lsin: byd-qin-ev-1.webp. Bitta rasm — barcha tillar uchun. Juda katta rasmlar avtomatik kichraytiriladi (2560 px gacha); past sifat va tavsifsiz rasmlar — Sozlamalar → Sayt holati → “Rasmlar tekshiruvi”." },
  access: { read: () => true },
  custom: { totp: { disableAccessWrapper: { read: true } } },
  upload: {
    staticDir: mediaDir("images"),
    // SVG (logotiplar uchun): Payload yuklashda ichidagi skript/tashqi havolalarni rad etadi va faylni
    // himoya sarlavhasi (CSP) bilan beradi; o‘lchami o‘zgartirilmaydi, asl holicha saqlanadi.
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/svg+xml"],
    formatOptions: { format: "webp", options: { quality: 82 } },
    // Juda katta rasm (masalan telefondan 4000×3000) yuklashda avtomatik kichraytiriladi — eng uzun tomoni 2560 px
    resizeOptions: { width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true },
    imageSizes: [
      { name: "card", width: 640, formatOptions: { format: "webp", options: { quality: 80 } } },
      { name: "large", width: 1600, formatOptions: { format: "webp", options: { quality: 82 } } },
    ],
  },
  hooks: { ...revalidateHooks, beforeValidate: [altFromFilename], beforeChange: [autoOzCollection] },
  fields: [
    { name: "check", type: "ui", admin: { components: { Field: "/cms/components/MediaCheck#MediaCheck" } } },
    tr("alt", "Alt-matn (tavsif, ixtiyoriy)", { description: "Bitta rasm barcha tillarda ishlatiladi. Tavsif yozilmasa — fayl nomidan olinadi; ЎЗ avtomatik, bo‘sh РУ/EN o‘rniga O‘Z ko‘rsatiladi." }),
  ],
};
