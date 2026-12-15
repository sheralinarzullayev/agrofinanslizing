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
| `/{til}/category/mahsulotlar/`, `/category/mahsulotlar/` | `/{til}/elektromobillar/` | ✅ |
| `/{til}/category/…`, `/{til}/tag/…`, `/{til}/YYYY/MM/…`, `/{til}/feed` | `/{til}/yangiliklar/` | ✅ |
| `/{til}/author/…` | `/{til}/kompaniya/` | ✅ |
| `/author/{...}/` | `/uz/kompaniya/` | ✅ |
| `/feed/` | `/uz/yangiliklar/` | ✅ |
| `/uz-cyrl/{...}` | `/oz/{...}` | ✅ [TEKSHIRING: eski saytda shunday prefiks bormi] |
| Tilsiz har qanday yangi URL (`/`, `/elektromobillar/`) | `/uz/…` (har doim o‘zbekcha; brauzer tili hisobga olinmaydi) | ✅ (`proxy.ts`, 307) |

## Eski saytning sahifalari (WordPress eksporti, 2026-12-14 bo‘yicha)
Manba: eski saytning “Инструменты → Экспорт” fayli (37 sahifa, 5 post, menyular). Hammasi 301.

| Eski URL | Yangi URL |
|---|---|
| `/home/`, `/home-2/` … `/home-7/` | `/uz/` |
| `/blog/` | `/uz/yangiliklar/` |
| `/moliyaviy-korsatkichlar/` | `/uz/aksiyadorlarga/moliyaviy-hisobotlar/` |
| `/audit-xulosalar/` | `/uz/aksiyadorlarga/audit-xulosalari/` |
| `/hujjatlar/` | `/uz/aksiyadorlarga/hujjatlar/` |
| `/boshqa-elonlar/` | `/uz/aksiyadorlarga/boshqa-elonlar/` |
| `/elonlar/`, `/tanlovlar-va-tenderlar/` | `/uz/aksiyadorlarga/tanlovlar-va-tenderlar/` |
| `/biznes-reja/` | `/uz/aksiyadorlarga/biznes-reja/` |
| `/jamiyat-boshqaruvi/`, `/kuzatuv-kengashi/`, `/taftish-komissiyasi/`, `/nizomlar/`, `/tashkiliy-tuzilma/`, `/affillangan-shaxslar/`, `/aksiyalar-bilan-ishlash/` | `/uz/aksiyadorlarga/{shu slug}/` |
| `/aksiyadorlarga/elonlar/` | `/uz/aksiyadorlarga/umumiy-yigilish-elonlari/` |
| `/aksiyadorlarga/dividendlar/`, `/aksiyadorlarga/muhim-faktlar/` | `/uz/aksiyadorlarga/{shu}/` (umumiy qoida) |
| `/jamiyat-haqida/`, `/biz-haqimizda/` | `/uz/kompaniya/` |
| `/lizing-hizmatlari/` | `/uz/lizing-shartlari/` |
| `/bogdorchilik/`, `/bog/` | `/uz/agro/` |
| `/elektromobillar-byd/`, `/elektromobillar-volkswagen/`, `/elektromobillar-honda/` | `/uz/elektromobillar/` |
| `/aksiya/` | `/uz/aksiyalar/` |
| `/portfolios/…`, `/portfolio-category/…` (shablon sahifalari) | `/uz/agro/` |
| `/elektromobillar/`, `/vakansiyalar/`, `/lizing-shartlari/` | tilsiz yo‘l → `/{til}/…` (`proxy.ts`) |

### Rus tilidagi eski sahifalar (kirill slug’lar, `proxy.ts`)
| Eski URL | Yangi URL |
|---|---|
| `/ru/лизинг/` | `/ru/lizing-shartlari/` |
| `/ru/о-нас/` | `/ru/kompaniya/` |
| `/ru/акционерам/` | `/ru/aksiyadorlarga/` |
| `/ru/садоводство/` | `/ru/agro/` |
| `/ru/аудиторские-заключения/` | `/ru/aksiyadorlarga/audit-xulosalari/` |
| `/ru/документация/` | `/ru/aksiyadorlarga/hujjatlar/` |
| `/ru/финансовые-показатели/` | `/ru/aksiyadorlarga/moliyaviy-hisobotlar/` |

`/ru/` va `/en/` eski saytlari alohida WordPress bo‘lgan (eksportda yo‘q) — ulardagi boshqa sahifalar [TO‘LDIRING: Search Console’dan ro‘yxat].

### Hujjatlar (`/documents/…`)
Eski saytdagi 148 ta hujjat havolasi (`/documents/Bayon2022.PDF` va h.k.) `app/documents/[...path]/route.ts` orqali yangi faylga **301** bilan yo‘naltiriladi (fayl yozuvidagi “Eski saytdagi manzil” maydoni bo‘yicha). Fayl hali ko‘chirilmagan bo‘lsa — `/uz/aksiyadorlarga/hujjatlar/` (302).
Hujjatlar ro‘yxati: `content/legacy/documents.json`; import: `LEGACY_DOCS_DIR=… npm run import-legacy`.
