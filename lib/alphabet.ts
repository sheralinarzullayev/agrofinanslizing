// Yangi alifbo sozlamasi (admin → Sozlamalar → “Yangi alifbo”). Admin panelda saqlanganda data/alphabet.json
// fayliga yoziladi: barcha server jarayonlari uni sinxron o‘qiydi (o‘zgargan vaqti bo‘yicha keshlanadi),
// shuning uchun getDict/pick kabi sinxron funksiyalar ham undan foydalana oladi.
import fs from "node:fs";
import path from "node:path";
import { deepNewAbc, toNewAbc, richNewAbc } from "@/lib/abc";

export type AbcSettings = { enabled: boolean; from: string | null };

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
const file = path.join(path.dirname(path.resolve(db)), "alphabet.json");

let cache: { mtime: number; data: AbcSettings } | null = null;
const OFF: AbcSettings = { enabled: false, from: null };

export function readAbc(): AbcSettings {
  let mtime: number;
  try { mtime = fs.statSync(file).mtimeMs; } catch { return OFF; }
  if (cache?.mtime === mtime) return cache.data;
  try {
    const j = JSON.parse(fs.readFileSync(file, "utf8"));
    cache = { mtime, data: { enabled: !!j.enabled, from: typeof j.from === "string" ? j.from : null } };
  } catch {
    return cache?.data ?? OFF;
  }
  return cache.data;
}

export function writeAbc(a: AbcSettings): void {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(a));
  fs.renameSync(tmp, file);
}

/** Toshkent vaqti bo‘yicha sana (YYYY-MM-DD) */
export const tashkentDay = (d: Date | string | number = Date.now()) => new Date(new Date(d).getTime() + 5 * 3600_000).toISOString().slice(0, 10);

/** Hozir O‘Z versiyasi yangi alifboda chiqadimi */
export function newAbcOn(): boolean {
  const a = readAbc();
  return a.enabled && (!a.from || tashkentDay() >= a.from);
}


/** O‘Z versiya va yangi alifbo yoqilgan bo‘lsa — matnni o‘girish */
export const abcText = (s: string, l: string): string => (l === "uz" && s && newAbcOn() ? toNewAbc(s) : s);
/** Lexical rich text uchun xuddi shunday */
export const abcRich = <T,>(v: T, l: string): T => (l === "uz" && v && newAbcOn() ? richNewAbc(v) : v);
/** Kichik matn to‘plamlari (komponentlardagi 4 tilli yozuvlar) uchun */
export const abcDeep = <T,>(v: T, l: string): T => (l === "uz" && newAbcOn() ? deepNewAbc(v) : v);
