import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

// Bezaklar: sahifa yuklanish chizig‘i (components/TopProgress.tsx) va mavsumiy qor (components/Snow.tsx). Barcha 4 til uchun bitta sozlama.
export const Decorations: GlobalConfig = {
  slug: "decorations",
  label: "Bezaklar (qor, yuklanish chizig‘i)",
  admin: {
    group: "Kontent",
    description:
      "Yuklanish chizig‘i — sahifadan sahifaga o‘tganda yuqorida yuguradigan ingichka qizil chiziq. " +
      "Qor tugma va havolalarni to‘smaydi; qurilmasida “harakatni kamaytirish” yoqilgan tashrif buyuruvchilarga ko‘rsatilmaydi.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [globalAfterChange] },
  fields: [
    {
      name: "progressBar", type: "checkbox", label: "Sahifa yuklanayotganda yuqorida chiziq ko‘rsatilsin", defaultValue: true,
    },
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
