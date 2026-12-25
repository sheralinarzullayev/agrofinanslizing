import { youtubeId } from "../../lib/youtube";
import type { CollectionConfig } from "payload";
import { revalidateHooks } from "../hooks";

const num = (name: string, label: string, extra: object = {}) => ({ name, type: "number" as const, label, admin: { width: "33%" }, ...extra });

export const CarModels: CollectionConfig = {
  slug: "car-models",
  labels: { singular: "Elektromobil", plural: "Elektromobillar" },
  admin: { useAsTitle: "name", group: "Kontent", defaultColumns: ["name", "priceFrom", "published", "popular", "order"], description: "Bo‘sh qoldirilgan qiymat saytda [TO‘LDIRING] bo‘lib ko‘rinadi.",
    // “Ko‘rish” tugmasi: model sahifasini yangi oynada ochadi
    preview: (doc) => (doc?.slug ? `/uz/elektromobillar/${doc.slug}/` : null),
  },
  defaultSort: "order",
  access: { read: () => true },
  hooks: revalidateHooks,
  fields: [
    { type: "row", fields: [
      { name: "name", type: "text", label: "Nomi", required: true, admin: { width: "50%" } },
      { name: "brand", type: "text", label: "Brend", required: true, admin: { width: "25%" } },
      { name: "slug", type: "text", label: "URL slug (lotin)", required: true, unique: true, index: true, admin: { width: "25%" }, validate: (v: unknown) => (typeof v === "string" && /^[a-z0-9-]+$/.test(v)) || "Faqat kichik lotin harflar, raqam va chiziqcha" },
    ] },
    { type: "row", fields: [
      { name: "published", type: "checkbox", label: "Katalogda ko‘rsatish", defaultValue: false },
      { name: "popular", type: "checkbox", label: "Bosh sahifada (mashhur)", defaultValue: false },
      num("order", "Tartib raqami", { defaultValue: 100 }),
    ] },
    { type: "row", fields: [
      num("priceFrom", "Narxi …dan (so‘m)", { min: 0 }),
      { name: "availability", type: "select", label: "Mavjudlik", admin: { width: "33%" }, options: [{ label: "Sotuvda", value: "stock" }, { label: "Buyurtma asosida", value: "order" }] },
      num("year", "Yili"),
    ] },
    { name: "body", type: "select", label: "Kuzov turi", options: [{ label: "Sedan", value: "sedan" }, { label: "Krossover", value: "crossover" }, { label: "SUV", value: "suv" }] },
    { type: "collapsible", label: "Texnik xususiyatlar (birliklar: km, km/soat, kVt·soat, kVt, s, mm)", fields: [
      { type: "row", fields: [num("rangeKm", "Zapas xodi, km (CLTC)"), num("topSpeedKmh", "Maks. tezlik, km/soat"), num("batteryKwh", "Batareya, kVt·soat")] },
      { name: "batteryNeedsCheck", type: "checkbox", label: "Batareya qiymati tekshirilishi kerak ([TEKSHIRING] belgisi)" },
      { type: "row", fields: [num("powerKw", "Quvvat, kVt (o.k. avtomatik)"), num("accel0100s", "0–100 km/soat, s"), num("seats", "O‘rindiqlar")] },
      { type: "row", fields: [num("lengthMm", "Uzunlik, mm"), num("widthMm", "Eni, mm"), num("heightMm", "Balandlik, mm")] },
      { type: "row", fields: [num("chargeNormalH", "Oddiy zaryad, soat"), num("chargeFastMin", "Tezkor zaryad, daq")] },
      { type: "row", fields: [num("chargeFastFrom", "Tezkor zaryad: %dan"), num("chargeFastTo", "Tezkor zaryad: %gacha")] },
    ] },
    { name: "gallery", type: "upload", relationTo: "media", hasMany: true, label: "Galereya (5+ foto)" },
    {
      name: "video", type: "text", label: "Video (YouTube havolasi)",
      admin: { description: "Masalan: https://www.youtube.com/watch?v=… yoki https://youtu.be/… — model sahifasida foto ostida chiqadi. Bo‘sh — video ko‘rsatilmaydi." },
      validate: (v: unknown) => !v || !!youtubeId(String(v)) || "YouTube havolasini kiriting (youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/…)",
    },
  ],
};
