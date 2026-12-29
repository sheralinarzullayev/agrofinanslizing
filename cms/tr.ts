// Bir joyda 4 tilda tahrirlash: har bir matn maydoni — { uz, oz, ru, en } guruhi (admin’da yonma-yon).
// Saytga chiqadigan shakl avvalgi `locale: "all"` natijasi bilan bir xil: { uz: "...", oz: "...", ru: "...", en: "..." }.
//
// ЎЗ (kirill) avtomatik: saqlashda ЎЗ bo‘sh bo‘lsa yoki O‘Z o‘zgarib ЎЗ o‘zgartirilmagan bo‘lsa,
// ЎЗ O‘Z (lotin) matnidan o‘giriladi. ЎЗ ni qo‘lda tahrirlasangiz (O‘Z bilan bir vaqtda yoki alohida) — saqlanadi.
import { cleanFor } from "./spell";
import type { CollectionBeforeChangeHook, Field, GlobalBeforeChangeHook } from "payload";

export const TR_LOCALES = ["uz", "oz", "ru", "en"] as const;
export type TrLocale = (typeof TR_LOCALES)[number];
type Kind = "text" | "textarea" | "richText";
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const SHORT: Record<TrLocale, string> = { uz: "O‘Z", oz: "ЎЗ (avto)", ru: "РУ", en: "EN" };
const LONG: Record<TrLocale, string> = { uz: "O‘Z — o‘zbekcha (lotin)", oz: "ЎЗ — ўзбекча (кирилл, avtomatik)", ru: "РУ — русский", en: "EN — English" };
const OZ_HINT = "Bo‘sh qolsa — O‘Z dan avtomatik";

const requiredUz = (v: unknown) => (typeof v === "string" && v.trim() !== "") || "O‘Z (lotin) matni majburiy";

/** 4 tilli maydon (guruh). `name` va saytdagi shakl o‘zgarmaydi. */
export function tr(name: string, label: string, opts: { type?: Kind; required?: boolean; maxLength?: number; description?: string } = {}): Field {
  const type = opts.type ?? "text";
  const width = type === "text" ? "25%" : type === "textarea" ? "50%" : undefined;
  const sub = (l: TrLocale): Field =>
    ({
      name: l,
      type,
      label: type === "text" ? SHORT[l] : LONG[l],
      ...(opts.maxLength && type !== "richText" ? { maxLength: opts.maxLength } : {}),
      ...(opts.required && l === "uz" && type !== "richText" ? { validate: requiredUz } : {}),
      admin: {
        ...(width ? { width } : {}),
        ...(l === "oz" && type !== "richText" ? { placeholder: OZ_HINT } : {}),
      },
    }) as Field;
  const subs = TR_LOCALES.map(sub);
  return {
    name,
    type: "group",
    label: opts.required ? `${label} *` : label,
    admin: { hideGutter: true, ...(opts.description ? { description: opts.description } : {}) },
    fields: type === "richText" ? subs : [{ type: "row", fields: subs }],
  } as Field;
}

// ---------- Lotin → kirill (o‘zbek) ----------

const SINGLE: Record<string, string> = {
  a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о",
  p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з",
};
const VOWELS = new Set("aeiouAEIOU");
const APOS = "‘’ʻʼ'`";
const isUpper = (c: string) => c !== c.toLowerCase();

// Brend va model nomlari, qisqartmalar — lotinda qoladi
const KEEP_WORDS = new Set(
  ("byd qin song plus ev changan benben star chery arrizo honda kaiyi leapmotor volkswagen xpeng id pro pure crozz " +
    "tesla geely zeekr seo gtm pdf telegram google instagram facebook youtube whatsapp openinfo email").split(" "),
);
// Faqat katta harfda bo‘lsa lotinda qoladi (suv, ip — o‘zbekcha so‘zlar)
const KEEP_CAPS = new Set(["SUV", "IP", "ID", "EV"]);
// Rus tilidan o‘zlashgan so‘zlar: lotin o‘zak → kirill o‘zak (qolgan qo‘shimcha odatdagidek o‘giriladi)
const STEMS: [string, string][] = [
  ["aksiya", "акция"], ["litsenziya", "лицензия"], ["navigatsiya", "навигация"], ["sikl", "цикл"], ["filtr", "фильтр"],
  ["yandex", "яндекс"], ["incoterms", "инкотермс"],
];

