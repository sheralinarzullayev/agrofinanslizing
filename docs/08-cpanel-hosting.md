# 8. cPanel hostingga o‘rnatish (Ahost va boshqalar, “Setup Node.js App”)

Paket oldindan yig‘ilgan: hostingda `npm install` yoki `build` kerak emas. Buyruq yozilmaydi — hammasi cPanel oynalarida.

## Paket ichida
| Papka / fayl | Nima | Yangilashda |
|---|---|---|
| `app.js` | ishga tushirish fayli | almashtiriladi |
| `server/` | saytning o‘zi | almashtiriladi |
| `data/cms.db` | baza (modellar, sozlamalar, hujjatlar, xodimlar) | **TEGILMAYDI** |
| `media/` | admin paneldan yuklangan rasm va PDF’lar | **TEGILMAYDI** |

## 0. Avval: eski saytning zaxira nusxasi
1. cPanel → **Файлы → Диспетчер файлов** → `public_html`.
2. Hamma fayllarni belgilang → **Сжать** (Zip) → hosil bo‘lgan arxivni kompyuterga yuklab oling.
3. `public_html` ichidagi eski fayllarni yangi `eski-sayt` papkasiga ko‘chiring (yoki o‘chiring). Aks holda eski sahifalar yangi sayt o‘rniga ochilishi mumkin.

> Shu arxivni dasturchiga yuborsangiz, eski saytdagi rasmlar va aksiyadorlar hujjatlari yangi saytga ko‘chiriladi.

## 1. Ilova yaratish
cPanel → qidiruvga `node` → **Setup Node.js App** → **СОЗДАТЬ ПРИЛОЖЕНИЕ**:

| Maydon | Qiymat |
|---|---|
| Версия Node.js | **22.x** (ro‘yxatda bo‘lsa), aks holda **24.x** |
| Режим приложения | **Production** |
| Корневой каталог приложения | `agrofinanslizing` |
| URL приложения | `agrofinanslizing.uz`, o‘ng tomondagi maydon **bo‘sh** |
| Файл запуска приложения | `app.js` |
| Файл логов Passenger | `/home/<login>/logs/agrofinanslizing.log` |

**Переменные окружения** → **ДОБАВИТЬ ПЕРЕМЕННУЮ** (har birini alohida):

| Nomi | Qiymati |
|---|---|
| `SITE_URL` | `https://agrofinanslizing.uz` |
| `PAYLOAD_SECRET` | kamida 40 ta tasodifiy harf va raqam (hech kimga bermang, o‘zgartirmang — o‘zgarsa hamma xodimlar qaytadan kiradi) |
| `ADMIN_EMAIL` | birinchi administrator emaili |
| `ADMIN_PASSWORD` | uning paroli, kamida 12 belgi (vaqtinchalik — 5-qadamda o‘chiriladi) |

**СОЗДАТЬ** tugmasini bosing, keyin ilova qatorida **ОСТАНОВИТЬ** (Stop).

> **“Run NPM Install” tugmasini BOSMANG** — kerakli hamma narsa paket ichida.

## 2. Paketni yuklash
1. **Диспетчер файлов** → `/home/<login>/agrofinanslizing/` papkasini oching (1-qadamda yaratilgan).
2. U yerdagi namunaviy `app.js` ni o‘chiring.
3. Diskda kamida **500 MB** bo‘sh joy borligini tekshiring (cPanel → Использование диска). Joy yetmasa, zip **jimgina chala ochiladi**.
4. **Загрузить** → `agrofinanslizing-cpanel-qism1.zip`, `…-qism2.zip` (fayl menejeri 30 MB dan kattasini qabul qilmaydi, shuning uchun paket 25 MB li qismlarga bo‘lingan).
5. Har bir qism ustida o‘ng tugma → **Извлечь** → shu papkaga (hammasi bitta papkaga). Natijada: `app.js`, `server/`, `data/`, `media/`, `package.json`; `server/` ichida `.next app cms components content deploy dictionaries fonts lib node_modules public scripts`.
6. `media/files` va `media/images` huquqlari **0755** ekanini tekshiring (aks holda: belgilang → **Права** → 7 5 5).
7. Zip fayllarni o‘chiring — **“Пропустить корзину”** belgisi bilan (aks holda `.trash` joy egallab qoladi).

## 3. Ishga tushirish
**Setup Node.js App** → ilova → **ЗАПУСТИТЬ** (Start) yoki **ПЕРЕЗАПУСТИТЬ** (Restart).
`https://agrofinanslizing.uz/uz/` ni oching (birinchi ochilish 10–20 soniya olishi mumkin).

## 4. SSL (https)
cPanel → **SSL/TLS Status** → domen va `www.` ni belgilang → **Run AutoSSL**. Odatda Ahost buni avtomatik qiladi.

