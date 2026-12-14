#!/usr/bin/env bash
# Kunlik zaxira nusxa: SQLite baza (onlayn, izchil nusxa) + media (rasmlar, PDF).
# Cron misoli (har kuni 03:15):  15 3 * * * /opt/agrofinanslizing/scripts/backup.sh >> /var/log/afl-backup.log 2>&1
# Talab: sqlite3 (apt install sqlite3). Sozlamalar: APP_DIR, BACKUP_DIR, KEEP_DAYS.
set -euo pipefail
APP_DIR="${APP_DIR:-/opt/agrofinanslizing}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/agrofinanslizing}"
KEEP_DAYS="${KEEP_DAYS:-30}"
STAMP="$(date +%Y-%m-%d_%H%M)"
OUT="$BACKUP_DIR/$STAMP"

mkdir -p "$OUT"
sqlite3 "$APP_DIR/data/cms.db" ".backup '$OUT/cms.db'"
sqlite3 "$OUT/cms.db" "PRAGMA integrity_check;" | grep -qx ok || { echo "$STAMP: XATO — nusxa butun emas"; exit 1; }
tar -C "$APP_DIR" -czf "$OUT/media.tar.gz" media
cp "$APP_DIR/.env" "$OUT/env.backup" && chmod 600 "$OUT/env.backup"
find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -mtime +"$KEEP_DAYS" -exec rm -rf {} +
echo "$STAMP: tayyor — $(du -sh "$OUT" | cut -f1)"
# Muhim: nusxani boshqa serverga ham ko‘chiring (rsync/rclone) — bitta serverdagi nusxa disk buzilsa yo‘qoladi.
