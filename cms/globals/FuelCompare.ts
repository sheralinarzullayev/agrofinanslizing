import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

export const FuelCompare: GlobalConfig = {
  slug: "fuel-compare",
  label: "Yoqilg‘i solishtirish",
  admin: { group: "Sozlamalar", description: "Model sahifasidagi “Benzinli avtomobil bilan solishtiring” bloki uchun standart qiymatlar (foydalanuvchi o‘zgartira oladi)." },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    { type: "row", fields: [
      { name: "kmPerMonth", type: "number", label: "Oyiga yurish, km", defaultValue: 2000, required: true },
      { name: "petrolLitersPer100", type: "number", label: "Benzin sarfi, l/100 km", defaultValue: 9, required: true },
      { name: "evKwhPer100", type: "number", label: "Elektr sarfi, kVt·soat/100 km", defaultValue: 16, required: true },
    ] },
    { type: "row", fields: [
      { name: "petrolPricePerLiter", type: "number", label: "Benzin narxi, so‘m/l" },
      { name: "electricityPricePerKwh", type: "number", label: "Elektr narxi, so‘m/kVt·soat" },
    ] },
  ],
};
