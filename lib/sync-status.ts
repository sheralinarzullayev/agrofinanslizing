// openinfo.uz bilan oxirgi muvaffaqiyatli solishtirish vaqti — data/openinfo-sync.json.
// Aksiyadorlar sahifalari pastida “Ma’lumotlar holati: …” yozuvi uchun (components/sh/ShNav.tsx → ShShell).
import fs from "node:fs";
import path from "node:path";

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
const file = path.join(path.dirname(path.resolve(db)), "openinfo-sync.json");

export function writeLastSync(at = new Date()) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ at: at.toISOString() }));
  } catch { /* yozib bo‘lmasa — yozuv ko‘rsatilmaydi */ }
}

/** Oxirgi sinxronlash vaqti (ISO) yoki null */
export function readLastSync(): string | null {
  try {
    const at = (JSON.parse(fs.readFileSync(file, "utf8")) as { at?: string }).at;
    return at && !Number.isNaN(Date.parse(at)) ? at : null;
  } catch {
    return null;
  }
}
