import type { Dict, Locale } from "@/lib/i18n";
import type { ShDoc } from "@/lib/cms";
import { docTitleOf } from "@/lib/sh-view";
import { abcText } from "@/lib/alphabet";
export { docTitleOf };

/** Hujjat ko‘rinishi (server va client komponentlar uchun oddiy obyekt) */
export type DocView = {
  id: string; title: string; url: string; filename: string; section: string; sectionLabel: string;
  docType: string; typeLabel: string; year: number; periodLabel: string | null; date: string; sizeLabel: string | null;
  /** Tashqi sahifa (openinfo.uz) — PDF o‘rniga shu havola ochiladi */
  external: { url: string; label: string } | null;
  /** Oxirgi 30 kunda e’lon qilingan bo‘lsa — “Yangi” belgisi matni */
  newLabel: string | null;
};

/** Hujjat “yangi” hisoblanadigan muddat (kun) */
export const NEW_DAYS = 30;
export const isRecent = (iso: string, now = Date.now()) => !!iso && now - Date.parse(`${iso}T00:00:00Z`) < NEW_DAYS * 86_400_000;

// openinfo.uz tillari: uz, ru, en (kirill o‘zbekcha yo‘q — uz)
const OI_LANG: Record<Locale, string> = { uz: "uz", oz: "uz", ru: "ru", en: "en" };
const OI_LABEL: Record<Locale, string> = { uz: "openinfo.uz’da ko‘rish", oz: "openinfo.uz’да кўриш", ru: "Смотреть на openinfo.uz", en: "View on openinfo.uz" };
const externalOf = (url: string, l: Locale) => {
  const m = /^https:\/\/openinfo\.uz\/(uz|ru|en|oz)(\/.*)$/.exec(url);
  return { url: m ? `https://openinfo.uz/${OI_LANG[l]}${m[2]}` : url, label: m ? abcText(OI_LABEL[l], l) : url.replace(/^https:\/\/(www\.)?([^/]+).*$/, "$2") };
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
    external: doc.external ? externalOf(doc.external, l) : null,
    newLabel: isRecent(doc.publishedAt) ? d.sh.whatsNew.badge : null,
  };
}
