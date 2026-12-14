# 6. Texnik arxitektura va keyingi bosqichlar

## Stek
- **Next.js 15 (App Router) + TypeScript 5 + Tailwind CSS 4** — statik generatsiya (SSG) + server API.
- Shrift: Manrope Variable (self-host, `@fontsource-variable`), ikonlar: lucide (bitta to‘plam).
- PDF: `pdfkit` + DejaVu Sans (kirill/lotin to‘liq).
- Formalar: `zod` server validatsiyasi, Telegram Bot API, SMTP (`nodemailer`), CRM webhook, JSONL arxiv.

## Tuzilma
```
app/[lang]/…            sahifalar (uz | oz | ru | en)
app/api/lead/           ariza (JSON) · app/api/lead/files/ — hujjatlar · app/api/schedule/ — PDF jadval
components/             Calculator, LeadForm, Catalog, ModelCard, FuelCompare, Header, …
dictionaries/*.ts       4 tildagi barcha matnlar (tuzilmasi bir xil — tekshiruv skripti nazorat qiladi)
content/settings.json   admin sozlamalari: stavkalar, muddatlar, aksiya sanalari, aloqa
content/models.ts       elektromobillar katalogi
content/redirects.mjs   301 redirectlar
lib/calc.ts             annuitet formulasi (klient va server uchun bitta)
lib/routes.ts           sahifalar ro‘yxati; ready=false bo‘limlar menyuda ko‘rinmaydi
scripts/check-content.mjs  imlo, SEO uzunliklari, tillar sinxronligi, [TO‘LDIRING] hisoboti
```

## Muhim qarorlar
- **Stavka kodga yozilmagan**: kalkulyator va PDF stavkani `settings.json` dan oladi; PDF serverda qayta hisoblanadi (klient yuborgan stavkaga ishonilmaydi).
- **Aksiya avtomatik**: `promo.endDate` o‘tgach banner yo‘qoladi, sahifa “Aksiya yakunlandi” holatiga o‘tadi, “Davlat xizmatchisi” turi kalkulyatordan olinadi. Sahifalar har soatda qayta generatsiya qilinadi.
- **Bo‘sh sahifa yo‘q**: hali qurilmagan bo‘limlar (`ready: false`) menyu, footer va sitemap’da ko‘rinmaydi.
- **Analitika faqat rozilikdan keyin**: GTM cookie bannerida “Roziman” bosilgach yuklanadi; hodisalar `dataLayer` ga yoziladi.
- **Arizalar yo‘qolmaydi**: production’da birorta kanal sozlanmagan bo‘lsa API 503 qaytaradi va foydalanuvchiga telefon taklif qilinadi.
- **Shaxsiy ma’lumotlar O‘zbekistonda**: `LEADS_DIR` — mahalliy serverdagi arxiv; hosting UZ hududida bo‘lishi kerak.

## Bosqichlar
| Bosqich | Tarkib | Holat |
|---|---|---|
| 1 | Sayt xaritasi, wireframe, kalkulyator, ariza formasi, bosh sahifa, katalog, model sahifalari, lizing shartlari, aksiya, aloqa, maxfiylik, SEO asoslari, redirectlar | ✅ |
| 2 | Admin panel (Payload CMS, shu Next.js ilovasi ichida, PostgreSQL, 2FA): modellar, narxlar, stavkalar, aksiyalar, yangiliklar, vakansiyalar, hujjatlar. `settings.json`/`models.ts` → CMS kolleksiyalari | ⏳ |
| 3 | Ochiq ma’lumotlar (/aksiyadorlarga/): 16 bo‘lim, hujjatlar kutubxonasi (yil/tur filtri, qidiruv), arxivni ko‘chirish | ⏳ |
| 4 | Agro xizmatlar (4 ichki sahifa, eksport — RU/EN puxta), Kompaniya haqida (vaqt chizig‘i), Yangiliklar (NewsArticle), Vakansiyalar + rezyume formasi, aksiyalar arxivi | ⏳ |
| 5 | Real fotolar, OG rasmlar, Lighthouse ≥ 90 o‘lchovi, axe audit, eski URL’lar bilan to‘liq redirect jadvali, ishga tushirish | ⏳ |
