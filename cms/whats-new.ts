// “Yangilanishda nima yangi” — admin’ga yangilanishdan keyin birinchi kirishda ko‘rsatiladi (cms/components/AdminProvider.tsx).
// Har yangi ZIP oldidan tepaga yangi yozuv qo‘shiladi; `id` yangi bo‘lsa, oyna yana bir marta chiqadi.
export type WhatsNewItem = { icon: string; title: string; text: string; href?: string };
export type WhatsNewRelease = { id: string; date: string; items: WhatsNewItem[] };

export const WHATS_NEW: WhatsNewRelease[] = [
  {
    id: "2026-12-30a",
    date: "30.12.2026",
    items: [
      { icon: "📑", title: "Umumiy yig‘ilish e’lonlari — PDF", text: "openinfo.uz’dagi aksiyadorlar umumiy yig‘ilishi e’lonlari endi elektron imzoli PDF bo‘lib saytga o‘zi yuklanadi; nomida yig‘ilish sanasi ko‘rsatiladi. Yangi e’lon chiqsa — 6 soat ichida qo‘shiladi.", href: "/uz/aksiyadorlarga/umumiy-yigilish-elonlari/" },
    ],
  },
  {
    id: "2026-12-29b",
    date: "29.12.2026",
    items: [
      { icon: "✏️", title: "Saytda “Tahrirlash” paneli", text: "Admin’ga kirgan holda saytni ochsangiz, pastda panel chiqadi — bosib, aynan shu sahifa matni turgan joyga o‘tasiz. Mehmonlar uni ko‘rmaydi. ✕ bilan yashirish mumkin.", href: "/uz/" },
      { icon: "🎁", title: "“Nima yangi” oynasi", text: "Har yangilanishdan keyin shu oyna qisqacha nima qo‘shilganini ko‘rsatadi. Keyin ham Bosh paneldagi “Nima yangi?” havolasidan ochiladi." },
    ],
  },
  {
    id: "2026-12-29a",
    date: "29.12.2026",
    items: [
      { icon: "🇺🇿", title: "Admin panel o‘zbekcha", text: "Barcha tugma va xabarlar o‘zbek tilida. Bosh panelda tez amallar va sayt holati." , href: "/admin/" },
      { icon: "⇪", title: "Hujjatlarni ommaviy yuklash", text: "Aksiyadorlar hujjatlari → “Ommaviy yuklash”: bir nechta PDF tashlang — bo‘lim, tur, yil va nom o‘zi taxmin qilinadi.", href: "/admin/collections/documents/" },
      { icon: "🔤", title: "Imlo avtomatik to‘g‘rilanadi", text: "Saqlashda o' g' → o‘ g‘, ta'lim → ta’lim; so‘z ichidagi kirill/lotin aralash harflar tuzatiladi." },
      { icon: "⏰", title: "Rejalashtirilgan yangilik", text: "Yangilikda “Saytga chiqish vaqti”ni qo‘ying — o‘sha paytda o‘zi chiqadi.", href: "/admin/collections/news/" },
      { icon: "🛡️", title: "Xavfsizlik xabarlari va email himoyasi", text: "Sayt holati → “Xavfsizlik xabarlari (CSP)”. Email sahifa kodida ochiq yozilmaydi — spam botlar o‘qiy olmaydi.", href: "/admin/globals/site-health/" },
      { icon: "📱", title: "Telefonga o‘rnatish", text: "Saytni telefonga ilova kabi o‘rnatish mumkin; internet yo‘qolsa ham oxirgi ko‘rilgan sahifalar ochiladi." },
    ],
  },
];

export const LATEST_ID = WHATS_NEW[0]?.id ?? "";
