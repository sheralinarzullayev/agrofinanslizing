"""Papkani bir nechta mustaqil ZIPga bo‘ladi (har biri LIMIT MB dan kichik).

Har bir qism alohida ochiladi va hammasi bitta papkaga chiqariladi.
Ishlatish: python3 -I scripts/split-zip.py <papka> <chiqish-prefiksi> [limit_mb]
"""
import os, sys, zipfile

src, prefix = sys.argv[1], sys.argv[2]
limit = int(sys.argv[3] if len(sys.argv) > 3 else 25) * 1024 * 1024
files = []
for root, dirs, names in os.walk(src, followlinks=True):  # symlinklar haqiqiy fayl sifatida
    dirs.sort()
    if not dirs and not names:  # bo‘sh papka ham saqlansin
        files.append(os.path.relpath(root, src) + "/")
    for n in sorted(names):
        files.append(os.path.relpath(os.path.join(root, n), src))

for old in os.listdir(os.path.dirname(prefix) or "."):
    if old.startswith(os.path.basename(prefix) + "-qism"):
        os.remove(os.path.join(os.path.dirname(prefix), old))

part, zf, parts = 0, None, []
def new_part():
    global part, zf
    if zf: zf.close()
    part += 1
    path = f"{prefix}-qism{part}.zip"
    parts.append(path)
    zf = zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED, compresslevel=9)

new_part()
for rel in files:
    full = os.path.join(src, rel)
    if rel.endswith("/"):
        zi = zipfile.ZipInfo(rel)
        zi.external_attr = (0o40755 << 16) | 0x10  # papka, 0755 (aks holda cPanel 000 bilan ochadi)
        zf.writestr(zi, b"")
        continue
    zf.write(full, rel)
    zf.fp.flush()
    if os.path.getsize(parts[-1]) > limit and len(zf.infolist()) > 1:
        # oxirgi faylni keyingi qismga ko‘chiramiz
        zf.close()
        with zipfile.ZipFile(parts[-1]) as z:
            keep = [i for i in z.infolist() if i.filename != rel]
            data = [(i, z.read(i)) for i in keep]
        with zipfile.ZipFile(parts[-1], "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
            for i, d in data:
                z.writestr(i, d, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
        zf = None
        new_part()
        zf.write(full, rel)
zf.close()
for p in parts:
    print(f"{p}: {os.path.getsize(p)/1048576:.1f} MB")
