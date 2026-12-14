// 301 redirect jadvali (eski WordPress sayt -> yangi tuzilma).
// To‘liq jadval: docs/03-redirect-jadvali.md. Eski saytning to‘liq URL ro‘yxati crawl qilingach to‘ldiriladi.
const redirects = [
  // Aksiyadorlar bo‘limi: imlo xatosi tuzatilgan slug
  { source: "/aksiyadorlarga/umimiy-yigilish-bayonnomalari", destination: "/uz/aksiyadorlarga/umumiy-yigilish-bayonnomalari/", statusCode: 301 },
  { source: "/aksiyadorlarga", destination: "/uz/aksiyadorlarga/", statusCode: 301 },
  { source: "/aksiyadorlarga/:path*", destination: "/uz/aksiyadorlarga/:path*", statusCode: 301 },
  // WordPress sana bo‘yicha postlar (/2022/05/10/...) va arxivlar -> yangiliklar
  { source: "/:y(\\d{4})/:m(\\d{2})/:d(\\d{2})/:slug*", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/:y(\\d{4})/:m(\\d{2})", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/category/:slug*", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/tag/:slug*", destination: "/uz/yangiliklar/", statusCode: 301 },
  { source: "/author/:slug*", destination: "/uz/kompaniya/", statusCode: 301 },
  { source: "/feed", destination: "/uz/yangiliklar/", statusCode: 301 },
  // Eski WordPress yuklamalari: PDF hujjatlar → hujjatlar kutubxonasi (aniq juftliklar eski URL ro‘yxati bilan qo‘shiladi)
  { source: "/wp-content/uploads/:path(.*\\.pdf)", destination: "/uz/aksiyadorlarga/hujjatlar/", statusCode: 301 },
  // Polylang tipidagi eski til prefikslari [eski URL ro‘yxati bilan TEKSHIRING]
  { source: "/uz-cyrl/:path*", destination: "/oz/:path*", statusCode: 301 },
];

export default redirects;
