// Admin’da saqlashda matnni tozalash (cms/tr.ts → applyOz):
//  • O‘Z (lotin): o' g' o` gʻ → o‘ g‘ (U+2018); harflar orasidagi ' ` ʼ ‘ (tutuq belgisi) → ’ (U+2019)
//  • Bitta so‘z ichida lotin va kirill harflari aralashsa (masalan, “Тoshkent”: kirill Т + lotin), ko‘rinishi bir xil
//    harflar so‘zning asosiy yozuviga almashtiriladi. O‘Z/EN — lotinga, ЎЗ/РУ — kirillga.
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const CYR2LAT: Record<string, string> = { а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", А: "A", В: "B", Е: "E", К: "K", М: "M", Н: "H", О: "O", Р: "P", С: "C", Т: "T", Х: "X" };
const LAT2CYR: Record<string, string> = Object.fromEntries(Object.entries(CYR2LAT).map(([c, l]) => [l, c]));
const CYR = /[\u0400-\u04FF]/, LAT = /[A-Za-z]/;

function fixWord(w: string, target: "lat" | "cyr") {
  if (!CYR.test(w) || !LAT.test(w)) return w;
  const map = target === "lat" ? CYR2LAT : LAT2CYR;
  const out = [...w].map((ch) => map[ch] ?? ch).join("");
  // Almashtirgandan keyin ham aralash bo‘lsa (o‘xshashi yo‘q harf bor) — tegmaymiz
  return CYR.test(out) && LAT.test(out) ? w : out;
}
const fixMixed = (s: string, target: "lat" | "cyr") => s.replace(/[\p{L}\u2018\u2019]+/gu, (w) => fixWord(w, target));

/** O‘zbek lotin matni: o‘/g‘ va tutuq belgisini to‘g‘ri belgiga keltirish */
export function fixUzLatin(s: string): string {
  // Havola va email manzillariga tegilmaydi
  return s.split(/(https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+)/).map((part, i) => (i % 2 ? part : fixUzPart(part))).join("");
}
function fixUzPart(s: string): string {
  return fixMixed(s, "lat")
    .replace(/(?<=\p{L}|^|[\s(«“"'`\u02BB\u02BC\u00B4\u2018\u2019-])([oOgG])['`\u02BB\u02BC\u2019\u00B4\u2018](?=\p{L})/gu, "$1\u2018")
    .replace(/(?<=\p{L}|[\u2018\u2019])([gG])['`\u02BB\u02BC\u2019\u00B4](?=$|[\s.,;:!?)»”"-])/gu, "$1\u2018")
    .replace(/(?<=\p{L})['`\u02BC\u00B4\u2018](?=\p{L})/gu, (m, off: number, str: string) => (/[oOgG]/.test(str[off - 1]) ? m : "\u2019"));
}

/** Satr yoki Lexical rich text ichidagi barcha matnlarga funksiyani qo‘llash */
export function mapText(v: Any, fn: (s: string) => string): Any {
  if (typeof v === "string") return fn(v);
  if (Array.isArray(v)) return v.map((x) => mapText(x, fn));
  if (v && typeof v === "object") {
    const o: Any = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === "text" && typeof x === "string" ? fn(x) : k === "url" || k === "type" || k === "format" ? x : mapText(x, fn);
    return o;
  }
  return v;
}

export const cleanFor = (locale: string) => (v: Any) =>
  locale === "uz" ? mapText(v, fixUzLatin) : locale === "en" ? mapText(v, (s) => fixMixed(s, "lat")) : mapText(v, (s) => fixMixed(s, "cyr"));
