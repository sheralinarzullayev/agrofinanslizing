// PDF ichidagi matn bo‘yicha qidiruv (hujjatlar kutubxonasi). Indeks — data/doc-text.json: fayl nomi → matn.
// Indeksni cms/doc-text-index.ts to‘ldiradi (ishga tushganda, fayl yuklanganda, openinfo sinxronlashdan keyin).
// Skanerlangan (rasm) PDF’da matn yo‘q — ular faqat nomi bo‘yicha topiladi.
import fs from "node:fs";
import path from "node:path";

export type DocTextIndex = Record<string, { size: number; text: string }>;

const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
export const DOC_TEXT_FILE = path.join(path.dirname(path.resolve(db)), "doc-text.json");

let cache: { mtime: number; data: DocTextIndex; norm: Map<string, string> } | null = null;

/** Qidiruv uchun: kichik harf, apostrof turlari bitta, bo‘shliqlar bitta */
export const normText = (s: string) => s.toLocaleLowerCase("ru").replace(/[‘’ʻʼ`´']/g, "'").replace(/ё/g, "е").replace(/\s+/g, " ");

export function readDocText(): { data: DocTextIndex; norm: Map<string, string> } {
  try {
    const mtime = fs.statSync(DOC_TEXT_FILE).mtimeMs;
    if (cache?.mtime === mtime) return cache;
    const data = JSON.parse(fs.readFileSync(DOC_TEXT_FILE, "utf8")) as DocTextIndex;
    cache = { mtime, data, norm: new Map(Object.entries(data).map(([k, v]) => [k, normText(v.text)])) };
    return cache;
  } catch {
    return { data: {}, norm: new Map() };
  }
}

export function writeDocText(data: DocTextIndex) {
  fs.mkdirSync(path.dirname(DOC_TEXT_FILE), { recursive: true });
  const tmp = `${DOC_TEXT_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, DOC_TEXT_FILE);
}

/** Fayl matnida so‘z(lar)ni qidirish: hammasi bo‘lsa — birinchisi atrofidan parcha (≈160 belgi) */
export function searchDocText(filename: string, q: string): string | null {
  const { data, norm } = readDocText();
  const n = norm.get(filename);
  if (!n) return null;
  const words = normText(q).trim().split(" ").filter((w) => w.length >= 2);
  if (!words.length || !words.every((w) => n.includes(w))) return null;
  const phrase = normText(q).trim();
  const at = n.includes(phrase) ? n.indexOf(phrase) : n.indexOf(words[0]);
  // normText uzunlikni saqlamaydi (bo‘shliqlar qisqaradi) — parcha normallashgan matndan, asl harflar bilan emas
  const orig = data[filename].text.replace(/\s+/g, " ");
  const src = orig.length === n.length ? orig : n;
  const from = Math.max(0, at - 60), to = Math.min(src.length, at + 100);
  return `${from > 0 ? "…" : ""}${src.slice(from, to).trim()}${to < src.length ? "…" : ""}`;
}