## 5. Birinchi kirish va 2FA
1. `https://agrofinanslizing.uz/admin/` → `ADMIN_EMAIL` va `ADMIN_PASSWORD` bilan kiring.
2. Telefonda Google Authenticator (yoki Microsoft Authenticator) → QR kodni skanerlang → 6 xonali kodni kiriting.
3. **Muhim:** Setup Node.js App → **ADMIN_PASSWORD** o‘zgaruvchisini o‘chiring (ADMIN_EMAIL ham o‘chirilishi mumkin) → **ПЕРЕЗАПУСТИТЬ**.
4. Boshqa xodimlarni admin panelda yarating: **Tizim → Xodimlar**.

## 6. Eski saytdagi hujjatlarni ko‘chirish (bir marta)
Eski saytning PDF’lari serverda turibdi (`public_html/documents`) — ularni yuklab-yuklash shart emas, sayt o‘zi ko‘chiradi.
1. Setup Node.js App → **ДОБАВИТЬ ПЕРЕМЕННУЮ**: `LEGACY_DOCS_DIR` = `/home/<login>/public_html/documents`
   (eski fayllarni boshqa papkaga ko‘chirgan bo‘lsangiz — o‘sha yo‘l, masalan `/home/<login>/eski-sayt/documents`).
2. **СОХРАНИТЬ** → **ПЕРЕЗАПУСТИТЬ**.
3. `/admin/` ga administrator sifatida kiring, so‘ng **admin ochiq turgan tabning o‘zida**, boshida `https://` bilan oching: `https://agrofinanslizing.uz/api/legacy-import/` (kirish cookie’si faqat https orqali yuboriladi; aks holda “Faqat administrator” chiqadi).
4. Hisobot chiqadi: nechta fayl ko‘chirildi va qaysilari topilmadi. Qayta ochish xavfsiz (takrorlanmaydi).
5. `LEGACY_DOCS_DIR` o‘zgaruvchisini o‘chiring → **ПЕРЕЗАПУСТИТЬ**.

Eski havolalar (`/documents/Bayon2022.PDF` va h.k.) avtomatik yangi faylga yo‘naltiriladi.

## Yangilash (dasturchi yangi versiya bersa)
Yangilash paketi: `agrofinanslizing-cpanel-update-qism1.zip`, `…-qism2.zip` (ichida `data/` va `media/` yo‘q — baza va fayllar saqlanib qoladi).
1. Setup Node.js App → **ОСТАНОВИТЬ**.
2. Диспетчер файлов → `agrofinanslizing/` → eski **`server`** papkasini o‘chiring (faqat shuni! “Пропустить корзину” belgisi bilan).
3. Ikkala qismni yuklang → har birini **Извлечь** → `agrofinanslizing/` ga; so‘ralsa ustidan yozishga rozi bo‘ling. So‘ng zip’larni o‘chiring.
4. **ЗАПУСТИТЬ**. Bazadagi o‘zgarishlar (migratsiyalar) avtomatik qo‘llanadi.

## Zaxira nusxa
Haftada kamida bir marta: Диспетчер файлов → `agrofinanslizing/data` va `agrofinanslizing/media` → **Сжать** → yuklab oling. Ahost’ning avtomatik zaxirasi ham bor (cPanel → **Резервное копирование** / JetBackup).

## Muammo bo‘lsa
| Belgisi | Yechim |
|---|---|
| Sahifa o‘rniga fayllar ro‘yxati yoki “Index of /” | Setup Node.js App → Stop → Start (cPanel `.htaccess`ni qayta yozadi); `public_html`da eski `index.html/index.php` qolmaganini tekshiring |
| “Disk quota exceeded” | Joy bo‘shating (eski zaxiralar, `.trash`); so‘ng zip qismlarini qayta oching |
| Importda “Возникла проблема при загрузке файла” | log’da `EACCES` bo‘lsa — `media/files` va `media/images` ni **0755** qiling |
| 503 / “Incomplete response” | `logs/agrofinanslizing.log` ni oching; xotira yetmasa — Ahost’dan tarif limitini so‘rang (sayt ~300–500 MB RAM ishlatadi) |
| Admin panelga kirib bo‘lmaydi | `SITE_URL` aynan `https://agrofinanslizing.uz` ekanini tekshiring (oxirida `/` yo‘q) |
| O‘zgartirish saytda ko‘rinmaydi | 1 daqiqa kuting yoki Restart |
| Node.js versiyasi xatosi | 22.x yoki 24.x ni tanlang → Restart |

Paket qanday yig‘iladi (dasturchi uchun): `bash scripts/build-cpanel.sh` (to‘liq) yoki `bash scripts/build-cpanel.sh --update`.
