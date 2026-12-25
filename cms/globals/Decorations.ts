import type { GlobalConfig } from "payload";
import { globalAfterChange } from "../hooks";
import { loggedIn } from "../access";

// Bezaklar: sahifa yuklanish chizig‘i (components/TopProgress.tsx) va mavsumiy qor (components/Snow.tsx). Barcha 4 til uchun bitta sozlama.
export const Decorations: GlobalConfig = {
  slug: "decorations",
  label: "Bezaklar (qor, bayram banneri, yuklanish chizig‘i)",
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
    {
      name: "holiday", type: "radio", label: "Bayram banneri (sayt tepasida tabrik qatori)", defaultValue: "auto",
      options: [
        { label: "Avtomatik — sanaga qarab", value: "auto" },
        { label: "O‘chiq", value: "off" },
        { label: "Navro‘z", value: "navruz" },
        { label: "Mustaqillik kuni", value: "mustaqillik" },
        { label: "Yangi yil", value: "yangiyil" },
        { label: "Ramazon hayiti", value: "ramazon" },
        { label: "Qurbon hayiti", value: "qurbon" },
      ],
      admin: {
        description:
          "Avtomatik: Navro‘z — 15–25-mart, Mustaqillik kuni — 25-avgust – 3-sentabr, Yangi yil — 20-dekabr – 5-yanvar (Toshkent vaqti); " +
          "Ramazon va Qurbon hayiti — pastda kiritilgan sanadan 1 kun oldin va 2 kun keyingacha. " +
          "Tabrik matnlari — “Sayt matnlari → Umumiy → holiday”. Tashrif buyuruvchi bannerni yopsa, shu bayramda qayta ko‘rsatilmaydi.",
      },
    },
    {
      type: "row",
      admin: { condition: (d) => d?.holiday !== "off" },
      fields: [
        {
          name: "ramazonDate", type: "date", label: "Ramazon hayiti sanasi (shu yil)",
          admin: { width: "50%", date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" }, description: "Sana oy kalendariga ko‘ra har yili o‘zgaradi — O‘zbekiston musulmonlari idorasi e’lon qilgach kiriting." },
        },
        {
          name: "qurbonDate", type: "date", label: "Qurbon hayiti sanasi (shu yil)",
          admin: { width: "50%", date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" }, description: "Bo‘sh qolsa — avtomatik rejimda bu bayram banneri chiqmaydi." },
        },
      ],
    },
    {
      name: "sunTheme", type: "checkbox", label: "Quyosh botganda sayt o‘zi qorong‘i rejimga o‘tsin (tongda — yorug‘)", defaultValue: true,
      admin: { description: "Toshkentda (ofis koordinatalari bo‘yicha) quyosh chiqishi va botishi har kuni hisoblanadi. Tashrif buyuruvchi oy/quyosh tugmasi bilan o‘zi tanlagan bo‘lsa — uning tanlovi saqlanadi. O‘chirilsa — qurilma sozlamasiga ergashadi." },
    },
    {
      name: "festive", type: "checkbox", label: "Bayram bezagi: Navro‘zda gul barglari, Mustaqillik kunida bayroq ranglaridagi konfetti", defaultValue: true,
      admin: { description: "Bayram banneri ko‘rsatilayotgan kunlarda ekranda ohista yog‘adi (banner “O‘chiq” bo‘lsa yoki qor yoqilgan bo‘lsa — chiqmaydi). Sinab ko‘rish uchun bannerni “Navro‘z” yoki “Mustaqillik kuni”ga qo‘ying." },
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
