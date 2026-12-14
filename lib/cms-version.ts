// Kontent versiyasi — barcha server jarayonlari uchun umumiy fayl.
// Hostingda (cPanel/Passenger) sayt bir nechta jarayonda ishlaydi: Next.js’ning revalidateTag’i faqat
// o‘z jarayonining keshini tozalaydi. Shuning uchun admin panelda saqlanganda bu fayl yangilanadi,
// har bir jarayon esa ma’lumot olishdan oldin uning vaqtini tekshiradi (fs.stat — juda arzon).
import fs from "node:fs";
import path from "node:path";

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
const versionFile = path.join(path.dirname(path.resolve(db)), ".cms-version");

export function cmsVersion(): string {
  try { return String(fs.statSync(versionFile).mtimeMs); } catch { return "0"; }
}

export function bumpCmsVersion(): void {
  try { fs.writeFileSync(versionFile, String(Date.now())); } catch { /* yozib bo‘lmasa — e’tibor bermaymiz */ }
}

/** Jarayon ichidagi kesh: versiya o‘zgarmaguncha natija qayta ishlatiladi */
export function versioned<T>(load: () => Promise<T>): () => Promise<T> {
  let ver: string | undefined;
  let p: Promise<T> | undefined;
  return () => {
    const cur = cmsVersion();
    if (!p || ver !== cur) {
      ver = cur;
      p = load().catch((e) => { p = undefined; throw e; });
    }
    return p;
  };
}
