# 5. Ishga tushirishdan oldingi tekshiruv ro‘yxati

Belgilar: ✅ 1-bosqichda tekshirildi · ⬜ ishga tushirishdan oldin bajariladi

## Kontent
- ⬜ `npm run check -- --strict` xatosiz o‘tadi (hech qanday [TO‘LDIRING] qolmagan)
- ✅ 4 til tuzilmasi bir xil (skript tekshiradi)
- ✅ O‘zbek lotin: o‘/g‘ — U+2018, tutuq — U+2019, kirill aralashmasi yo‘q (skript tekshiradi)
- ⬜ Ona tilida so‘zlashuvchi muharrir 4 tilni o‘qib chiqdi (ayniqsa kirill va inglizcha)
- ✅ Lorem ipsum, “Powered by”, `href="#"` yo‘q (skript tekshiradi)
- ⬜ Barcha raqamlar kompaniya tomonidan tasdiqlangan (`*Confirmed: true`)

## Formalar va integratsiyalar
- ✅ Server validatsiyasi (zod), honeypot, rate-limit — `curl` bilan tekshirildi
- ✅ Ariza JSONL faylga yoziladi (`LEADS_DIR`)
- ⬜ Telegram botga test ariza keldi (ism, telefon, model, kalkulyator qiymatlari)
- ⬜ Emailga test ariza keldi; hujjat yuklash (PDF/JPG ≤ 10 MB) Telegram/emailga keldi
- ⬜ CRM da lead yaratildi
- ⬜ Turnstile kalitlari o‘rnatildi va ishlaydi
- ⬜ Production’da kanal sozlanmasa API 503 qaytaradi (ariza “jimgina” yo‘qolmaydi) — kod tayyor, sozlamani tekshiring

## Analitika
- ⬜ GTM-MKSWHB9 cookie roziligidan keyin yuklanadi (kod tayyor)
- ⬜ GTM ichida GA4 + Yandex Metrika teglari sozlangan
- ⬜ Hodisalar GA4 DebugView’da: `lead_submit`, `calc_used`, `phone_click`, `telegram_click`, `document_download`

## SEO
- ✅ Har sahifa/til uchun noyob title ≤ 60, description ≤ 155 (skript tekshiradi)
- ✅ Sahifada bitta H1
- ✅ hreflang (uz, uz-Cyrl, ru, en, x-default) + canonical
- ✅ sitemap.xml (hreflang bilan), robots.txt
- ✅ Schema.org: FinancialService, Product/Car, FAQPage (faqat tasdiqlangan javoblar), BreadcrumbList
- ⬜ NewsArticle — yangiliklar bo‘limi bilan (2-bosqich)
- ⬜ OG rasm (`/images/og-default.png`, 1200×630) brend dizaynida tayyorlandi
- ✅ 301 redirectlar ishlaydi; ⬜ eski saytning to‘liq URL ro‘yxati bilan to‘ldirildi
- ⬜ Google Search Console va Yandex Webmaster’ga sitemap yuborildi

## Tezlik va qulaylik
- ⬜ Lighthouse mobil ≥ 90 (4 ko‘rsatkich) — real fotolar qo‘shilgandan keyin qayta o‘lchash
- ✅ Shriftlar self-host (Manrope, kirill + kirill-ext), uchinchi tomon demo rasm/skript yo‘q
- ✅ “Kontentga o‘tish” havolasi har tilda; fokus holati ko‘rinadi; formalarda label va xato xabarlari
- ⬜ Kontrast va klaviatura navigatsiyasi axe/qo‘lda tekshirildi
- ✅ Mobil: gorizontal skroll yo‘q, pastki yopishqoq CTA panel

## Xavfsizlik va hosting
- ✅ CSP, HSTS, X-Content-Type-Options, Referrer-Policy, frame-ancestors
- ⬜ HTTPS sertifikati, HTTP→HTTPS
- ⬜ Server O‘zbekiston hududida; kunlik zaxira nusxa (bazasi + `LEADS_DIR`)
- ⬜ Admin panel 2FA bilan (2-bosqich)
- ⬜ `npm audit` ko‘rib chiqildi
