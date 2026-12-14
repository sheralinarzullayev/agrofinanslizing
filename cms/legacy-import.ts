// Eski WordPress saytdan ko‘chirish: aksiyadorlar bo‘limlari matni va hujjatlar (PDF/Word/Excel).
// Manba: content/legacy/*.json (eski saytning WordPress eksportidan tayyorlangan).
// Qayta ishga tushirish xavfsiz: mavjud yozuvlar takrorlanmaydi, admin paneldagi tahrirlar ustidan yozilmaydi.
// Ishlatiladi: scripts/import-legacy.ts (CLI) va /api/legacy-import (hostingda, administrator uchun).
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import type { Payload } from "payload";
import docsJson from "../content/legacy/documents.json";
import sectionsJson from "../content/legacy/sections.json";

type Doc = { oldPath: string; section: string; docType: string; year: number; publishedAt: string; title: { uz: string; oz?: string } };
type Lex = { root: { children: unknown[] } };
const docs = docsJson as Doc[];
const sections = sectionsJson as unknown as Record<string, Partial<Record<"uz" | "oz" | "ru" | "en", Lex>>>;

const MIME: Record<string, string> = {
  pdf: "application/pdf", doc: "application/msword", xls: "application/vnd.ms-excel",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
const empty = (b: unknown) => !(b as Lex | null)?.root?.children?.length;
const norm = (s: string) => s.normalize("NFC").toLowerCase();

export type LegacyReport = { sections: string[]; files: number; documents: number; total: number; missing: string[]; errors: string[] };

export async function importLegacy(payload: Payload, docsDir?: string): Promise<LegacyReport> {
  const report: LegacyReport = { sections: [], files: 0, documents: 0, total: docs.length, missing: [], errors: [] };

  // 1. Bo‘limlar matni (bo‘sh bo‘lsa yoki yozuv yo‘q bo‘lsa)
  for (const [section, body] of Object.entries(sections)) {
    const find = async () => (await payload.find({ collection: "shareholder-pages", where: { section: { equals: section } }, locale: "all", limit: 1 })).docs[0] as { id: number; body?: Record<string, unknown> } | undefined;
    let cur = await find();
    if (!cur) {
      await payload.create({ collection: "shareholder-pages", locale: "uz", data: { section: section as never } });
      cur = (await find())!;
    }
    for (const [locale, value] of Object.entries(body)) {
      if (!empty(cur.body?.[locale])) continue;
      await payload.update({ collection: "shareholder-pages", id: cur.id, locale: locale as "uz", data: { body: value as never } });
      report.sections.push(`${section} (${locale})`);
    }
  }
  if (!docsDir) return report;

  // 2. Hujjat fayllari
  const files = new Map<string, string>(); // normallashgan nom -> to‘liq yo‘l
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      const p = path.join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else files.set(norm(n), p);
    }
  };
  walk(docsDir);
  const findFile = (oldPath: string) => {
    const base = norm(path.basename(oldPath));
    if (files.has(base)) return files.get(base)!;
    for (const [n, p] of files) if (n.replace(/\.[a-z0-9]+$/, "") === base) return p; // kengaytmasiz havolalar
    return null;
  };

  const fileIds = new Map<string, number>();
  for (const d of docs) {
    try {
      let fileId = fileIds.get(d.oldPath);
      if (!fileId) {
        const ex = await payload.find({ collection: "files", where: { legacyPath: { equals: d.oldPath } }, limit: 1 });
        if (ex.docs[0]) fileId = ex.docs[0].id as number;
      }
      if (!fileId) {
        const p = findFile(d.oldPath);
        const ext = p ? (path.extname(p).slice(1) || "pdf").toLowerCase() : "";
        if (!p || !MIME[ext]) { if (!report.missing.includes(d.oldPath)) report.missing.push(d.oldPath); continue; }
        const data = readFileSync(p);
        // Nomlash standarti: YYYY-turi-sana.ext (Payload takrorlansa -1, -2 qo‘shadi)
        const name = `${d.year}-${d.docType}-${d.publishedAt.replace(/-/g, "")}.${ext}`;
        const f = await payload.create({ collection: "files", data: { legacyPath: d.oldPath }, file: { data, mimetype: MIME[ext], name, size: data.length } });
        fileId = f.id as number;
        report.files++;
      }
      fileIds.set(d.oldPath, fileId);

      const dup = await payload.find({ collection: "documents", where: { and: [{ file: { equals: fileId } }, { section: { equals: d.section } }] }, limit: 1 });
      if (dup.docs[0]) continue;
      const doc = await payload.create({
        collection: "documents", locale: "uz",
        data: { title: d.title.uz, section: d.section as never, docType: d.docType as never, year: d.year, publishedAt: d.publishedAt, file: fileId },
      });
      if (d.title.oz) await payload.update({ collection: "documents", id: doc.id, locale: "oz" as never, data: { title: d.title.oz } });
      report.documents++;
    } catch (e) {
      report.errors.push(`${d.oldPath}: ${(e as Error).message}`);
    }
  }
  return report;
}

export function formatReport(r: LegacyReport): string {
  return [
    `Bo‘limlar matni: ${r.sections.length ? r.sections.join(", ") : "o‘zgarish yo‘q (allaqachon bor)"}`,
    `Yangi fayllar: ${r.files}`,
    `Yangi hujjat yozuvlari: ${r.documents} (ro‘yxatda jami: ${r.total})`,
    r.missing.length ? `\nTopilmadi (${r.missing.length}):\n  ${r.missing.join("\n  ")}` : "\nBarcha fayllar topildi.",
    r.errors.length ? `\nXatolar (${r.errors.length}):\n  ${r.errors.join("\n  ")}` : "",
  ].join("\n");
}
