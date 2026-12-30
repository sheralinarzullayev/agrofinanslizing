# Agro Finans Lizing — korporativ sayt

Elektromobil lizingi va aksiyadorlar uchun ochiq ma’lumotlar sayti. 4 til: o‘zbek (lotin, asosiy), o‘zbek (kirill), rus, ingliz.

## Ishga tushirish
```bash
npm install
cp .env.example .env         # SITE_URL, PAYLOAD_SECRET (uzun tasodifiy satr), DATABASE_URI
npm run migrate              # bazani yaratadi (data/cms.db)
npm run seed                 # boshlang‘ich modellar va sozlamalar (faqat baza bo‘sh bo‘lsa)
ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin   # birinchi administrator (parol ≥ 12 belgi)
npm run dev                  # http://localhost:3000 → /uz/, admin: /admin/
```
**Brend shrifti**: ALS Agrofont (Art. Lebedev Studio; kompaniya litsenziyasi repoda saqlashga ruxsat beradi). Sayt uchun `public/fonts/als/*.woff2`, OG rasmlar uchun `fonts/als/*.ttf`. Yangi TTF versiyasi kelsa: `npm run fonts -- <ttf papka>`. Fayllar topilmasa sayt Manrope zaxira shrifti bilan ishlaydi.
Ranglar — brendbuk palitrasi: `app/globals.css` → `@theme`.

Production: `npm run build && npm start` (Node.js 20+). `build` avval migratsiyalarni qo‘llaydi.

**Zaxira nusxa**: `scripts/backup.sh` — baza, `media/` va `.env` (har kuni cron orqali). Serverga o‘rnatish, yangilash va tiklash: `docs/07-serverga-ornatish.md`.

## Tekshiruvlar
```bash
npm run typecheck
npm run check            # imlo, SEO uzunliklari, tillar sinxronligi, [TO‘LDIRING] hisoboti
npm run check -- --strict  # ishga tushirishdan oldin: belgi qolsa xato
BASE=http://localhost:3000 npm run a11y   # axe-core WCAG 2.1 AA, sitemap’dagi barcha sahifalar (desktop + mobil)
```

## Hujjatlar
- `docs/01-sayt-xaritasi.md` — sayt xaritasi
- `docs/02-wireframe-bosh-sahifa.md` — bosh sahifa wireframe’i (desktop + mobil)
- `docs/03-redirect-jadvali.md` — 301 redirectlar
- `docs/04-toldirish-royxati.md` — kompaniyadan kerakli ma’lumotlar
- `docs/05-ishga-tushirish-checklist.md` — ishga tushirish ro‘yxati
- `docs/06-arxitektura-va-reja.md` — arxitektura va keyingi bosqichlar
- `docs/07-serverga-ornatish.md` — serverga o‘rnatish (systemd, nginx), zaxira, monitoring
- `docs/08-cpanel-hosting.md` — cPanel hosting (Ahost, “Setup Node.js App”): tayyor paket `bash scripts/build-cpanel.sh`

