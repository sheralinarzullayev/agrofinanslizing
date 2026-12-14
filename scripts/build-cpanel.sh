#!/usr/bin/env bash
# cPanel (Ahost va h.k., "Setup Node.js App") uchun tayyor paket: hostingda build kerak emas.
#   bash scripts/build-cpanel.sh            → dist/agrofinanslizing-cpanel.zip
#   bash scripts/build-cpanel.sh --update   → baza va media’siz (yangilash uchun)
#   LEGACY_DOCS_DIR=/yo‘l/documents bash scripts/build-cpanel.sh → eski saytdagi hujjatlar bilan
# Linux x64 (glibc) serverga mos: sharp va libsql shu platforma uchun o‘rnatiladi.
set -euo pipefail
cd "$(dirname "$0")/.."
MODE=${1:-full}
OUT=dist/cpanel
SITE_URL=${SITE_URL:-https://agrofinanslizing.uz}

rm -rf .next dist && mkdir -p "$OUT/data"
export SITE_URL BUILD_STANDALONE=1
export DATABASE_URI="file:$PWD/$OUT/data/cms.db"
export PAYLOAD_SECRET=${PAYLOAD_SECRET:-$(openssl rand -hex 32)}  # faqat build uchun; hostingda o‘zingizniki

npx payload migrate
npx payload run scripts/seed.ts
# Eski saytdan: aksiyadorlar bo‘limlari matni; LEGACY_DOCS_DIR berilsa — hujjat fayllari ham
MEDIA_DIR="$PWD/$OUT/media" npx payload run scripts/import-legacy.ts
npx next build

S="$OUT/server"
mkdir -p "$S"
cp -a .next/standalone/. "$S/"
# Tracing ba’zi fayllarni oldindan qo‘yadi — ichma-ich papka bo‘lmasligi uchun avval o‘chiramiz
rm -rf "$S/.next/static" "$S/public" "$S/fonts"
cp -a .next/static "$S/.next/static"
cp -a public "$S/public"
cp -a fonts "$S/fonts"
# Maxfiy va mahalliy fayllar paketga tushmasin
rm -rf "$S"/.env* "$S/data" "$S/media" "$S/leads-data" "$S/dist" "$S/docs" "$S"/*.tar.gz "$S"/*.zip "$S/tsconfig.tsbuildinfo"
cp deploy/cpanel/app.js deploy/cpanel/package.json "$OUT/"
cp docs/08-cpanel-hosting.md "$OUT/O‘RNATISH.md"
mkdir -p "$OUT/media/images" "$OUT/media/files"
name=agrofinanslizing-cpanel.zip
if [ "$MODE" = "--update" ]; then rm -rf "$OUT/data" "$OUT/media"; name=agrofinanslizing-cpanel-update.zip; fi
(cd "$OUT" && zip -qr "../$name" .)
# cPanel fayl menejeri 30 MB dan katta faylni qabul qilmaydi: 25 MB li qismlar
python3 -I scripts/split-zip.py "$OUT" "dist/${name%.zip}" 25
rm -rf .next   # oddiy `npm run build` standalone’siz qayta yig‘adi
echo "Tayyor: dist/$name"
