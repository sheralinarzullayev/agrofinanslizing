// Eski WordPress saytdan ko‘chirish: aksiyadorlar bo‘limlari matni va hujjatlar (PDF/Word/Excel).
//   npm run import-legacy                                  → faqat bo‘limlar matni
//   LEGACY_DOCS_DIR=/yo‘l/documents npm run import-legacy  → + hujjat fayllari
// Manba: content/legacy/documents.json va sections.json (eski saytning WordPress eksportidan tayyorlangan).
// Qayta ishga tushirish xavfsiz: mavjud yozuvlar takrorlanmaydi, admin paneldagi tahrirlar ustidan yozilmaydi.
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "@payload-config";

type Doc = {
  oldPath: string; section: string; docType: string; year: number; publishedAt: string;
  title: { uz: string; oz?: string }; dateSource: string;
};
type Lex = { root: { children: unknown[] } };

const root = process.cwd();
const docs = JSON.parse(readFileSync(path.join(root, "content/legacy/documents.json"), "utf8")) as Doc[];
const sections = JSON.parse(readFileSync(path.join(root, "content/legacy/sections.json"), "utf8")) as Record<string, Partial<Record<"uz" | "oz" | "ru" | "en", Lex>>>;
const dir = process.env.LEGACY_DOCS_DIR;

const payload = await getPayload({ config });
const empty = (b: unknown) => !(b as Lex | null)?.root?.children?.length;

// 1. Bo‘limlar matni (bo‘sh bo‘lsa yoki yozuv yo‘q bo‘lsa)
for (const [section, body] of Object.entries(sections)) {
  const find = async () => (await payload.find({ collection: "shareholder-pages", where: { section: { equals: section } }, locale: "all", limit: 1 })).docs[0] as { id: number; body?: Record<string, unknown> } | undefined;
  let cur = await find();
  if (!cur) {
    await payload.create({ collection: "shareholder-pages", locale: "uz", data: { section: section as never } });
    cur = (await find())!;
  }
  for (const [locale, value] of Object.entries(body)) {
    if (!empty(cur.body?.[locale])) { console.log(`= ${section} (${locale}): matn bor, o‘zgartirilmadi`); continue; }
    await payload.update({ collection: "shareholder-pages", id: cur.id, locale: locale as "uz", data: { body: value as never } });
    console.log(`+ ${section} (${locale})`);
  }
}

// 2. Hujjatlar
if (!dir) {
  console.log("\nLEGACY_DOCS_DIR berilmagan — hujjat fayllari import qilinmadi.");
  process.exit(0);
}

const norm = (s: string) => s.normalize("NFC").toLowerCase();
const files = new Map<string, string>(); // normallashgan nom -> to‘liq yo‘l
const walk = (d: string) => {
  for (const n of readdirSync(d)) {
    const p = path.join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else files.set(norm(n), p);
  }
};
walk(dir);
const findFile = (oldPath: string) => {
  const base = norm(path.basename(oldPath));
  if (files.has(base)) return files.get(base)!;
  // kengaytmasiz havolalar (/documents/58284) — shu nomli har qanday fayl
  for (const [n, p] of files) if (n.replace(/\.[a-z0-9]+$/, "") === base) return p;
  return null;
};
const MIME: Record<string, string> = {
  pdf: "application/pdf", doc: "application/msword", xls: "application/vnd.ms-excel",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const missing: string[] = [];
let createdFiles = 0, createdDocs = 0;
const fileIds = new Map<string, number>();
for (const d of docs) {
  let fileId = fileIds.get(d.oldPath);
  if (!fileId) {
    const ex = await payload.find({ collection: "files", where: { legacyPath: { equals: d.oldPath } }, limit: 1 });
    if (ex.docs[0]) fileId = ex.docs[0].id as number;
  }
  if (!fileId) {
    const p = findFile(d.oldPath);
    if (!p) { missing.push(d.oldPath); continue; }
    const ext = (path.extname(p).slice(1) || "pdf").toLowerCase();
    if (!MIME[ext]) { missing.push(`${d.oldPath} (tur: ${ext})`); continue; }
    const data = readFileSync(p);
    // Nomlash standarti: YYYY-turi-sana.ext (Payload takrorlansa -1, -2 qo‘shadi)
    const name = `${d.year}-${d.docType}-${d.publishedAt.replace(/-/g, "")}.${ext}`;
    const f = await payload.create({
      collection: "files", data: { legacyPath: d.oldPath },
      file: { data, mimetype: MIME[ext], name, size: data.length },
    });
    fileId = f.id as number;
    createdFiles++;
  }
  fileIds.set(d.oldPath, fileId);

  const dup = await payload.find({ collection: "documents", where: { and: [{ file: { equals: fileId } }, { section: { equals: d.section } }] }, limit: 1 });
  if (dup.docs[0]) continue;
  const doc = await payload.create({
    collection: "documents", locale: "uz",
    data: { title: d.title.uz, section: d.section as never, docType: d.docType as never, year: d.year, publishedAt: d.publishedAt, file: fileId },
  });
  if (d.title.oz) await payload.update({ collection: "documents", id: doc.id, locale: "oz" as never, data: { title: d.title.oz } });
  createdDocs++;
}

console.log(`\nFayllar: +${createdFiles}, hujjatlar: +${createdDocs}, jami manifestda: ${docs.length}`);
if (missing.length) console.log(`Topilmadi (${missing.length}):\n  ${[...new Set(missing)].join("\n  ")}`);
process.exit(0);