/** Bitta so‘zni o‘girish (faqat lotin harflari va apostroflar) */
function word(w: string): string {
  if (KEEP_WORDS.has(w.toLowerCase()) || KEEP_CAPS.has(w)) return w;
  const low = w.toLowerCase();
  for (const [lat, cyr] of STEMS)
    if (low.startsWith(lat)) {
      const head = w.length > 1 && w === w.toUpperCase() ? cyr.toUpperCase() : isUpper(w[0]) ? cyr[0].toUpperCase() + cyr.slice(1) : cyr;
      return head + word(w.slice(lat.length));
    }
  // Chet so‘zlar (c, w, raqam yoki boshqa yozuv) — o‘zgarishsiz: BYD, Volkswagen, C11, e:NS1
  if (/[cwCW0-9]/.test(w.replace(/ch/gi, ""))) return w;
  const allCaps = w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w);
  let out = "";
  for (let i = 0; i < w.length; i++) {
    const c = w[i];
    const lc = c.toLowerCase();
    const n = w[i + 1] ?? "";
    const ln = n.toLowerCase();
    const up = isUpper(c);
    const put = (s: string) => { out += up ? (allCaps ? s.toUpperCase() : s[0].toUpperCase() + s.slice(1)) : s; };
    if ((lc === "o" || lc === "g") && n && APOS.includes(n)) { put(lc === "o" ? "ў" : "ғ"); i++; continue; }
    if (lc === "t" && ln === "s" && w.slice(i + 2, i + 5).toLowerCase() === "iya") { put("ц"); i++; continue; }
    if (lc === "s" && ln === "h") { put("ш"); i++; continue; }
    if (lc === "c" && ln === "h") { put("ч"); i++; continue; }
    // yo‘l, yo‘q: y + o‘ → йў (ё emas)
    if (lc === "y" && "oaue".includes(ln) && ln && !(ln === "o" && APOS.includes(w[i + 2] ?? ""))) { put({ o: "ё", a: "я", u: "ю", e: "е" }[ln]!); i++; continue; }
    if (lc === "e") { const prev = w[i - 1]; put(!prev || VOWELS.has(prev) || APOS.includes(prev) ? "э" : "е"); continue; }
    if (APOS.includes(c)) { out += "ъ"; continue; }
    if (SINGLE[lc]) { put(SINGLE[lc]); continue; }
    out += c;
  }
  return out;
}

// O‘girilmaydigan bo‘laklar: {o‘zgaruvchi}, [TO‘LDIRING …] belgilari, havolalar, email
const KEEP =
  /(\{[^}]*\}|\b(?:TO‘LDIRING|TO'LDIRING|TASDIQLANG|FOTO|YUKLANG)\b|(?:Agro\s+Finans|Paxta)\s+Lizing|\]\([^)]*\)|https?:\/\/\S+|www\.\S+|[\w.+-]+@[\w-]+\.[\w.]+|\b[\w-]+\.(?:uz|ru|com|org|net)\b(?:\/\S*)?)/g;

/** O‘zbek lotin matnini kirillga o‘girish */
export function latinToCyrillic(s: string): string {
  if (!s) return s;
  return s
    .split(KEEP)
    // kirillda yil defissiz: 2026-yil → 2026 йил (2026-yilgi → 2026 йилги)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/(\d)-(yil)/gi, "$1 $2")))
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/[A-Za-z][A-Za-z0-9‘’ʻʼ'`]*/g, (m) => {
      // Telegram’da → Telegram’да; AJ’dagi → АЖдаги
      const sep = /^([A-Za-z0-9]+)[’']([a-z‘’ʻʼ'`]+)$/.exec(m);
      if (sep && !/[oOgG]$/.test(sep[1])) {
        if (KEEP_WORDS.has(sep[1].toLowerCase())) return sep[1] + "’" + word(sep[2]);
        if (sep[1].length > 1 && sep[1] === sep[1].toUpperCase()) return word(sep[1]) + word(sep[2]);
      }
      // so‘z oxiridagi apostrof — tirnoq, o‘girilmaydi
      const tail = /[‘’ʻʼ'`]+$/.exec(m)?.[0] ?? "";
      const core = tail && !/[oOgG]$/.test(m.slice(0, -tail.length)) ? m.slice(0, -tail.length) : m;
      return word(core) + m.slice(core.length);
    })))
    .join("");
}

