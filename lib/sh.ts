import type { Dict, Locale } from "@/lib/i18n";
import type { ShDoc } from "@/lib/cms";
import { docTitleOf } from "@/lib/sh-view";
export { docTitleOf };

/** Hujjat ko‘rinishi (server va client komponentlar uchun oddiy obyekt) */
export type DocView = {
  id: string; title: string; url: string; filename: string; section: string; sectionLabel: string;
  docType: string; typeLabel: string; year: number; periodLabel: string | null; date: string; sizeLabel: string | null;
};

const ddmmyyyy = (iso: string) => (iso ? iso.split("-").reverse().join(".") : "");
const size = (b: number | null, d: Dict) => (b == null ? null : b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace(".", ",")} ${d.sh.mb}` : `${Math.max(1, Math.round(b / 1024))} ${d.sh.kb}`);

export function docView(doc: ShDoc, l: Locale, d: Dict): DocView {
  const sec = (d.sh.sections as Record<string, { t: string }>)[doc.section];
  return {
    id: doc.id, title: docTitleOf(doc, l), url: doc.url, filename: doc.filename,
    section: doc.section, sectionLabel: sec?.t ?? doc.section,
    docType: doc.docType, typeLabel: (d.sh.types as Record<string, string>)[doc.docType] ?? doc.docType,
    year: doc.year, periodLabel: doc.period ? (d.sh.periods as Record<string, string>)[doc.period] ?? null : null,
    date: ddmmyyyy(doc.publishedAt), sizeLabel: size(doc.size, d),
  };
}
