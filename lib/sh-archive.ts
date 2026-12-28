// Aksiyadorlar hujjatlari: yil bo‘yicha ZIP arxiv (PDF fayllar + barcha hujjatlar ro‘yxati, openinfo.uz havolalari bilan).
import path from "node:path";
import type { Dict, Locale } from "@/lib/i18n";
import { htmlLang } from "@/lib/i18n";
import type { ShDoc } from "@/lib/cms";
import { docView } from "@/lib/sh";
import { SECTION_SLUGS } from "@/lib/sh-meta";
import { mediaDir } from "@/cms/media-dir";
import { plural } from "@/lib/plural";
import { safeName, type ZipEntry } from "@/lib/zip";

export type YearSummary = { year: number; docs: number; files: number; bytes: number };

/** Yillar (yangidan eskiga): hujjatlar soni, PDF fayllar soni va umumiy hajmi */
export function archiveYears(docs: ShDoc[]): YearSummary[] {
  const m = new Map<number, YearSummary>();
  for (const x of docs) {
    const s = m.get(x.year) ?? { year: x.year, docs: 0, files: 0, bytes: 0 };
    s.docs++;
    if (!x.external && x.filename) { s.files++; s.bytes += x.size ?? 0; }
    m.set(x.year, s);
  }
  return [...m.values()].sort((a, b) => b.year - a.year);
}

export const archiveHref = (l: Locale, year: number) => `/${l}/aksiyadorlarga/hujjatlar/arxiv/${year}.zip`;
export const archiveFilename = (l: Locale, year: number) => `agro-finans-lizing-${year}-${l}.zip`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** ZIP elementlari: bo‘lim papkalari ichida PDF fayllar va bosh papkada ro‘yxat (HTML) */
export function archiveEntries(all: ShDoc[], year: number, l: Locale, d: Dict, siteUrl: string): ZipEntry[] {
  const t = d.sh.zip;
  const docs = all.filter((x) => x.year === year).sort((a, b) => SECTION_SLUGS.indexOf(a.section as never) - SECTION_SLUGS.indexOf(b.section as never) || a.publishedAt.localeCompare(b.publishedAt));
  const used = new Set<string>();
  const entries: ZipEntry[] = [];
  const rows: string[] = [];
  for (const x of docs) {
    const v = docView(x, l, d);
    const date = x.publishedAt ? new Date(`${x.publishedAt}T12:00:00Z`) : new Date();
    let link: string;
    if (!v.external && x.filename) {
      const ext = path.extname(x.filename) || ".pdf";
      const folder = `${String(SECTION_SLUGS.indexOf(x.section as never) + 1).padStart(2, "0")} ${safeName(v.sectionLabel, 60)}`;
      const base = `${folder}/${safeName(`${x.publishedAt} ${v.title}`)}`;
      let name = `${base}${ext}`;
      for (let k = 2; used.has(name); k++) name = `${base} (${k})${ext}`;
      used.add(name);
      entries.push({ name, date, path: path.resolve(mediaDir("files"), x.filename) });
      link = `<a href="${esc(encodeURI(name))}">${esc(t.inZip)}</a>${v.sizeLabel ? ` · ${esc(v.sizeLabel)}` : ""}`;
    } else link = v.external ? `<a href="${esc(v.external.url)}">${esc(v.external.label)}</a>` : "";
    rows.push(`<tr><td>${esc(v.date)}</td><td>${esc(v.sectionLabel)}</td><td>${esc(v.title)}${v.periodLabel ? ` <small>(${esc(v.periodLabel)})</small>` : ""}</td><td>${link}</td></tr>`);
  }
  const title = t.indexTitle.replace("{year}", String(year));
  const now = new Date();
  const html = `<!DOCTYPE html>
<html lang="${htmlLang[l]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} — Agro Finans Lizing</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:32px auto;max-width:1000px;padding:0 16px;color:#1a1a1a}h1{font-size:24px;margin:0 0 4px}p{color:#555;margin:0 0 20px}
table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #e5e5e5;padding:8px 6px;text-align:left;vertical-align:top}th{background:#f6f6f6;font-weight:600}td:first-child{white-space:nowrap}a{color:#c8102e}</style></head>
<body><h1>${esc(title)}</h1><p>“Agro Finans Lizing” AJ · ${esc(plural(t.docs, docs.length, l).replace("{n}", String(docs.length)))} · ${esc(t.generated.replace("{date}", now.toISOString().slice(0, 10).split("-").reverse().join(".")))} · <a href="${esc(siteUrl)}/${l}/aksiyadorlarga/">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a></p>
<table><thead><tr><th>${esc(t.date)}</th><th>${esc(t.section)}</th><th>${esc(t.doc)}</th><th>${esc(t.file)}</th></tr></thead><tbody>
${rows.join("\n")}
</tbody></table></body></html>
`;
  return [{ name: `${safeName(t.indexName)}.html`, date: now, data: html }, ...entries];
}
