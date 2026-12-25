// 301 redirect jadvali (eski WordPress sayt -> yangi tuzilma).
// To‘liq jadval: docs/03-redirect-jadvali.md. Rus tilidagi kirill slug’lar (/ru/лизинг/) — proxy.ts’da.
// Eski hujjat havolalari (/documents/...) — app/documents/[...path]/route.ts.
// Eski sahifa → yangi sahifa (eski saytning WordPress eksportidagi barcha sahifalar va menyular bo‘yicha)
const pages = {
  // bosh sahifa variantlari va bloglar
  "/home": "/uz/", "/home-2": "/uz/", "/home-3": "/uz/", "/home-4": "/uz/", "/home-5": "/uz/", "/home-6": "/uz/", "/home-7": "/uz/",
  "/blog": "/uz/yangiliklar/",
  // aksiyadorlar uchun ochiq ma’lumotlar (eski saytda ildizda turgan sahifalar)
  "/moliyaviy-korsatkichlar": "/uz/aksiyadorlarga/moliyaviy-hisobotlar/",
  "/audit-xulosalar": "/uz/aksiyadorlarga/audit-xulosalari/",
  "/hujjatlar": "/uz/aksiyadorlarga/hujjatlar/",
  "/boshqa-elonlar": "/uz/aksiyadorlarga/boshqa-elonlar/",
  "/elonlar": "/uz/aksiyadorlarga/tanlovlar-va-tenderlar/",
  "/tanlovlar-va-tenderlar": "/uz/aksiyadorlarga/tanlovlar-va-tenderlar/",
  "/biznes-reja": "/uz/aksiyadorlarga/biznes-reja/",
  "/jamiyat-boshqaruvi": "/uz/aksiyadorlarga/jamiyat-boshqaruvi/",
  "/kuzatuv-kengashi": "/uz/aksiyadorlarga/kuzatuv-kengashi/",
  "/taftish-komissiyasi": "/uz/aksiyadorlarga/taftish-komissiyasi/",
  "/nizomlar": "/uz/aksiyadorlarga/nizomlar/",
  "/tashkiliy-tuzilma": "/uz/aksiyadorlarga/tashkiliy-tuzilma/",
  "/affillangan-shaxslar": "/uz/aksiyadorlarga/affillangan-shaxslar/",
  "/aksiyalar-bilan-ishlash": "/uz/aksiyadorlarga/aksiyalar-bilan-ishlash/",
  "/aksiyadorlarga/elonlar": "/uz/aksiyadorlarga/umumiy-yigilish-elonlari/",
  "/aksiyadorlarga/umimiy-yigilish-bayonnomalari": "/uz/aksiyadorlarga/umumiy-yigilish-bayonnomalari/",
  // kompaniya, xizmatlar, elektromobillar
  "/jamiyat-haqida": "/uz/kompaniya/", "/biz-haqimizda": "/uz/kompaniya/",
  "/lizing-hizmatlari": "/uz/lizing-shartlari/",
  "/bogdorchilik": "/uz/", "/bog": "/uz/",
  "/elektromobillar-byd": "/uz/elektromobillar/", "/elektromobillar-volkswagen": "/uz/elektromobillar/", "/elektromobillar-honda": "/uz/elektromobillar/",
  "/aksiya": "/uz/aksiyalar/",
};

const redirects = [
  ...Object.entries(pages).map(([source, destination]) => ({ source, destination, statusCode: 301 })),
  // Shablon (Elementor) portfoliolari va olib tashlangan agro bo‘limi → bosh sahifa
  { source: "/portfolios/:slug*", destination: "/uz/", statusCode: 301 },
  { source: "/portfolio-category/:slug*", destination: "/uz/", statusCode: 301 },
  { source: "/:lang(uz|oz|ru|en)/agro/:slug*", destination: "/:lang/", statusCode: 301 },
  { source: "/aksiyadorlarga", destination: "/uz/aksiyadorlarga/", statusCode: 301 },
  { source: "/aksiyadorlarga/:path*", destination: "/uz/aksiyadorlarga/:path*", statusCode: 301 },
  // WordPress sana bo‘yicha postlar (/2022/05/10/...) va arxivlar -> yangiliklar
  { source: "/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug*", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/:y(\\d{4})/:m(\\d{2})", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/category/mahsulotlar/:rest*", destination: "/uz/elektromobillar/", statusCode: 301 },
  { source: "/category/:slug*", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/tag/:slug*", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/author/:slug*", destination: "/uz/kompaniya/", statusCode: 301 },
  { source: "/feed", destination: "/uz/yangiliklar/", statusCode: 301 },
  // Eski saytning til prefiksli WordPress arxivlari (/uz/category/mahsulotlar/ va h.k.)
  { source: "/:lang(uz|oz|ru|en)/category/mahsulotlar/:rest*", destination: "/:lang/elektromobillar/", statusCode: 301 },
  { source: "/:lang(uz|oz|ru|en)/category/:slug*", destination: "/:lang/yangiliklar/", statusCode: 301 },
  { source: "/:lang(uz|oz|ru|en)/tag/:slug*", destination: "/:lang/yangiliklar/", statusCode: 301 },
  { source: "/:lang(uz|oz|ru|en)/author/:slug*", destination: "/:lang/kompaniya/", statusCode: 301 },
  { source: "/:lang(uz|oz|ru|en)/feed", destination: "/:lang/yangiliklar/", statusCode: 301 },
  { source: "/:lang(uz|oz|ru|en)/:y(\\d{4})/:m(\\d{2})/:rest*", destination: "/:lang/yangiliklar/", statusCode: 301 },
  // Eski WordPress yuklamalari (rasmlar, PDF) → hujjatlar kutubxonasi
  { source: "/wp-content/uploads/:path(.*\\.pdf)", destination: "/uz/aksiyadorlarga/hujjatlar/", statusCode: 301 },
];

export default redirects;
