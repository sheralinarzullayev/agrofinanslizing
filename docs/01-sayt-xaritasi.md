# 1. Sayt xaritasi — Agro Finans Lizing AJ

Til prefikslari: `/uz/` (o‘zbek lotin, asosiy, `x-default`), `/oz/` (o‘zbek kirill, hreflang `uz-Cyrl`), `/ru/`, `/en/`.
Sluglar hamma tillarda bir xil va faqat lotin harflarida — hreflang juftlari 1:1 mos keladi.

Belgilar: ✅ — qurilgan (kod ishlaydi) · ⏳ — keyingi bosqich.

Header menyusi: Elektromobillar · Lizing shartlari · Aksiyalar · Agro xizmatlar · Kompaniya ▾ (Biz haqimizda, Yangiliklar, Vakansiyalar, Aloqa). Yangilik kategoriyalari: `/{til}/yangiliklar/kategoriya/{kompaniya|elektromobillar|aksiyalar|agro}/` (bo‘sh kategoriya — noindex, sitemap’da yo‘q).

## Asosiy menyu (6 band)

| # | Band | URL | Holat |
|---|------|-----|-------|
| 1 | Bosh sahifa | `/{til}/` | ✅ |
| 2 | Elektromobillar (katalog, filtr + saralash) | `/{til}/elektromobillar/` | ✅ |
| 2.1 | Model sahifasi (shablon) | `/{til}/elektromobillar/{model-slug}/` | ✅ |
| 3 | Lizing shartlari | `/{til}/lizing-shartlari/` | ✅ |
| 4 | Aksiyalar (davlat xizmatchilari) | `/{til}/aksiyalar/` | ✅ |
| 4.1 | Aksiyalar arxivi | `/{til}/aksiyalar/arxiv/` | ✅ |
| 5 | Bog‘dorchilik va agro xizmatlar | `/{til}/agro/` | ✅ |
| 5.1 | Tayyor intensiv bog‘lar va uzumzorlar | `/{til}/agro/tayyor-boglar/` | ✅ |
| 5.2 | Sug‘orish tizimi bilan yer tayyorlash | `/{til}/agro/sugorish-tizimi/` | ✅ |
| 5.3 | Meva-sabzavot eksporti (RU/EN puxta) | `/{til}/agro/eksport/` | ✅ |
| 5.4 | Qishloq xo‘jaligi texnikasi va ehtiyot qismlar | `/{til}/agro/texnika/` | ✅ |
| 6 | Kompaniya haqida | `/{til}/kompaniya/` | ✅ |
| 6.1 | Yangiliklar (+ kategoriyalar) | `/{til}/yangiliklar/`, `/{til}/yangiliklar/{slug}/` | ✅ |
| 6.2 | Vakansiyalar | `/{til}/vakansiyalar/` | ✅ |
| 6.3 | Aloqa | `/{til}/aloqa/` | ✅ |

## Xizmat sahifalari

| Sahifa | URL | Holat |
|--------|-----|-------|
| Kimlar uchun: jismoniy shaxslar | `/{til}/lizing-shartlari/#jismoniy` | ✅ |
| Kimlar uchun: yuridik shaxslar | `/{til}/lizing-shartlari/#yuridik` | ✅ |
| Kimlar uchun: davlat xizmatchilari | `/{til}/aksiyalar/` | ✅ |
| Maxfiylik siyosati | `/{til}/maxfiylik-siyosati/` | ✅ |
| 404 | — | ✅ |
| `sitemap.xml`, `robots.txt` | `/sitemap.xml`, `/robots.txt` | ✅ |

## Yuqori ingichka panel (barcha sahifalarda)
Telefon (`tel:+998781134349`) · Telegram [TO‘LDIRING] · til almashtirgich (UZ / ЎЗ / RU / EN) · “Aksiyadorlarga”.
Header: logotip · 6 bandli menyu · doimiy CTA **“Qo‘ng‘iroq qilish”** (saytda ro‘yxatdan o‘tish va ariza formalari yo‘q).
Mobil: pastda yopishqoq panel (Qo‘ng‘iroq · Telegram) + o‘ngda suzuvchi tugmalar (desktop).

## Ochiq ma’lumotlar — `/{til}/aksiyadorlarga/` (o‘z ichki menyusi bilan) ✅

Bo‘lim matni — admin panel → “Aksiyadorlar bo‘limlari”; PDF hujjatlar — “Aksiyadorlar hujjatlari” (bo‘lim, tur, yil, davr, nashr sanasi). Bo‘sh bo‘lim sahifada [TO‘LDIRING] belgisi va “hujjatlar hali joylanmagan” yozuvi bilan ko‘rinadi.

| Bo‘lim | URL |
|--------|-----|
| Jamiyat boshqaruvi | `/aksiyadorlarga/jamiyat-boshqaruvi/` |
| Kuzatuv kengashi | `/aksiyadorlarga/kuzatuv-kengashi/` |
| Taftish komissiyasi | `/aksiyadorlarga/taftish-komissiyasi/` |
| Nizomlar va ichki hujjatlar | `/aksiyadorlarga/nizomlar/` |
| Tashkiliy tuzilma | `/aksiyadorlarga/tashkiliy-tuzilma/` |
| Muhim faktlar | `/aksiyadorlarga/muhim-faktlar/` |
| Moliyaviy hisobotlar (yillik, choraklik) | `/aksiyadorlarga/moliyaviy-hisobotlar/` |
| Audit xulosalari | `/aksiyadorlarga/audit-xulosalari/` |
| Umumiy yig‘ilish e’lonlari | `/aksiyadorlarga/umumiy-yigilish-elonlari/` |
| Umumiy yig‘ilish bayonnomalari | `/aksiyadorlarga/umumiy-yigilish-bayonnomalari/` |
| Affillangan shaxslar | `/aksiyadorlarga/affillangan-shaxslar/` |
| Dividendlar | `/aksiyadorlarga/dividendlar/` |
| Biznes-reja | `/aksiyadorlarga/biznes-reja/` |
| Tanlovlar va tenderlar | `/aksiyadorlarga/tanlovlar-va-tenderlar/` |
| Aksiyalar bilan ishlash | `/aksiyadorlarga/aksiyalar-bilan-ishlash/` |
| Boshqa e’lonlar | `/aksiyadorlarga/boshqa-elonlar/` |
| Hujjatlar kutubxonasi (filtr: yil, tur; qidiruv) | `/aksiyadorlarga/hujjatlar/` |

Fayl nomlash standarti: `YYYY-turi-davr.pdf` → `2023-quarterly-q3.pdf`, `2022-annual.pdf`, `2022-audit.pdf`.
