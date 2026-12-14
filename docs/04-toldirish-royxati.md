# 4. [TO‘LDIRING] — kompaniyadan kerakli ma’lumotlar ro‘yxati

Saytda har bir tasdiqlanmagan qiymat sariq **[TO‘LDIRING]** / **[TASDIQLANG]** belgisi bilan ko‘rinadi.
Joriy ro‘yxatni avtomatik olish: `npm run check`. Ishga tushirishdan oldin: `npm run check -- --strict` (belgi qolsa — xato).

Qayerga kiritiladi: **admin panel** (`/admin/`) — “Kompaniya”, “Lizing shartlari” global sozlamalari va “Modellar” bo‘limi. Raqam tasdiqlangach tegishli “tasdiqlangan” belgisini yoqing — saytdagi sariq belgi yo‘qoladi.

## A. Kompaniya rekvizitlari va aloqa
| # | Ma’lumot | Qayerda ko‘rinadi |
|---|---|---|
| 1 | ✅ To‘liq manzil (4 tilda) — Chilonzor t., 3-mavze, 3-Katta Chilonzor MFY, 74-uy | Footer, Aloqa, schema.org |
| 2 | ✅ Email — info@agrofinanslizing.uz | Footer, Aloqa, Maxfiylik siyosati |
| 3 | Ish vaqti (4 tilda) | Footer, Aloqa, schema.org |
| 4 | ✅ Telegram — @agrofinanslizing | Yuqori panel, suzuvchi tugma, Aloqa |
| 6 | ✅ STIR 206219586; ⬜ bank rekvizitlari, litsenziya | Footer, Kompaniya |
| 7 | Ijtimoiy tarmoqlar | Footer |
| 8 | openinfo.uz sahifasi URL | Aksiyadorlarga |
| 9 | Viloyat menejerlari ro‘yxati (viloyat, F.I.Sh., telefon) | Aloqa |
| 10 | ✅ Logotip (brendbuk asosida): header — to‘liq rangli, footer va OG rasm — oq; favicon, admin panel. ✅ Ranglar brend palitrasida (qizil #E70023, kulrang, qora); ✅ ALS Agrofont shrifti (repoda; yangilash — `npm run fonts`) | Header, footer, OG rasm |

## B. Lizing shartlari
| # | Ma’lumot |
|---|---|
| 12 | Boshlang‘ich to‘lov 10% dan — tasdiqlash (`downConfirmed`) |
| 13 | Muddat 12–60 oy (5 yilgacha) — tasdiqlash (`termConfirmed`) |
| 14 | ✅ Stavka saytda e’lon qilinmaydi — kalkulyator olib tashlandi (mijoz qarori) |
| 15 | Valyuta — so‘m, tasdiqlash |
| 16 | Sug‘urta / KASKO talabi |
| 17 | Muddatidan oldin to‘lash shartlari |
| 18 | Ariza ko‘rib chiqish muddati (kun) |
| 19 | Jismoniy shaxslar uchun daromad ma’lumotnomasi talabini tasdiqlash |
| 20 | Namunaviy lizing shartnomasi (PDF) |

## C. Aksiya (davlat xizmatchilari)
| # | Ma’lumot |
|---|---|
| 21 | ✅ Sanalar yo‘q — aksiya muddatsiz ko‘rsatiladi. Keyinchalik sana kiritilsa, tugagach sayt avtomatik “Aksiya yakunlandi” ko‘rsatadi |
| 22 | Tasdiqlovchi hujjat (xizmat guvohnomasi, ma’lumotnoma va h.k.) |
| 23 | Aksiya muddati 5 yilgacha — tasdiqlash |
| 24 | Changan Benben E-Star, KAIYI X3 Pro, Chery Arrizo E — xususiyatlar, narx, foto |

## D. Elektromobillar
| # | Ma’lumot |
|---|---|
| 25 | Barcha modellar narxi (“…dan”) va mavjudligi (sotuvda / buyurtma asosida) |
| 26 | Har bir model uchun 5+ real foto (WebP, nomi: `{slug}-1.webp` …) |
| 27 | Oddiy zaryadlash vaqti (soat) va tezkor zaryad oralig‘i (%dan %gacha) — barcha modellar |
| 28 | Honda e:NS1 batareya sig‘imi 84,8 kVt·soat — **TEKSHIRING** (ochiq manbalarda 68,8 kVt·soat ko‘rsatiladi) |
| 29 | VW ID.4 Crozz Pure+, ID.4 Crozz Pure, ID.3 Pure — xususiyatlar (hozir katalogda yashirin) yoki olib tashlash |
| 30 | ✅ Yoqilg‘i taqqoslash bloki olib tashlandi (mijoz qarori) |
| 31 | Hero uchun real avtomobil fotosi |

## E. Kompaniya, agro, aksiyadorlar (2–3-bosqich uchun)
| # | Ma’lumot |
|---|---|
| 32 | Raqamlar: topshirilgan avtomobillar, mijozlar soni, bog‘lar maydoni (ga) |
| 33 | Missiya va qadriyatlar; rahbariyat (foto, F.I.Sh., lavozim) |
| 34 | Hamkorlar logotiplari (ruxsat bilan) |
| 35 | Agro: bog‘lar maydoni, eksport hajmi, sertifikatlar, fotolar |
| 36 | Aksiyadorlar: 2016–2023 arxiv fayllari, 2023–2025 hisobotlar [YUKLANG] |
| 37 | Vakansiyalar ro‘yxati |
| 38 | Maxfiylik siyosati: tahrir sanasi, ma’lumot saqlash muddati (yurist tasdiqlashi) |

## F. Texnik
| # | Ma’lumot |
|---|---|
| 43 | ✅ Hosting O‘zbekistonda — Ahost (TAS-IX), 14.12.2026 dan ishlamoqda |
| 44 | Yandex Metrika hisoblagich ID si (GTM orqali ulanadi) |

## Aksiyadorlar bo‘limi (/aksiyadorlarga/)
| # | Ma’lumot | Qayerga kiritiladi |
|---|---|---|
| 1 | openinfo.uz’dagi sahifa URL | Admin → Kompaniya → openinfo.uz |
| 2 | Korporativ maslahatchi: F.I.Sh., telefon, email | `dictionaries/*.ts` → `sh.contactText` |
| 3 | ✅ Eski saytdan ko‘chirildi: Jamiyat boshqaruvi, Aksiyalar bilan ishlash, Umumiy yig‘ilish e’lonlari (2021–2026), Tanlovlar (2025 audit tanlovi). ⬜ Qolgan 12 bo‘lim matni (kuzatuv kengashi va taftish komissiyasi tarkibi, ustav kapitali, dividendlar va h.k.) — eski saytda ham matn yo‘q edi | Admin → Aksiyadorlar bo‘limlari |
| 4 | ✅ Hostingga ko‘chirildi (14.12.2026): 145 fayl, 150 yozuv; Dividends.xls PDF’ga o‘girilib qo‘lda qo‘shildi. ⬜ `060721.pdf`, `bildirishnoma26102022.pdf` eski serverda ham yo‘q edi | `LEGACY_DOCS_DIR` + `/api/legacy-import/` yoki `npm run import-legacy` |
| 5 | [TASDIQLANG] Eski saytdagi rahbariyat ma’lumotlari dolzarbmi (Obloqulov A.B. — “2026-yil dekabrdan”), Dividendlar sahifasidagi eski manzil (20A-mavze) ko‘chirilmadi | Admin → Aksiyadorlar bo‘limlari |

## Agro, Kompaniya, Vakansiyalar (4-bosqich)
| # | Ma’lumot | Qayerga kiritiladi |
|---|---|---|
| 1 | Agro raqamlari: bog‘lar va sug‘orish maydoni (ga), eksport hajmi (t), sertifikatlar, Incoterms, qadoqlash, minimal partiya, texnika turlari/brendlari, lizing shartlari | `dictionaries/*.ts` → `agroPages.pages.*.facts` |
| 2 | “Tayyor bog‘ni lizingga olish” va “sug‘orish loyihalash” xizmatlari bormi | `agroPages` → [TASDIQLANG] belgilari |
| 3 | Hero, kompaniya va 4 agro sahifasi uchun real fotolar (≥ 1600 px kenglik) | Admin → “Saytdagi fotolar” (alt matni 4 tilda) |
| 4 | Missiya va qadriyatlar, rahbariyat (foto, F.I.Sh., lavozim), hamkorlar logotiplari (ruxsat bilan) | `dictionaries/*.ts` → `about` |
| 5 | ✅ Rezyume va eksport so‘rovlari uchun email (umumiy email ishlatiladi) | Admin → Kompaniya → Email |
| 6 | Yangiliklar (eski test postlar ko‘chirilmaydi) va vakansiyalar | Admin → Yangiliklar / Vakansiyalar |

