// Sayt matnlari: admin paneldagi “Sayt matnlari” bo‘limi koddagi lug‘at (dictionaries/*.ts) ustiga yoziladi.
// Bo‘sh qoldirilgan maydon — koddagi standart matn ishlatiladi.
// Admin panelda saqlanganda matnlar data/site-texts.json fayliga yoziladi; barcha server jarayonlari
// faylni o‘qiydi (o‘zgargan vaqti bo‘yicha keshlanadi) — getDict sinxron qoladi.
import fs from "node:fs";
import path from "node:path";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
export const siteTextsFile = path.join(path.dirname(path.resolve(db)), "site-texts.json");

/** Lug‘at kaliti → Payload maydon nomi (defis va band so‘zlar mumkin emas) */
export const fieldName = (k: string) => {
  const n = k.replace(/-/g, "_");
  return n === "type" ? "type_" : n;
};
/** Kodda boshqariladigan kalitlar (admin’da ko‘rsatilmaydi) */
export const FIXED_KEYS = new Set(["id"]);

const isStr = (v: unknown): v is string => typeof v === "string";
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Lug‘at → Payload ma’lumoti (seed uchun) */
export function toPayload(v: Any): Any {
  if (Array.isArray(v)) return v.map((x) => (isStr(x) ? { v: x } : toPayload(x)));
  if (isObj(v)) {
    const o: Any = {};
    for (const [k, x] of Object.entries(v)) if (!FIXED_KEYS.has(k)) o[fieldName(k)] = toPayload(x);
    return o;
  }
  return v;
}

function blank(t: Any): Any {
  if (isStr(t)) return "";
  if (Array.isArray(t)) return [];
  if (isObj(t)) return Object.fromEntries(Object.entries(t).map(([k, x]) => [k, blank(x)]));
  return t;
}

/** Koddagi lug‘at (shablon) + admin’dagi qiymatlar. Bo‘sh qiymat — standart matn. */
export function mergeTexts<T>(t: T, d: Any): T {
  if (isStr(t)) return (isStr(d) && d.trim() !== "" ? d : t) as T;
  if (Array.isArray(t)) {
    if (!Array.isArray(d) || d.length === 0) return t;
    const strArr = isStr(t[0]);
    const out = d.map((row: Any, i: number) => {
      const tmpl = t[i] ?? blank(t[0]);
      return strArr ? mergeTexts(tmpl, row?.v) : mergeTexts(tmpl, row);
    });
    return (strArr ? out.filter((s: string) => s.trim() !== "") : out) as T;
  }
  if (isObj(t)) {
    const o: Any = {};
    for (const [k, x] of Object.entries(t)) o[k] = FIXED_KEYS.has(k) ? x : mergeTexts(x, d?.[fieldName(k)]);
    return o;
  }
  return t;
}

let cache: { mtime: number; data: Record<string, Any> } | null = null;

/** Admin’dagi matnlar (til bo‘yicha); fayl bo‘lmasa — bo‘sh */
export function readSiteTexts(): Record<string, Any> {
  let mtime: number;
  try { mtime = fs.statSync(siteTextsFile).mtimeMs; } catch { return {}; }
  if (cache?.mtime === mtime) return cache.data;
  try {
    cache = { mtime, data: JSON.parse(fs.readFileSync(siteTextsFile, "utf8")) };
  } catch {
    return cache?.data ?? {};
  }
  return cache.data;
}

export function writeSiteTexts(data: Record<string, Any>): void {
  const tmp = `${siteTextsFile}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(siteTextsFile), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, siteTextsFile); // atomar: boshqa jarayon chala faylni o‘qimaydi
}

/** Jarayonlararo qulf (atomar mkdir). Qaytaradi: ochish funksiyasi yoki null (boshqa jarayon band). */
export function acquireSeedLock(): (() => void) | null {
  const dir = `${siteTextsFile}.lock`;
  try {
    fs.mkdirSync(dir);
  } catch {
    try {
      // 5 daqiqadan eski qulf — to‘xtab qolgan jarayonniki
      if (Date.now() - fs.statSync(dir).mtimeMs < 5 * 60 * 1000) return null;
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir);
    } catch {
      return null;
    }
  }
  return () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* */ } };
}

// ===== Matnlarga qo‘yiladigan sozlama qiymatlari (masalan, boshlang‘ich to‘lov foizi) =====
// Admin → Lizing shartlari saqlanganda data/site-vars.json ga yoziladi; getDict sinxron o‘qiydi.
export type SiteVars = { downPercent: number | null };
const varsFile = path.join(path.dirname(siteTextsFile), "site-vars.json");
let varsCache: { mtime: number; data: SiteVars } | null = null;
const NO_VARS: SiteVars = Object.freeze({ downPercent: null }); // doimiy obyekt — getDict keshi ishlashi uchun

export function readSiteVars(): SiteVars {
  let mtime: number;
  try { mtime = fs.statSync(varsFile).mtimeMs; } catch { return NO_VARS; }
  if (varsCache?.mtime === mtime) return varsCache.data;
  try { varsCache = { mtime, data: JSON.parse(fs.readFileSync(varsFile, "utf8")) }; } catch { return varsCache?.data ?? NO_VARS; }
  return varsCache.data;
}

export function writeSiteVars(v: SiteVars): void {
  const tmp = `${varsFile}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(varsFile), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(v));
  fs.renameSync(tmp, varsFile);
}

/** Boshlang‘ich to‘lov foizi qatnashgan matnlar: birinchi “N%” o‘rniga admin’dagi qiymat qo‘yiladi */
export function applySiteVars<T>(dict: T, lang: string, v: SiteVars): T {
  const p = v.downPercent;
  if (p == null || !Number.isFinite(p)) return dict;
  const n = String(p).replace(".", lang === "en" ? "." : ",");
  const sub = (s: unknown) => (typeof s === "string" ? s.replace(/\d+(?:[.,]\d+)?(?=\s?%)/, n) : s);
  const d = structuredClone(dict) as Any;
  if (d.hero) d.hero.lead = sub(d.hero.lead);
  if (d.benefits?.items?.[0]) d.benefits.items[0].t = sub(d.benefits.items[0].t);
  if (d.conditions?.values) d.conditions.values.down = sub(d.conditions.values.down);
  for (const it of d.faq?.items ?? []) if (/boshlang|бошланғич|первонач|down payment/i.test(it?.q ?? "")) it.a = sub(it.a);
  return d as T;
}