/** Matn yoki Lexical (rich text) qiymatini o‘girish */
function translitValue(v: Any): Any {
  if (typeof v === "string") return latinToCyrillic(v);
  if (v && typeof v === "object") {
    const walk = (n: Any): Any => {
      if (Array.isArray(n)) return n.map(walk);
      if (n && typeof n === "object") {
        const o: Any = {};
        for (const [k, x] of Object.entries(n)) o[k] = k === "text" && n.type === "text" && typeof x === "string" ? latinToCyrillic(x) : walk(x);
        return o;
      }
      return n;
    };
    return walk(v);
  }
  return v;
}

// ---------- ЎЗ ni avtomatik to‘ldirish ----------

const isObj = (v: unknown): v is Record<string, Any> => !!v && typeof v === "object" && !Array.isArray(v);
const isTr = (v: unknown): v is Record<string, Any> =>
  isObj(v) && "uz" in v && Object.keys(v).every((k) => (TR_LOCALES as readonly string[]).includes(k));

function lexText(n: Any): string {
  if (Array.isArray(n)) return n.map(lexText).join("");
  if (isObj(n)) return (typeof n.text === "string" ? n.text : "") + lexText(n.children ?? n.root ?? []);
  return "";
}
const isEmpty = (v: Any) => v == null || (typeof v === "string" ? v.trim() === "" : isObj(v) ? lexText(v).trim() === "" : false);
const same = (a: Any, b: Any) => (isEmpty(a) && isEmpty(b)) || JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function applyOz(g: Record<string, Any>, o: Any) {
  if (!("uz" in g)) return;
  // Imlo: o‘/g‘ va tutuq belgisi, so‘z ichidagi aralash lotin-kirill harflar (cms/spell.ts)
  for (const k of TR_LOCALES) if (k in g && g[k] != null) g[k] = cleanFor(k)(g[k]);
  const uzChanged = !same(g.uz, o?.uz);
  const ozChanged = "oz" in g && !same(g.oz, o?.oz);
  if (isEmpty(g.oz) || (uzChanged && !ozChanged)) g.oz = isEmpty(g.uz) ? (typeof g.uz === "string" ? "" : null) : translitValue(g.uz);
}

function walk(data: Any, orig: Any) {
  if (isTr(data)) return applyOz(data, orig);
  if (Array.isArray(data)) {
    data.forEach((item, i) => {
      const o = Array.isArray(orig) ? (isObj(item) && item.id != null ? orig.find((x: Any) => x?.id === item.id) : orig[i]) : undefined;
      walk(item, o);
    });
    return;
  }
  if (isObj(data)) for (const [k, v] of Object.entries(data)) if (k !== "root") walk(v, isObj(orig) ? orig[k] : undefined);
}

/** Barcha 4 tilli maydonlarda ЎЗ ni yangilash (seed/migratsiyada context.skipAutoOz bilan o‘chiriladi) */
export function fillOz(data: Any, original: Any) {
  walk(data, original);
  return data;
}

export const autoOzCollection: CollectionBeforeChangeHook = ({ data, originalDoc, context }) =>
  context?.skipAutoOz ? data : fillOz(data, originalDoc);
export const autoOzGlobal: GlobalBeforeChangeHook = ({ data, originalDoc, context }) =>
  context?.skipAutoOz ? data : fillOz(data, originalDoc);

/** useAsTitle uchun: ro‘yxatda ko‘rinadigan nom (O‘Z sarlavhadan) */
export const titleAdminField: Field = {
  name: "titleAdmin",
  type: "text",
  label: "Ro‘yxatdagi nomi",
  admin: { readOnly: true, position: "sidebar", description: "O‘Z sarlavhadan avtomatik" },
};
export const setTitleAdmin: CollectionBeforeChangeHook = ({ data }) => {
  const t = data?.title?.uz;
  if (typeof t === "string" && t.trim()) data.titleAdmin = t.trim();
  return data;
};

export const TR_DESCRIPTION =
  "Har bir matn 4 tilda yonma-yon: O‘Z, ЎЗ, РУ, EN. ЎЗ (kirill) O‘Z dan avtomatik yoziladi — bo‘sh qoldiring yoki O‘Z ni o‘zgartiring; " +
  "ЎЗ ni o‘zingiz tahrirlasangiz, saqlanadi. Bo‘sh qolgan РУ/EN — saytda O‘Z matni ko‘rsatiladi.";
