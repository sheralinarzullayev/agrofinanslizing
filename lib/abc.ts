// Yangi o‘zbek lotin alifbosi (O‘RQ–1184, 21.10.2026; kuchga kirishi 22.04.2027):
// o‘ → ö, g‘ → ğ, sh → ş, ch → ç; tutuq belgisi (’) saqlanadi, qolgan harflar o‘zgarmaydi.
// Matnlar admin panelda va kodda eski alifboda yoziladi — saytda chiqarishda o‘giriladi (lib/alphabet.ts).
// Bu fayl sof funksiyalardan iborat: serverda ham, brauzer komponentlarida ham ishlatiladi.

/** O‘zgarmaydigan bo‘laklar: {o‘zgaruvchi}, belgilar, havolalar, email, domenlar, markdown havola manzili */
const KEEP =
  /(\{[^}]*\}|\b(?:TO‘LDIRING|TO'LDIRING|TASDIQLANG|FOTO YUKLANG)\b|\]\([^)]*\)|https?:\/\/\S+|www\.\S+|[\w.+-]+@[\w-]+\.[\w.]+|\b[\w-]+\.(?:uz|ru|com|org|net)\b(?:\/\S*)?)/g;

/** Chet tilidagi nomlar (brendlar, xizmatlar) — asl yozilishida qoladi */
const KEEP_WORDS = new Set(
  ("chery changan chevrolet porsche mitsubishi shacman shell cashback push flash dashboard touch tech " +
    "telegram whatsapp youtube google yandex instagram facebook openinfo email pdf seo gtm").split(" "),
);

const APOS = "‘ʻ'`’";
const WORD = new RegExp(`[A-Za-z][A-Za-z0-9${APOS}]*`, "g");
const O_G = new RegExp(`([OoGg])[${APOS}]`, "g");

function word(w: string): string {
  // So‘z oxiridagi apostrof — tirnoq bo‘lishi mumkin: alohida qaraladi
  const tail = /[‘ʻ'`’]+$/.exec(w)?.[0] ?? "";
  const core = tail ? w.slice(0, -tail.length) : w;
  if (KEEP_WORDS.has(core.toLowerCase().replace(/[‘ʻ'`’].*$/, ""))) return w;
  const out = core
    .replace(O_G, (_, c: string) => ({ O: "Ö", o: "ö", G: "Ğ", g: "ğ" })[c]!)
    .replace(/S[Hh]|sh/g, (m) => (m[0] === "S" ? "Ş" : "ş"))
    .replace(/C[Hh]|ch/g, (m) => (m[0] === "C" ? "Ç" : "ç"));
  // “O‘” so‘z oxirida (masalan, “BO‘”) — apostrof o‘zakka tegishli
  if (tail && /[OoGg]$/.test(core) && tail[0] !== "’") {
    const c = core.slice(-1);
    return out.slice(0, -1) + ({ O: "Ö", o: "ö", G: "Ğ", g: "ğ" })[c]! + tail.slice(1);
  }
  return out + tail;
}

/** Eski lotin yozuvidagi o‘zbekcha matnni yangi alifboga o‘girish */
export function toNewAbc(s: string): string {
  if (!s) return s;
  return s
    .split(KEEP)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(WORD, word)))
    .join("");
}

/** Kalitlar: qiymati identifikator bo‘lgan maydonlar o‘girilmaydi */
const SKIP_KEYS = new Set(["id", "date", "slug", "url", "href", "src", "filename", "mimeType"]);

/** Lug‘at kabi ichma-ich obyektdagi barcha matnlarni o‘girish (kalitlar va identifikatorlar o‘zgarmaydi) */
export function deepNewAbc<T>(v: T, key?: string): T {
  if (typeof v === "string") return (key && SKIP_KEYS.has(key) ? v : toNewAbc(v)) as T;
  if (Array.isArray(v)) return v.map((x) => deepNewAbc(x, key)) as T;
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = SKIP_KEYS.has(k) ? x : deepNewAbc(x, k);
    return o as T;
  }
  return v;
}

/** Lexical rich text: faqat matn tugunlari (“text”) o‘giriladi, havolalar va sozlamalar o‘zgarmaydi */
export function richNewAbc<T>(v: T): T {
  if (Array.isArray(v)) return v.map(richNewAbc) as T;
  if (v && typeof v === "object") {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === "text" && typeof x === "string" ? toNewAbc(x) : richNewAbc(x);
    return o as T;
  }
  return v;
}
