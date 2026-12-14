# 2. Bosh sahifa wireframe’i

> **O‘zgarish (mijoz qarori):** lizing kalkulyatori, stavka va PDF to‘lov jadvali olib tashlandi. Hero’dagi asosiy tugma — “Modellarni ko‘rish”, model kartochkasida faqat “Batafsil”. Quyidagi sxemadagi 3-blok (kalkulyator) endi yo‘q.

Grid: desktop 12 ustun, maks. kenglik 1200 px, chekka 24 px · mobil 4 ustun, chekka 16 px.
Mobil birinchi: har bir blok mobilda bir ustunga tushadi, CTA’lar pastki yopishqoq panelda.

## Desktop (≥ 1024 px)

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ ☎ +998 78 113 43 49   ✈ Telegram          Aksiyadorlarga   UZ | ЎЗ | RU | EN │  ← ingichka panel (#0E1B2B)
├───────────────────────────────────────────────────────────────────────────────┤
│ [LOGO] Agro Finans Lizing   Elektromobillar  Lizing shartlari  Aksiyalar      │
│                             Agro xizmatlar  Kompaniya ▾        [☎ Qo‘ng‘iroq]  │  ← sticky header
├───────────────────────────────────────────────────────────────────────────────┤
│ 1 HERO                                                                        │
│  H1: Elektromobil — lizingga,             ┌─────────────────────────────────┐ │
│      5 yilgacha muddatga                  │   [ real avtomobil fotosi WebP ] │ │
│  Taklif: boshlang‘ich to‘lov 10% dan…     │                                 │ │
│  [Oylik to‘lovni hisoblash] [☎ Qo‘ng‘iroq]└─────────────────────────────────┘ │
├───────────────────────────────────────────────────────────────────────────────┤
│ 2 AFZALLIKLAR  ┌──────────┐┌──────────┐┌──────────┐┌──────────┐               │
│                │ 10% dan  ││ 60 oygacha││ Rasmiylash││ Viloyat- │               │
│                │boshl. t. ││ muddat    ││ tirish    ││ larda    │               │
│                └──────────┘└──────────┘└──────────┘└──────────┘               │
├───────────────────────────────────────────────────────────────────────────────┤
│ 3 KALKULYATOR (#kalkulyator)                                                  │
│  ┌ Kirish ──────────────────────────┐ ┌ Natija ──────────────────────────────┐│
│  │ Mijoz turi: (Jism.)(Yurid.)(Davl)│ │ Oylik to‘lov      12 345 678 so‘m    ││
│  │ Model [▼]  yoki narx [_______]   │ │ Umumiy summa      …                  ││
│  │ Boshl. to‘lov ──●──── 20% / so‘m │ │ Ortiqcha to‘lov   …                  ││
│  │ Muddat 12 ──────●── 60 oy        │ │ [Jadvalni ko‘rish] [PDF yuklab olish]││
│  └──────────────────────────────────┘ │ [☎ Maslahat uchun qo‘ng‘iroq qilish] ││
│  Izoh: hisob-kitob taxminiy, oferta emas…└────────────────────────────────────┘│
├───────────────────────────────────────────────────────────────────────────────┤
│ 4 MASHHUR MODELLAR  ┌─────┐┌─────┐┌─────┐  (3×2 karta)        [Katalog →]    │
│                     │foto ││foto ││foto │  nom · 505 km · narxi …dan · oyiga …│
│                     │[Batafsil][Hisoblash]│                                     │
├───────────────────────────────────────────────────────────────────────────────┤
│ 5 AKSIYA BANNERI (faol bo‘lsa): Davlat xizmatchilari uchun boshlang‘ich        │
│   to‘lovsiz · tugashiga 23 kun · [Batafsil]                                    │
├───────────────────────────────────────────────────────────────────────────────┤
│ 6 QANDAY ISHLAYDI  ①Murojaat → ②Hujjatlar → ③Shartnoma va notarius → ④Avtomobil │
├───────────────────────────────────────────────────────────────────────────────┤
│ 7 KIMLAR UCHUN  [Jismoniy shaxslar →] [Yuridik shaxslar →] [Davlat xizm. →]   │
├───────────────────────────────────────────────────────────────────────────────┤
│ 8 AGRO  Tayyor bog‘lar · Sug‘orish · Eksport            [Agro xizmatlar →]    │
├───────────────────────────────────────────────────────────────────────────────┤
│ 9 RAQAMLARDA  2006-yildan beri · [faqat tasdiqlangan raqamlar]                │
├───────────────────────────────────────────────────────────────────────────────┤
│ 10 FAQ (accordion, 8–10 savol, FAQPage schema)                                │
├───────────────────────────────────────────────────────────────────────────────┤
│ 11 SO‘NGGI YANGILIKLAR (3 karta) — yangiliklar CMS’ga kiritilgach ko‘rinadi    │
├───────────────────────────────────────────────────────────────────────────────┤
│ 12 PASTKI CTA  “Savolingiz bormi? Qo‘ng‘iroq qiling…”  [☎ +998 78 113 43 49] [Telegram]│
├───────────────────────────────────────────────────────────────────────────────┤
│ 13 FOOTER logo+tavsif │ menyu │ aloqa+xarita │ rekvizitlar │ Aksiyadorlarga    │
│          maxfiylik siyosati · © 2026                                           │
└───────────────────────────────────────────────────────────────────────────────┘
                                                          (☎)(✈) ← suzuvchi tugmalar
```

## Mobil (360–430 px)

```
┌──────────────────────────┐
│ ☎ 78 113 43 49  UZ ▾     │
│ [LOGO]              [≡]  │
├──────────────────────────┤
│ H1 Elektromobil —        │
│ lizingga, 5 yilgacha     │
│ [Oylik to‘lovni hisoblash]│
│ [foto]                   │
├──────────────────────────┤
│ Afzalliklar 2×2          │
│ Kalkulyator (1 ustun,    │
│  natija kirishdan keyin) │
│ Modellar (gorizontal     │
│  scroll, 1,2 karta)      │
│ Aksiya · Qadamlar (vert.)│
│ Kimlar uchun · Agro      │
│ FAQ · Yangiliklar · CTA  │
│ Footer (accordion)       │
├──────────────────────────┤
│ [☎ Qo‘ng‘iroq qilish] [✈]│ ← yopishqoq pastki panel
└──────────────────────────┘
```

## Konversiya mantig‘i
- Saytda ro‘yxatdan o‘tish va ariza formalari yo‘q: asosiy maqsad — qo‘ng‘iroq yoki Telegram.
- Har bir ekranda bitta keyingi qadam: hisoblash → qo‘ng‘iroq.
- Hodisalar (GTM dataLayer): `phone_click`, `telegram_click`, `document_download`.
