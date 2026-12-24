// Kunlik zaxira nusxa: data/backups/ papkasiga ma’lumotlar bazasi (cms-YYYY-MM-DD.db) va sayt matnlari
// (site-texts-YYYY-MM-DD.json). Oxirgi KEEP kun saqlanadi, eskilari o‘chiriladi.
// Baza SQLite’ning “VACUUM INTO” buyrug‘i bilan nusxalanadi — sayt ishlab turgan paytda ham to‘liq va buzilmagan nusxa.
// Yuklangan rasm va PDF fayllar (media/, files/) bu nusxaga kirmaydi — ular alohida papkalarda turadi.
// BACKUP=off — o‘chirish.
import fs from "node:fs";
import path from "node:path";
import type { Payload } from "payload";
import { sql } from "@payloadcms/db-sqlite";

export const KEEP = 14;
const dbFile = path.resolve((process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, ""));
export const backupDir = path.join(path.dirname(dbFile), "backups");
const textsFile = path.join(path.dirname(dbFile), "site-texts.json");

const tashkentDay = (d = new Date()) => new Date(d.getTime() + 5 * 3600_000).toISOString().slice(0, 10);

export type BackupInfo = { date: string; dbSize: number; textsSize: number | null };

export function listBackups(): BackupInfo[] {
  let names: string[] = [];
  try { names = fs.readdirSync(backupDir); } catch { return []; }
  return names
    .map((n) => n.match(/^cms-(\d{4}-\d{2}-\d{2})\.db$/)?.[1])
    .filter((x): x is string => !!x)
    .sort()
    .reverse()
    .map((date) => {
      const size = (f: string) => { try { return fs.statSync(path.join(backupDir, f)).size; } catch { return null; } };
      return { date, dbSize: size(`cms-${date}.db`) ?? 0, textsSize: size(`site-texts-${date}.json`) };
    });
}

/** Bitta jarayon ishlashi uchun qulf (hostingda bir nechta Node jarayoni bo‘lishi mumkin) */
function lock(): (() => void) | null {
  const dir = path.join(path.dirname(dbFile), ".backup.lock");
  try {
    fs.mkdirSync(dir);
  } catch {
    try {
      if (Date.now() - fs.statSync(dir).mtimeMs < 10 * 60 * 1000) return null;
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir);
    } catch {
      return null;
    }
  }
  return () => fs.rmSync(dir, { recursive: true, force: true });
}

/** Bugungi nusxa (force — bor bo‘lsa ham qayta yoziladi). Qaytaradi: yangi nusxa sanasi yoki null (kerak emas / band). */
export async function runBackup(payload: Payload, force = false): Promise<string | null> {
  const date = tashkentDay();
  const target = path.join(backupDir, `cms-${date}.db`);
  if (!force && fs.existsSync(target)) return null;
  const release = lock();
  if (!release) return null;
  try {
    fs.mkdirSync(backupDir, { recursive: true });
    const tmp = `${target}.tmp`;
    fs.rmSync(tmp, { force: true });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (payload.db as any).drizzle.run(sql.raw(`VACUUM INTO '${tmp.replace(/'/g, "''")}'`));
    fs.renameSync(tmp, target);
    if (fs.existsSync(textsFile)) fs.copyFileSync(textsFile, path.join(backupDir, `site-texts-${date}.json`));
    // Eskilarini tozalash
    for (const b of listBackups().slice(KEEP)) {
      fs.rmSync(path.join(backupDir, `cms-${b.date}.db`), { force: true });
      fs.rmSync(path.join(backupDir, `site-texts-${b.date}.json`), { force: true });
    }
    return date;
  } finally {
    release();
  }
}

/** Server ishga tushganidan 3 daqiqa o‘tib va har 3 soatda tekshiradi: bugungi nusxa yo‘q bo‘lsa — oladi */
export function scheduleBackups(payload: Payload) {
  if (process.env.BACKUP === "off" || process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production") return;
  const run = async () => {
    try {
      const d = await runBackup(payload);
      if (d) payload.logger.info(`Zaxira nusxa olindi: data/backups/cms-${d}.db`);
    } catch (e) {
      payload.logger.error(`Zaxira nusxa xatosi: ${(e as Error).message}`);
    }
  };
  setTimeout(run, 3 * 60_000).unref();
  setInterval(run, 3 * 3600_000).unref();
}
