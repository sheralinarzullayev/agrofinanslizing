// Aksiyadorlar sahifasidagi “Asosiy ko‘rsatkichlar”: openinfo.uz yillik hisobotlaridan (cms/openinfo.ts → fetchIndicators).
// Sinxronlash data/openinfo-indicators.json ga yozadi; fayl hali bo‘lmasa — kod ichidagi nusxa (lib/indicators-seed.json).
import fs from "node:fs";
import path from "node:path";
import seed from "./indicators-seed.json";
import { bumpCmsVersion } from "./cms-version";

export type Indicator = { year: number; assets: number; equity: number; netProfit: number; dividend: number | null; reportId: number };

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
const file = path.join(path.dirname(path.resolve(db)), "openinfo-indicators.json");

let cache: { mtime: number; data: Indicator[] } | null = null;

export function readIndicators(): Indicator[] {
  try {
    const mtime = fs.statSync(file).mtimeMs;
    if (cache?.mtime === mtime) return cache.data;
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as Indicator[];
    if (Array.isArray(data) && data.length) {
      cache = { mtime, data };
      return data;
    }
  } catch {
    /* fayl yo‘q yoki buzilgan — seed */
  }
  return seed as Indicator[];
}

export function writeIndicators(data: Indicator[]) {
  const json = JSON.stringify(data, null, 1);
  try {
    if (fs.readFileSync(file, "utf8") === json) return;
  } catch {
    /* yangi fayl */
  }
  fs.writeFileSync(file, json);
  bumpCmsVersion();
}
