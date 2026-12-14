# 5. Ishga tushirishdan oldingi tekshiruv ro‘yxati

Belgilar: ✅ tekshirildi (1–5-bosqichlar) · ⬜ ishga tushirishdan oldin bajariladi

## Kontent
- ⬜ `npm run check -- --strict` xatosiz o‘tadi (hech qanday [TO‘LDIRING] qolmagan)
- ✅ 4 til tuzilmasi bir xil (skript tekshiradi)
- ✅ O‘zbek lotin: o‘/g‘ — U+2018, tutuq — U+2019, kirill aralashmasi yo‘q (skript tekshiradi)
- ⬜ Ona tilida so‘zlashuvchi muharrir 4 tilni o‘qib chiqdi (ayniqsa kirill va inglizcha)
- ✅ Lorem ipsum, “Powered by”, `href="#"` yo‘q (skript tekshiradi)
- ⬜ Barcha raqamlar kompaniya tomonidan tasdiqlangan (`*Confirmed: true`)

## Aloqa
- ✅ Saytda ro‘yxatdan o‘tish va ariza formalari yo‘q; barcha CTA — telefon va Telegram
- ⬜ Telefon va Telegram havolalari mobil qurilmada tekshirildi

## Analitika
- ⬜ GTM-MKSWHB9 cookie roziligidan keyin yuklanadi (kod tayyor)
- ⬜ GTM ichida GA4 + Yandex Metrika teglari sozlangan
- ⬜ Hodisalar GA4 DebugView’da: `phone_click`, `telegram_click`, `email_click`, `document_download`

## SEO
- ✅ Har sahifa/til uchun noyob title ≤ 60, description ≤ 155 (skript tekshiradi)
- ✅ Sahifada bitta H1
- ✅ hreflang (uz, uz-Cyrl, ru, en, x-default) + canonical
- ✅ sitemap.xml (hreflang bilan), robots.txt
- ✅ Schema.org: FinancialService, Product/Car, FAQPage (faqat tasdiqlangan javoblar), BreadcrumbList
- ✅ NewsArticle (yangilik sahifasi), Organization (Kompaniya), Service (agro sahifalar)
- ⬜ Kamida 3 ta haqiqiy yangilik joylandi (bosh sahifadagi “So‘nggi yangiliklar” bloki yangilik bo‘lgandagina chiqadi)
- ✅ OG rasm: har sahifa/til uchun avtomatik (`/api/og/`, 1200×630, kirill to‘liq); ⬜ ixtiyoriy — o‘z OG rasmingizni admin → “Saytdagi fotolar” → `og` ga yuklang
- ✅ 301 redirectlar ishlaydi; ⬜ eski saytning to‘liq URL ro‘yxati bilan to‘ldirildi
- ⬜ Google Search Console va Yandex Webmaster’ga sitemap yuborildi

## Tezlik va qulaylik
- ✅ Lighthouse mobil: Performance 94–98, Accessibility/Best Practices/SEO 100; ⬜ real fotolar yuklangach qayta o‘lchash
- ⬜ Real fotolar admin → “Saytdagi fotolar” (hero, kompaniya, 4 agro) va modellar galereyasiga yuklandi
- ✅ Shriftlar self-host (ALS Agrofont — repoda; yangilash — `npm run fonts`; zaxira Manrope, kirill + kirill-ext), uchinchi tomon demo rasm/skript yo‘q
- ✅ “Kontentga o‘tish” havolasi har tilda; fokus holati ko‘rinadi; formalarda label va xato xabarlari
- ✅ axe-core (WCAG 2.1 AA): 312 sahifa ko‘rinishi (desktop + mobil) — buzilish yo‘q (`npm run a11y`)
- ⬜ Klaviatura navigatsiyasi qo‘lda tekshirildi (ekran o‘quvchi bilan)
- ✅ Mobil: gorizontal skroll yo‘q, pastki yopishqoq CTA panel

## Xavfsizlik va hosting
- ✅ CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors
- ⬜ HTTPS sertifikati, HTTP→HTTPS
- ⬜ Server O‘zbekiston hududida (qo‘llanma: `docs/07-serverga-ornatish.md`)
- ✅ Sog‘liq tekshiruvi `/api/health/` (monitoring uchun); 404 va 500 sahifalari 4 tilda
- ✅ Admin panel 2FA (TOTP) majburiy, ochiq ro‘yxatdan o‘tish yo‘q, 5 urinishdan keyin blok
- ⬜ Production’da kuchli `PAYLOAD_SECRET`, sinov hisoblari o‘chirildi
- ✅ Zaxira skripti `scripts/backup.sh` (baza + media + .env, 30 kun); ⬜ serverda cron’ga qo‘yildi va tiklash sinab ko‘rildi
- ✅ `npm audit`: Next.js 16.5.1 ga yangilandi (kritik RCE va kesh zaifliklari yopildi), happy-dom/dompurify `overrides` bilan yamalgan; qolgani 5 ta o‘rtacha — faqat migratsiya vositasi (drizzle-kit/esbuild), ommaviy saytga ta’sir qilmaydi

## Aksiyadorlar bo‘limi
- ✅ 16 bo‘lim + hujjatlar kutubxonasi 4 tilda, sitemap’da
- ⬜ Eski saytdagi barcha PDF hujjatlar admin panelga yuklandi (nomlash: `YYYY-turi-davr.pdf`)
- ⬜ Har bir bo‘lim matni to‘ldirildi (kamida uz va ru), korporativ maslahatchi kontakti, openinfo.uz havolasi
- ⬜ Qonunchilikda talab qilinadigan oshkor etish ro‘yxati yurist bilan solishtirildi
