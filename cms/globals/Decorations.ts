import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

// Mavsumiy bezak: saytda qor yog‘ishi (components/Snow.tsx). Barcha 4 til uchun bitta sozlama.
export const Decorations: GlobalConfig = {
  slug: "decorations",
  label: "Qor (bezak)",
  admin: {
    group: "Kontent",
    description:
      "Saytda qor yog‘ishini yoqish yoki o‘chirish. Qor tugma va havolalarni to‘smaydi; qurilmasida “harakatni kamaytirish” yoqilgan tashrif buyuruvchilarga ko‘rsatilmaydi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    { name: "snow", type: "checkbox", label: "Saytda qor yog‘sin", defaultValue: false },
    {
      name: "snowAmount", type: "radio", label: "Qor miqdori", defaultValue: "medium",
      options: [
        { label: "Kam", value: "light" },
        { label: "O‘rtacha", value: "medium" },
        { label: "Ko‘p", value: "heavy" },
      ],
      admin: { layout: "horizontal", condition: (d) => !!d?.snow },
    },
    {
      name: "snowUntil", type: "date", label: "Shu sanadan keyin o‘zi o‘chsin (ixtiyoriy)",
      admin: {
        condition: (d) => !!d?.snow,
        description: "Masalan, 1-mart. Bo‘sh qolsa — qor siz o‘chirmaguningizcha yog‘averadi.",
        date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" },
      },
    },
  ],
};
