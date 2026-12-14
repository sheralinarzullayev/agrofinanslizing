# 3. 301 redirect jadvali

Amalda: `content/redirects.mjs` (Next.js `redirects()`, status **301**). Tekshirildi: `curl -I` → `301`.

| Eski URL (WordPress) | Yangi URL | Holat |
|---|---|---|
| `/aksiyadorlarga/umimiy-yigilish-bayonnomalari/` | `/uz/aksiyadorlarga/umumiy-yigilish-bayonnomalari/` | ✅ (imlo xatosi tuzatildi) |
| `/aksiyadorlarga/` | `/uz/aksiyadorlarga/` | ✅ |
| `/aksiyadorlarga/{har qanday}/` | `/uz/aksiyadorlarga/{shu}/` | ✅ |
| `/2022/05/10/%d1%84...%d1%8b/` va har qanday `/YYYY/MM/DD/{slug}/` | `/uz/yangiliklar/` | ✅ |
| `/YYYY/MM/` (sana arxivi) | `/uz/yangiliklar/` | ✅ |
| `/category/{...}/`, `/tag/{...}/` | `/uz/yangiliklar/` | ✅ |
| `/author/{...}/` | `/uz/kompaniya/` | ✅ |
| `/feed/` | `/uz/yangiliklar/` | ✅ |
| `/uz-cyrl/{...}` | `/oz/{...}` | ✅ [TEKSHIRING: eski saytda shunday prefiks bormi] |
| Tilsiz har qanday yangi URL (`/elektromobillar/`) | `/{brauzer tili}/elektromobillar/` | ✅ (`proxy.ts`, 307 — til tanlovi uchun) |

## Hali to‘ldirilishi kerak
Eski saytning to‘liq URL ro‘yxati kerak. Ishlab chiqish muhitidan agrofinanslizing.uz va web.archive.org’ga ulanish taqiqlangan (tarmoq sozlamasi), shuning uchun ro‘yxatni quyidagi usullardan biri bilan oling:
1. Google Search Console → Indeksatsiya → Sahifalar → Eksport (CSV) — eng ishonchli (Google bilgan barcha URL’lar).
2. Eski WordPress: `https://agrofinanslizing.uz/wp-sitemap.xml` (yoki `/sitemap_index.xml`) — brauzerda ochib saqlang.
3. Yandex Webmaster → Indeksatsiya → Qidiruvdagi sahifalar → Eksport.

Ro‘yxat kelgach, juftliklar `content/redirects.mjs` ga qo‘shiladi. Quyidagilar [TO‘LDIRING]:

| Eski URL | Yangi URL |
|---|---|
| Eski bosh sahifa ruscha/inglizcha versiyalari (`/ru/`, `/en/` bo‘lsa — avtomatik mos keladi) | — |
| Eski elektromobil sahifalari (har bir model) | `/uz/elektromobillar/{model-slug}/` |
| Eski “Lizing shartlari” / “Hujjatlar” sahifalari | `/uz/lizing-shartlari/` |
| Eski aksiya sahifasi | `/uz/aksiyalar/` |
| Eski aloqa sahifasi | `/uz/aloqa/` |
| Test postlar: “Mevali daraxtlar”, “Lizing yangiliklari”, “Oxirgi habarlar” | `/uz/yangiliklar/` (ko‘chirilmaydi) |
| `/wp-content/uploads/...pdf` (aksiyadorlar hujjatlari) | umumiy qoida ✅: `/uz/aksiyadorlarga/hujjatlar/`; muhim fayllar uchun aniq juftlik → `/api/files/file/YYYY-turi-davr.pdf` |
