# 6. Texnik arxitektura va keyingi bosqichlar

## Stek
- **Next.js 16 (App Router, Turbopack) + TypeScript 5 + Tailwind CSS 4** — statik generatsiya (SSG) + server API.
- Shrift: ALS Agrofont (brendbuk; Regular/Medium/Bold/Black + Bold Expanded sarlavhalar uchun, self-host, `npm run fonts`), zaxira — Manrope Variable (`@fontsource-variable`), ikonlar: lucide (bitta to‘plam).
- Saytda ro‘yxatdan o‘tish va ariza formalari yo‘q (mijoz qarori): CTA — telefon va Telegram.

## Tuzilma
```
app/[lang]/…            sahifalar (uz | oz | ru | en)
app/api/og/             OG rasmlar (1200×630)
app/api/health/         sog‘liq tekshiruvi
components/             ContactCta, Catalog, ModelCard, Header, …
dictionaries/*.ts       4 tildagi barcha matnlar (tuzilmasi bir xil — tekshiruv skripti nazorat qiladi)
content/settings.json   boshlang‘ich (seed) sozlamalar: aloqa, rekvizitlar, shartlar tasdig‘i
content/models.ts       elektromobillar katalogi
content/redirects.mjs   301 redirectlar
lib/routes.ts           sahifalar ro‘yxati; ready=false bo‘limlar menyuda ko‘rinmaydi
scripts/check-content.mjs  imlo, SEO uzunliklari, tillar sinxronligi, [TO‘LDIRING] hisoboti
```

## Muhim qarorlar
- **Kalkulyator va stavka yo‘q** (mijoz qarori): saytda oylik to‘lov hisoblanmaydi va stavka e’lon qilinmaydi; mijoz menejerga qo‘ng‘iroq qiladi yoki Telegram’da yozadi.
- **Aksiya avtomatik**: `promo.endDate` o‘tgach banner yo‘qoladi, sahifa “Aksiya yakunlandi” holatiga o‘tadi. Sahifalar har soatda qayta generatsiya qilinadi.
- **Bo‘sh sahifa yo‘q**: hali qurilmagan bo‘limlar (`ready: false`) menyu, footer va sitemap’da ko‘rinmaydi.
- **Analitika faqat rozilikdan keyin**: GTM cookie bannerida “Roziman” bosilgach yuklanadi; hodisalar `dataLayer` ga yoziladi.
- **Shaxsiy ma’lumotlar**: sayt shaxsga doir ma’lumot yig‘maydi (faqat rozilik bilan analitika).

## Bosqichlar
| Bosqich | Tarkib | Holat |
|---|---|---|
| 1 | Sayt xaritasi, wireframe, kalkulyator, bosh sahifa, katalog, model sahifalari, lizing shartlari, aksiya, aloqa, maxfiylik, SEO asoslari, redirectlar | ✅ |
| 2 | Admin panel (Payload CMS 3, SQLite, TOTP 2FA, admin/editor rollari): modellar, aksiyalar, lizing shartlari, kompaniya, yangiliklar, vakansiyalar, hujjatlar, media. Saqlashda `revalidateTag("cms")` | ✅ |
| 3 | Ochiq ma’lumotlar (/aksiyadorlarga/): bosh sahifa, 16 bo‘lim (matn admin paneldan), hujjatlar kutubxonasi (yil/tur/bo‘lim filtri, qidiruv, URL’da holat), `document_download` hodisasi. Eski saytdagi hujjatlarni ko‘chirish — kompaniya fayllari bilan | ✅ |
| 4 | Agro xizmatlar (bosh sahifa + 4 ichki sahifa, eksport RU/EN batafsil), Kompaniya haqida (vaqt chizig‘i, faoliyat, rekvizitlar), Yangiliklar (kategoriyalar, NewsArticle, admin’da qo‘shilgan yangilik rebuild’siz ochiladi), Vakansiyalar (rezyume — email/telefon), Aksiyalar arxivi, header’da “Kompaniya” ochiladigan menyusi | ✅ |
| 5 | Fotolar admin’dan (“Saytdagi fotolar”: hero, kompaniya, 4 agro, OG), avtomatik OG rasmlar (`/api/og/`), axe audit (`npm run a11y`, 0 buzilish), Lighthouse ≥ 94, `/api/health/`, 500 sahifasi, zaxira skripti, server qo‘llanmasi, Next.js 16 xavfsizlik yangilanishi. Qolgan: kompaniya real fotolari va eski saytning to‘liq URL ro‘yxati | ✅ (kod) · ⬜ (kontent) |
