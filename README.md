# Agro Finans Lizing — korporativ sayt

Elektromobil lizingi va aksiyadorlar uchun ochiq ma’lumotlar sayti. 4 til: o‘zbek (lotin, asosiy), o‘zbek (kirill), rus, ingliz.

## Ishga tushirish
```bash
npm install
cp .env.example .env.local   # Telegram/SMTP/CRM kalitlarini kiriting
npm run dev                  # http://localhost:3000 → /uz/
```
Production: `npm run build && npm start` (Node.js 20+).

## Tekshiruvlar
```bash
npm run typecheck
npm run check            # imlo, SEO uzunliklari, tillar sinxronligi, [TO‘LDIRING] hisoboti
npm run check -- --strict  # ishga tushirishdan oldin: belgi qolsa xato
```

## Hujjatlar
- `docs/01-sayt-xaritasi.md` — sayt xaritasi
- `docs/02-wireframe-bosh-sahifa.md` — bosh sahifa wireframe’i (desktop + mobil)
- `docs/03-redirect-jadvali.md` — 301 redirectlar
- `docs/04-toldirish-royxati.md` — kompaniyadan kerakli ma’lumotlar
- `docs/05-ishga-tushirish-checklist.md` — ishga tushirish ro‘yxati
- `docs/06-arxitektura-va-reja.md` — arxitektura va keyingi bosqichlar

## Kontentni o‘zgartirish (admin panelgacha)
- Stavka, muddat, boshlang‘ich to‘lov, aksiya sanalari, aloqa: `content/settings.json`
- Modellar, narxlar, xususiyatlar: `content/models.ts`
- Matnlar: `dictionaries/{uz,oz,ru,en}.ts`