## Admin panel (`/admin/`)
- Payload CMS, ma’lumotlar SQLite bazasida. Interfeys tili — rus/ingliz, maydon nomlari o‘zbekcha, kontent 4 tilda.
- **4 til bitta joyda**: har bir matn maydonida UZ, ЎЗ, RU, EN yonma-yon turadi — til almashtirgich yo‘q. ЎЗ (kirill) UZ dan avtomatik o‘giriladi (bo‘sh bo‘lsa yoki UZ o‘zgarib ЎЗ o‘zgarmagan bo‘lsa); ЎЗ ni qo‘lda tahrirlash saqlanadi. Bo‘sh RU/EN — saytda UZ matni. Kod: `cms/tr.ts` (`tr()` maydoni, `latinToCyrillic`, `autoOz*` hooklar).
- **Ochiq ro‘yxatdan o‘tish yo‘q**: xodim hisobini faqat administrator yaratadi. Rollar: `admin` (hammasi), `editor` (kontent).
- **2FA majburiy**: birinchi kirishda Google Authenticator / Microsoft Authenticator’da QR kod skanerlanadi.
- 5 ta noto‘g‘ri urinishdan keyin hisob vaqtincha bloklanadi.
- Tahrirlanadi: modellar (narx, xususiyat, fotogalereya, ko‘rinish), aksiyalar (sanalar, modellar), lizing shartlari (tasdiq belgilari, sug‘urta, muddatidan oldin to‘lash), kompaniya rekvizitlari va aloqa, yangiliklar, vakansiyalar, hujjatlar (PDF), aksiyadorlar bo‘limlari, saytdagi fotolar (hero, kompaniya, OG).
- Saqlangandan keyin sayt avtomatik yangilanadi (keshi tozalanadi).
- **openinfo.uz’dan avtomatik**: choraklik/yillik hisobotlar (PDF) va muhim faktlar server ishga tushgandan 1 daqiqa o‘tib va har 6 soatda olinadi (`cms/openinfo.ts`; qo‘lda: `npm run openinfo-sync`; o‘chirish: `OPENINFO_SYNC=off`). Faktlar — 4 tilda nomi va openinfo.uz’dagi rasmiy sahifaga havola; hisobotlar — “Hujjat fayllari”ga saqlanadi. Eski qo‘lda yuklangan hisobot/faktlar yashirilgan (“Saytda ko‘rsatilmasin”), o‘chirilmagan.
- **Qidiruv**: header’dagi lupa → `/{til}/qidiruv/?q=…` — sahifalar, elektromobillar, yangiliklar va aksiyadorlar hujjatlari bo‘yicha (`lib/search.ts`).
- **Model videosi**: admin → Elektromobillar → “Video (YouTube havolasi)”; sahifada muqova, bosilganda youtube-nocookie pleyeri (`components/YouTube.tsx`).
- **Asosiy ko‘rsatkichlar**: aksiyadorlar sahifasida aktivlar, xususiy kapital, sof foyda grafiklari va dividendlar jadvali — openinfo.uz yillik hisobotlaridan, sinxronlash bilan har 6 soatda yangilanadi (`data/openinfo-indicators.json`, `lib/indicators.ts`).
- **Bayram banneri**: admin → Bezaklar → “Bayram banneri” (avtomatik sanaga qarab yoki qo‘lda: Navro‘z, Mustaqillik kuni, Yangi yil, Ramazon va Qurbon hayiti — hayit sanalari har yili admin panelda kiritiladi).
- **Zaxira nusxa (kunlik)**: baza va sayt matnlari har kuni `data/backups/` ga (cms-SANA.db, site-texts-SANA.json), oxirgi 14 kun saqlanadi (`cms/backup.ts`). Internetdan ochilmaydi — cPanel File Manager orqali yuklab olinadi. `BACKUP=off` — o‘chirish. Rasm/PDF (media/) nusxaga kirmaydi.
- **Sayt holati**: admin → Sozlamalar → “Sayt holati” — saytdagi barcha [TO‘LDIRING]/[TASDIQLANG]/[FOTO YUKLANG] belgilari ro‘yxati, har biri qayerda tuzatilishi bilan (`cms/todo-scan.ts`); zaxira nusxalar ro‘yxati va “Hozir nusxa olish” tugmasi.
- **Viloyat menejerlari**: admin → Kontent → “Viloyat menejerlari” → Aloqa sahifasida O‘zbekiston xaritasi (14 hudud; chegaralar Natural Earth, public domain — `lib/uz-regions.ts`). Ro‘yxat bo‘sh bo‘lsa — [TO‘LDIRING] eslatmasi.
- **Galereya**: model rasmlari bosilganda to‘liq ekranli ko‘rgich (strelkalar, klaviatura, telefonda surish, Esc).
- **Lizing atamalari lug‘ati**: `/{til}/lugat/` (futerda havola), matnlar — admin → Sayt matnlari → “Matnlar: shartlar, aloqa, lug‘at” → “Lug‘at” (atama qo‘shish/o‘chirish mumkin). DefinedTermSet JSON-LD, qidiruvga kiritilgan.
- **Chop etish / PDF**: model sahifasidagi tugma — faqat rasm, xususiyatlar, aloqa va sahifaga QR-kod (`@media print`, app/globals.css).
- **PWA**: telefon ekraniga o‘rnatish (`/manifest.webmanifest?lang=..`), internet yo‘q bo‘lsa — `/offline.html` (service worker `public/sw.js`; sahifalar keshlanmaydi, /admin va /api ga aralashmaydi).
- **O‘zgarishlar jurnali**: admin → Tizim → “O‘zgarishlar jurnali” — kim, qachon, nimani o‘zgartirgani (avval → keyin) va tizimga kirishlar (`cms/audit.ts`). Faqat administratorlar ko‘radi, o‘zgartirib/o‘chirib bo‘lmaydi, 1 yil saqlanadi.
- **Dividendlar tarixi**: Aksiyadorlarga → Dividendlar sahifasida grafik va jadval (1 oddiy aksiyaga, openinfo.uz yillik hisobotlaridan, `components/sh/Indicators.tsx`).
- **Tashkiliy tuzilma**: admin → Kontent → “Tashkiliy tuzilma” (3 darajagacha) → Aksiyadorlarga → Tashkiliy tuzilma sahifasida interaktiv sxema (`components/sh/OrgChart.tsx`). Bo‘sh bo‘lsa — ko‘rsatilmaydi.
- **Jonli elektromobil**: bosh sahifa yuqori blokida SVG/CSS animatsiya (`components/HeroDrive.tsx`, chizilgan oq krossover); o‘z rasmingiz — Saytdagi fotolar → “yo‘lda yuradigan kichik elektromobil” (foni shaffof); Sahifa bloklari → “heroDrive”.
- **Kechasi faralar**: qorong‘i rejimda bosh sahifadagi avtomobillar faralari yonadi (`.car-beam`, `.hero-beam`); Sahifa bloklari → “heroLights”.
- **O‘qish chizig‘i**: yangilik sahifasi tepasida (`components/ReadProgress.tsx`); Sahifa bloklari → “readProgress”.
- **Quyosh bo‘yicha qorong‘i rejim**: ofis koordinatalari bo‘yicha quyosh chiqishi/botishi hisoblanadi (`lib/sun.ts`); Bezaklar → “Quyosh botganda…”. Foydalanuvchi tanlovi ustun.
- **Kartochkalarda 3D egilish**: `components/CardTilt.tsx` + `.tilt`; Sahifa bloklari → “cardTilt”.
- **Fasl manzarasi**: jonli elektromobil yo‘lida qish/bahor/yoz/kuz (`HeroDrive.tsx`, Toshkent oyi bo‘yicha; sinov uchun `HERO_SEASON=spring|summer|autumn|winter`); Sahifa bloklari → “heroSeason”.
- **Sanab chiqadigan raqamlar**: `components/CountUp.tsx`; bozordagi yillar har yili o‘zi yangilanadi (`yearsSince`, Sayt matnlari → numbers.years, rus/ingliz shakllari “|” bilan).
- **Logotip syurprizi**: logotip 3 s ichida 5 marta bosilsa — “Bip-bip!” (`components/LogoEgg.tsx`).
- **Boshlang‘ich to‘lov foizi va muddat**: Sozlamalar → Lizing shartlari → “Boshlang‘ich to‘lov, % dan”, “Muddat: eng kami / eng ko‘pi, oy”; tegishli matnlardagi sonlar shu qiymatlarga almashtiriladi, yillar = eng ko‘p oy / 12 (`applySiteVars`, `data/site-vars.json`).
- **Telefon va email matnlarda**: Kompaniya va aloqa → telefon (ko‘rinishi) va email; matnlardagi “+998 78 113 43 49” va “email: [TO‘LDIRING]” avtomatik almashtiriladi; xato sahifasi telefonni sahifa havolasidan oladi.
- **Yillik ZIP arxiv**: `/{til}/aksiyadorlarga/hujjatlar/` pastida — har yil uchun bitta ZIP (`/{til}/aksiyadorlarga/hujjatlar/arxiv/2024.zip`): PDF fayllar bo‘lim papkalarida + barcha hujjatlar ro‘yxati (HTML, openinfo.uz havolalari bilan). `lib/zip.ts`, `lib/sh-archive.ts`.
- **PDF ichidan qidirish**: hujjatlar kutubxonasidagi qidiruv nomdan tashqari PDF matnidan ham qidiradi (3+ belgi), topilgan parcha ajratib ko‘rsatiladi. Matn indeksi `data/doc-text.json` (`cms/doc-text-index.ts`, `unpdf`): ishga tushganda, fayl yuklanganda avtomatik. Skanerlangan (rasm) PDF’lar faqat nomi bo‘yicha topiladi. Yo‘l: `/{til}/aksiyadorlarga/hujjatlar/qidiruv.json?q=`.
- **Choraklik ko‘rsatkichlar**: aksiyadorlar sahifasida oxirgi 8 chorak (aktivlar, tushum, sof foyda) va o‘tgan yilning shu davriga nisbatan ▲▼ o‘zgarish. openinfo.uz choraklik hisobotlaridan (`data/openinfo-quarters.json`, `lib/quarters.ts`). Admin → Bloklar → aksiyadorlar → “Choraklik ko‘rsatkichlar jadvali”.
- **Nima yangi + RSS**: oxirgi 30 kunda e’lon qilingan hujjatlarda “Yangi” belgisi, aksiyadorlar sahifasida “Nima yangi” ro‘yxati; RSS: `/{til}/aksiyadorlarga/rss.xml`.
- **Ish vaqtidan tashqari eslatma**: ofis yopiq paytda saytdagi ofis telefoni bosilsa — “Hozir ofis yopiq”, qachon ochilishi va “Telegram’da yozish” tugmasi. Ish jadvali kiritilgan bo‘lsa ishlaydi; Admin → Kompaniya → “Ish vaqtidan tashqari eslatma” bilan o‘chiriladi.
- **Kirishlar jurnali**: Admin → Tizim → “Kirishlar jurnali” — har bir kirish va muvaffaqiyatsiz urinish (email, IP, qurilma). 5 marta ketma-ket xato parol → hisob 15 daqiqaga bloklanadi. 180 kun saqlanadi (`cms/login-log.ts`).
- **Rasmlar tekshiruvi**: 2560 px dan katta rasm yuklashda avtomatik kichraytiriladi; rasm sahifasida va Sozlamalar → Sayt holati → “Rasmlar tekshiruvi”da past sifat (<800 px), tavsifsiz yoki og‘ir (>1 MB) rasmlar ro‘yxati (`cms/media-check.ts`).
- **Yil yakunlari**: `/{til}/yil-yakunlari/` (o‘tgan yillar — `/yil-yakunlari/2025/`): hujjatlar, muhim faktlar, hisobotlar, yangiliklar, aksiyalar soni, aktivlar/sof foyda/dividend va oylar bo‘yicha faollik — sayt va openinfo ma’lumotlaridan avtomatik, animatsiya bilan. Footer’da havola.
- **Bilasizmi?**: bosh sahifada har kuni elektromobillar haqida bitta fakt (Toshkent sanasi bo‘yicha almashadi), «Yana bir fakt» tugmasi bilan. Faktlar — Admin → Sayt matnlari → «Matnlar: bosh sahifa va modellar» → «Bosh sahifa: Bilasizmi?»; blokni Admin → Sahifa bloklari’da o‘chirish mumkin.
- **Ofisga qanday kelish**: Aloqa sahifasida metro, mo‘ljal, mashina qo‘yish joyi va kirish fotosi (Admin → Kompaniya → «Ofisga qanday kelish»; bo‘sh qatorlar chiqmaydi), «Yandex Go’da taksi chaqirish» va «Yo‘lni ko‘rsatish» tugmalari xaritadagi nuqtadan.
- **Til taklifi**: brauzeri ruscha/inglizcha mehmonga bir marta «Сайт есть на русском» yozuvi (cookie tanlovidan keyin). Tanlov eslab qolinadi.
- **Ko‘rsatkichlar CSV**: `/{til}/aksiyadorlarga/jadval/yillik.csv` va `choraklik.csv` — Excel uchun (UTF-8, O‘Z/ЎЗ/РУ — «;» va o‘nlik vergul), qiymatlar ming so‘mda.
- **Ma’lumotlar holati**: aksiyadorlar sahifalari pastida openinfo.uz bilan oxirgi muvaffaqiyatli solishtirish sanasi (`data/openinfo-sync.json`).
- **Yubiley**: har 5 yilda (20, 25…) logotip yonida «20 yil» nishoni; tashkil topgan kuni tabrik qatori va konfetti. Admin → Kompaniya → «Yubiley».
- **Audit xulosalari openinfo.uz’dan**: sinxronlash «Auditorlik xulosasi» PDF’larini oladi (yili PDF matnidan yoki e’lon yilidan), bir xil yil takrorlanmaydi; qo‘lda yuklangan eski audit fayllari yashiriladi (o‘chirilmaydi).
- **Ustav openinfo.uz’dan**: «Nizom» bo‘limidagi barcha ustav tahrirlari Nizomlar bo‘limiga qo‘shiladi; qo‘lda yuklangan eski ustav fayllari yashiriladi, ichki nizomlar (Kuzatuv kengashi va h.k.) qoladi.
- **Telefonga o‘rnatish (PWA)**: footer’da «Ilovani o‘rnatish» (Android — brauzer oynasi, iPhone — yo‘riqnoma); ilova belgisidagi tezkor menyu (Elektromobillar, Aksiyadorlarga, Aloqa); internet yo‘q paytda oxirgi 25 ta ko‘rilgan sahifa, bosh va aloqa sahifasi «saqlangan nusxa» yozuvi bilan ochiladi.
- **Ommaviy yuklash**: Aksiyadorlar hujjatlari ro‘yxati tepasida «Ommaviy yuklash» — bir nechta PDF tashlanadi, bo‘lim/tur/yil/davr/nom fayl nomi va PDF matnidan taxmin qilinadi (`lib/doc-guess.ts`), jadvalda tuzatib saqlanadi.
- **Imlo**: admin’da saqlashda O‘Z matndagi o' g' ` → o‘ g‘ ’, so‘z ichida aralashgan lotin/kirill harflar to‘g‘rilanadi (`cms/spell.ts`); havola va email’larga tegilmaydi.
- **Rejalashtirilgan yangilik**: «Saytga chiqish vaqti» — nashr qilingan yangilik o‘sha paytgacha ro‘yxat, sahifa, sitemap va qidiruvda ko‘rinmaydi.
- **Xavfsizlik xabarlari**: CSP buzilishlari `/api/csp-report/` ga keladi → Sayt holati → «Xavfsizlik xabarlari (CSP)»; `/.well-known/security.txt`.
- **Email himoyasi**: sahifa HTML’ida email ochiq yozilmaydi (`components/MailLink.tsx`), brauzerda ochiladi; JSON-LD’dan olib tashlangan.
- **Admin panel o‘zbekcha**: Payload interfeysi to‘liq o‘zbek (lotin) tilida (`cms/i18n/uz.ts`); bosh panelda salomlashish, tez amallar, sayt holati (yangiliklar, aksiyalar, openinfo sinxroni, zaxira) va “qaysi joy qayerda” yo‘riqnomasi (`cms/components/AdminWelcome.tsx`); brend ranglari va bo‘lim ikonkalari — `app/(payload)/custom.css`.
- **Saytda “Tahrirlash” paneli**: admin’ga kirgan xodim saytni ko‘rganda pastda panel — shu sahifa admin’da qayerda tahrirlanishi (`components/EditBar.tsx`, `cms/edit-links.ts`, `/api/edit-links/`). Mehmonlarda so‘rov ham yuborilmaydi: faqat admin panel yozgan `afl-admin` belgisi bo‘lsa tekshiriladi.
- **“Nima yangi” oynasi**: yangilanishdan keyin admin’ga birinchi kirishda (`cms/whats-new.ts` — har ZIP oldidan tepaga yangi yozuv qo‘shing), keyin ham Bosh panel → “Nima yangi?”.
- **openinfo.uz bilan solishtirish**: admin → Ochiq ma’lumotlar → Aksiyadorlar hujjatlari (ro‘yxat tepasida) → “Tekshirish”: openinfo.uz’da bor/saytda yo‘q, yashirilgan, openinfo.uz’da topilmagan, qo‘lda yuklanganlardan takror bo‘lishi mumkinlari; “Hozir sinxronlash” tugmasi. `compareOpeninfo` (cms/openinfo.ts), `/api/openinfo/compare`, `/api/openinfo/sync`.
- **Sahifalar orasida silliq o‘tish**: React `ViewTransition` — model kartochkasidagi rasm model sahifasiga “uchib” o‘tadi.
- **Bloklarning ohista paydo bo‘lishi**: CSS scroll-driven animation (`globals.css`, `afl-reveal`).
- **Navro‘z / Mustaqillik bezagi**: gul barglari va bayroq ranglaridagi konfetti (`components/Snow.tsx`, `kind`); Bezaklar → “Bayram bezagi”.
- **404 o‘yini**: `components/EvRunner.tsx` (original o‘yin, eng yaxshi natija — localStorage).
- **Qoralamani ko‘rish**: yangilik → “Qoralamani saqlash” → “Ko‘rish” (`app/api/preview/route.ts`, Next.js draftMode; faqat kirgan xodim).
- **Saytni tekshirish**: Sozlamalar → Sayt holati → tezlik, SEO, maxsus imkoniyatlar, buzilgan havolalar, og‘ir rasmlar (`cms/site-audit.ts`).
- Animatsiyalar “harakatni kamaytirish” va maxsus imkoniyatlar panelidagi “harakatsiz” rejimda o‘chadi.
- **Maxsus imkoniyatlar**: yuqori qatordagi belgi — matn o‘lchami, yuqori kontrast, havolalar tagiga chizish, animatsiyani to‘xtatish (`components/A11yPanel.tsx`).
- **Hozir ochiq / yopiq**: admin → Kompaniya va aloqa → “Ish jadvali”; Aloqa sahifasida belgi, futerda jadval, JSON-LD’da openingHours.
- **Kontakt QR-kodi**: Aloqa sahifasida vCard QR-kodi va `/kontakt.vcf`.
- **Sahifa bloklari**: admin → Kontent → “Sahifa bloklari”: bosh sahifa, lizing shartlari, aksiyalar, kompaniya, aloqa, elektromobil va yangilik sahifalaridagi bloklarni ko‘rsatish/yashirish (har sahifa alohida tab; `cms/globals/HomeBlocks.ts`). Sarlavhalar va asosiy ro‘yxatlar har doim ko‘rinadi.
- **Bezaklar**: admin → Kontent → “Bezaklar”: sahifalar orasida o‘tishda yuqoridagi yuklanish chizig‘i (`components/TopProgress.tsx`, standart yoqilgan) va qor — yoqish/o‘chirish, miqdori (kam/o‘rtacha/ko‘p) va ixtiyoriy avtomatik o‘chish sanasi (`components/Snow.tsx`, canvas; “harakatni kamaytirish” sozlamasida va yashirin tabda chizilmaydi).
- **Yangi alifbo (O‘Z)**: admin → Sozlamalar → “Yangi alifbo”: yoqilganda (ixtiyoriy sanadan boshlab, masalan 22.04.2027) O‘Z versiyadagi barcha matnlar chiqarishda yangi lotin alifbosiga o‘giriladi — o‘→ö, g‘→ğ, sh→ş, ch→ç (`lib/abc.ts`; sozlama `data/alphabet.json`ga ham yoziladi — `lib/alphabet.ts`). Admin’da va kodda matnlar eski alifboda qoladi; brendlar, havolalar, email va URL’lar o‘zgarmaydi.
- `content/settings.json` va `content/models.ts` — faqat boshlang‘ich (seed) ma’lumot; ishga tushgandan keyin hammasi admin paneldan.
- Interfeys matnlari: `dictionaries/{uz,oz,ru,en}.ts`

- **Umumiy yig‘ilish e’lonlari (PDF)**: openinfo e’lonlari (an_type `meetings`) uchun `https://openinfo.uz/ru/announce/to_pdf/{id}/` yuklab olinib faylga biriktiriladi (`attachMeetingPdfs` — `cms/openinfo.ts`); yig‘ilish sanasi `meeting_date` yoki e’lon matnidan (`meetingDate`). Yuklab bo‘lmasa — openinfo sahifasiga havola qoladi, keyingi sinxronlashda qayta uriniladi.