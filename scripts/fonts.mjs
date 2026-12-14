// ALS Agrofont TTF fayllaridan sayt shriftlarini yaratadi.
//   npm run fonts -- /yo‘l/ttf-papka
// Natija (ikkalasi ham .gitignore’da — shrift tijorat litsenziyali, ochiq repoga qo‘yilmaydi):
//   public/fonts/als/*.woff2  — sayt uchun
//   fonts/als/*.ttf           — OG rasmlar (/api/og) uchun, public emas
import { readdir, readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { join } from "node:path";
import wawoff2 from "wawoff2";

const src = process.argv[2];
if (!src) { console.error("Foydalanish: npm run fonts -- <ALS Agrofont TTF papkasi>"); process.exit(1); }

// Fayl nomidagi uslub → chiqish nomi (BoldExpanded Bold’dan oldin tekshiriladi)
const map = [["BoldExpanded", "als-bold-expanded"], ["Black", "als-black"], ["Bold", "als-bold"], ["Medium", "als-medium"], ["Regular", "als-regular"]];
const outWeb = "public/fonts/als", outTtf = "fonts/als";
await mkdir(outWeb, { recursive: true });
await mkdir(outTtf, { recursive: true });

const files = (await readdir(src)).filter((f) => /\.ttf$/i.test(f));
const done = new Set();
for (const f of files) {
  const hit = map.find(([k]) => f.replace(/[\s_-]/g, "").toLowerCase().includes(`agrofont${k.toLowerCase()}`));
  if (!hit || done.has(hit[1])) continue;
  done.add(hit[1]);
  const ttf = await readFile(join(src, f));
  await writeFile(join(outWeb, `${hit[1]}.woff2`), Buffer.from(await wawoff2.compress(ttf)));
  await copyFile(join(src, f), join(outTtf, `${hit[1]}.ttf`));
  console.log(`${f} → ${hit[1]}.woff2`);
}
const missing = map.map(([, n]) => n).filter((n) => !done.has(n));
if (missing.length) { console.error("Topilmadi:", missing.join(", ")); process.exit(1); }
