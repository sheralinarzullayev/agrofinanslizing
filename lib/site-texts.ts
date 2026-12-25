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
export type SiteVars = { downPercent: number | null; termMin?: number | null; termMax?: number | null; phone?: string | null; email?: string | null };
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

/** Qiymatlarni yozish: boshqa bo‘lim yozgan qiymatlar saqlanib qoladi (Lizing shartlari + Kompaniya) */
export function writeSiteVars(patch: Partial<SiteVars>): void {
  let cur: SiteVars = { downPercent: null };
  try { cur = JSON.parse(fs.readFileSync(varsFile, "utf8")); } catch {}
  const v = { ...cur, ...patch };
  const tmp = `${varsFile}.${process.pid}.tmp`;
  fs.mkdirSync(path.dirname(varsFile), { recursive: true });
  fs.writeFileSync(tmp, JSON.stringify(v));
  fs.renameSync(tmp, varsFile);
}

/** Matnlarga dastlab yozilgan ofis telefoni — admin’dagi raqam boshqacha bo‘lsa, shu o‘rniga qo‘yiladi */
const DEFAULT_PHONE = "+998 78 113 43 49";

const fmtNum = (x: number, lang: string) => String(Math.round(x * 10) / 10).replace(".", lang === "en" ? "." : ",");

/** Muddat yillarda: “5 yilgacha / до 5 лет / up to 5 years” — son va (rus/ingliz) so‘z shakli */
const yearsSub = (s: string, years: number, lang: string): string => {
  const y = fmtNum(years, lang), frac = !Number.isInteger(years);
  if (lang === "ru") return s.replace(/\d+(?:[.,]\d+)?\s?(?:лет|года?)(?![а-яё])/, `${y} ${years === 1 || frac ? "года" : "лет"}`);
  if (lang === "en") return s.replace(/\d+(?:[.,]\d+)?\s?years?\b/, `${y} ${years === 1 ? "year" : "years"}`);
  return s.replace(/\d+(?:[.,]\d+)?(?=\s?(?:yil|йил))/, y);
};
/** Muddat oylarda: “12 oydan 60 oygacha / от 12 до 60 месяцев / 12 to 60 months” */
const monthsSub = (s: string, min: number, max: number, lang: string): string => {
  if (lang === "ru") return s.replace(/от \d+ до \d+ месяц[а-яё]*/i, (m) => `${m[0]}т ${min} до ${max} ${max % 10 === 1 && max % 100 !== 11 ? "месяца" : "месяцев"}`);
  if (lang === "en") return s.replace(/(\d+)( to )(\d+)(?= months)/i, `${min}$2${max}`);
  return s.replace(/\d+(\s?(?:oydan|ойдан)\s?)\d+/, `${min}$1${max}`);
};

/** Admin sozlamalari qatnashgan matnlar: boshlang‘ich to‘lov foizi va lizing muddati (Lizing shartlari) */
export function applySiteVars<T>(dict: T, lang: string, v: SiteVars): T {
  const p = v.downPercent, lo = v.termMin, hi = v.termMax;
  const hasDown = p != null && Number.isFinite(p), hasTerm = !!lo && !!hi && hi >= lo;
  const phone = v.phone && v.phone !== DEFAULT_PHONE ? v.phone : null, email = v.email || null;
  if (!hasDown && !hasTerm && !phone && !email) return dict;
  const d = structuredClone(dict) as Any;
  // Ofis telefoni va email (admin → Kompaniya va aloqa): matnlar ichidagi raqam va email o‘rniga
  if (phone || email) {
    const walk = (x: Any): Any => {
      if (typeof x === "string") {
        let s = phone ? x.split(DEFAULT_PHONE).join(phone) : x;
        if (email) s = s.replace(/(email:\s*)\[TO‘LDIRING\]/gi, `$1${email}`);
        return s;
      }
      if (Array.isArray(x)) return x.map(walk);
      if (x && typeof x === "object") { for (const k of Object.keys(x)) x[k] = walk(x[k]); return x; }
      return x;
    };
    walk(d);
  }
  if (hasDown) {
    const n = fmtNum(p!, lang);
    const sub = (s: unknown) => (typeof s === "string" ? s.replace(/\d+(?:[.,]\d+)?(?=\s?%)/, n) : s);
    if (d.hero) d.hero.lead = sub(d.hero.lead);
    if (d.benefits?.items?.[0]) d.benefits.items[0].t = sub(d.benefits.items[0].t);
    if (d.conditions?.values) d.conditions.values.down = sub(d.conditions.values.down);
    for (const it of d.faq?.items ?? []) if (/boshlang|бошланғич|первонач|down payment/i.test(it?.q ?? "")) it.a = sub(it.a);
  }
  if (hasTerm) {
    const Y = (s: unknown) => (typeof s === "string" ? yearsSub(s, hi! / 12, lang) : s);
    const M = (s: unknown) => (typeof s === "string" ? monthsSub(s, lo!, hi!, lang) : s);
    if (d.meta) d.meta.homeDesc = Y(d.meta.homeDesc);
    if (d.hero) d.hero.title = Y(d.hero.title);
    if (d.benefits?.items?.[1]) { d.benefits.items[1].t = Y(d.benefits.items[1].t); d.benefits.items[1].d = M(d.benefits.items[1].d); }
    if (Array.isArray(d.promo?.conditions)) d.promo.conditions = d.promo.conditions.map((c: unknown) => (typeof c === "string" && /muddat|муддат|срок|term/i.test(c) ? Y(c) : c));
    if (d.conditions?.values) d.conditions.values.term = M(d.conditions.values.term);
    for (const it of d.faq?.items ?? []) if (/muddat|муддат|срок|lease terms|term/i.test(it?.q ?? "")) it.a = Y(M(it.a));
  }
  return d as T;
}
