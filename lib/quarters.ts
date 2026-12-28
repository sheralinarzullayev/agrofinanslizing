// Aksiyadorlar sahifasidagi “Choraklik ko‘rsatkichlar”: openinfo.uz choraklik hisobotlaridan (cms/openinfo.ts → fetchQuarters).
// Sinxronlash data/openinfo-quarters.json ga yozadi; fayl hali bo‘lmasa — kod ichidagi nusxa (lib/quarters-seed.json).
// Qiymatlar ming so‘mda. Tushum va foyda — yil boshidan davr oxirigacha (o‘sib boruvchi), aktivlar — davr oxiriga.
import fs from "node:fs";
import path from "node:path";
import seed from "./quarters-seed.json";
import { bumpCmsVersion } from "./cms-version";

export type Quarter = {
  year: number; q: number; reportId: number;
  assets: number; revenue: number; revenuePrev: number | null; netProfit: number; netProfitPrev: number | null;
};

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
const file = path.join(path.dirname(path.resolve(db)), "openinfo-quarters.json");
let cache: { mtime: number; data: Quarter[] } | null = null;

export function readQuarters(): Quarter[] {
  try {
    const mtime = fs.statSync(file).mtimeMs;
    if (cache?.mtime === mtime) return cache.data;
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as Quarter[];
    if (Array.isArray(data) && data.length) { cache = { mtime, data }; return data; }
  } catch { /* fayl yo‘q — seed */ }
  return seed as Quarter[];
}

export function writeQuarters(data: Quarter[]) {
  const json = JSON.stringify(data, null, 1);
  try { if (fs.readFileSync(file, "utf8") === json) return; } catch { /* yangi fayl */ }
  fs.writeFileSync(file, json);
  bumpCmsVersion();
}
