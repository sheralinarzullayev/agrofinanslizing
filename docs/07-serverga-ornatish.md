# 7. Serverga o‘rnatish, yangilash va zaxira nusxa

## Talablar
- Ubuntu 22.04/24.04 LTS, 2 vCPU, 2 GB RAM, 20 GB SSD (rasmlar va PDF’lar ko‘paysa — ko‘proq).
- Server **O‘zbekiston hududida** (“Shaxsga doir ma’lumotlar to‘g‘risida”gi qonun talabi — [yurist bilan TASDIQLANG]).
- Node.js 20 LTS yoki 22 LTS, nginx, certbot, sqlite3.

```bash
sudo apt install -y nginx certbot python3-certbot-nginx sqlite3
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo useradd --system --create-home --shell /usr/sbin/nologin afl
```

## Birinchi o‘rnatish
```bash
sudo git clone https://github.com/sheralinarzullayev/agrofinanslizing.git /opt/agrofinanslizing
sudo chown -R afl:afl /opt/agrofinanslizing
cd /opt/agrofinanslizing
sudo -u afl cp .env.example .env
```
`.env` ni to‘ldiring:
| O‘zgaruvchi | Qiymat |
|---|---|
| `SITE_URL` | `https://agrofinanslizing.uz` |
| `PAYLOAD_SECRET` | kamida 32 belgili tasodifiy satr: `openssl rand -hex 32` |
| `DATABASE_URI` | `file:./data/cms.db` |

```bash
sudo chmod 600 .env
sudo -u afl npm ci
# Brend shrifti ALS Agrofont (tijorat litsenziyasi — ochiq repoda yo‘q).
# 5 ta TTF faylni serverga nusxalang (masalan, /opt/afl-fonts/) va:
sudo -u afl npm run fonts -- /opt/afl-fonts   # → public/fonts/als/*.woff2 va fonts/als/*.ttf
sudo -u afl npm run build            # migratsiyalar + production build
sudo -u afl npm run seed             # faqat birinchi marta: boshlang‘ich modellar va sozlamalar
sudo -u afl ADMIN_EMAIL=... ADMIN_PASSWORD='...' npm run create-admin
```
Administrator birinchi kirishda 2FA’ni (Google/Microsoft Authenticator) sozlaydi. Boshqa xodimlarni admin panelning o‘zidan qo‘shadi.

Xizmat va nginx:
```bash
sudo cp deploy/agrofinanslizing.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now agrofinanslizing
sudo cp deploy/nginx.conf /etc/nginx/sites-available/agrofinanslizing.uz
sudo ln -s /etc/nginx/sites-available/agrofinanslizing.uz /etc/nginx/sites-enabled/
sudo certbot --nginx -d agrofinanslizing.uz -d www.agrofinanslizing.uz
sudo nginx -t && sudo systemctl reload nginx
```
Tekshirish: `curl -s https://agrofinanslizing.uz/api/health/` → `{"ok":true,...}`.

## Yangilash (yangi versiya)
```bash
cd /opt/agrofinanslizing
sudo -u afl ./scripts/backup.sh       # avval zaxira nusxa
sudo -u afl git pull
sudo -u afl npm ci
sudo -u afl npm run build             # yangi migratsiyalar avtomatik qo‘llanadi
sudo systemctl restart agrofinanslizing
```

## Zaxira nusxa
- Skript: `scripts/backup.sh` — SQLite bazaning izchil nusxasi (`.backup`, sayt ishlab turganda ham), butunligini tekshirish, `media/` arxivi, `.env` nusxasi; 30 kundan eskilari o‘chiriladi.
- Cron (har kuni 03:15): `15 3 * * * /opt/agrofinanslizing/scripts/backup.sh >> /var/log/afl-backup.log 2>&1`
- **Nusxani boshqa joyga ham ko‘chiring** (boshqa server yoki bulut, `rsync`/`rclone`) — bitta diskdagi nusxa disk bilan birga yo‘qoladi.

### Tiklash
```bash
sudo systemctl stop agrofinanslizing
cd /opt/agrofinanslizing
sudo -u afl cp /var/backups/agrofinanslizing/<SANA>/cms.db data/cms.db
sudo -u afl tar -xzf /var/backups/agrofinanslizing/<SANA>/media.tar.gz -C .
sudo systemctl start agrofinanslizing
```
Tiklashni ishga tushirishdan oldin kamida bir marta sinab ko‘ring (checklist’da bor).

## Monitoring
- `https://agrofinanslizing.uz/api/health/` — 200 (ishlayapti) yoki 503 (baza javob bermayapti). UptimeRobot yoki shunga o‘xshash xizmatga 5 daqiqalik tekshiruv qo‘ying.
- Loglar: `journalctl -u agrofinanslizing -f`.

## Tekshiruv skriptlari
```bash
npm run check -- --strict   # [TO‘LDIRING] belgilari qolmaganini tekshiradi (ishga tushirishdan oldin)
BASE=http://localhost:3000 npm run a11y   # WCAG 2.1 AA auditi (axe), sitemap’dagi barcha sahifalar
```
