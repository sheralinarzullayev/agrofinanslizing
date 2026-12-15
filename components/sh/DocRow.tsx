import { FileText, Download, ExternalLink } from "lucide-react";
import { TrackLink } from "@/components/TrackLink";
import type { DocView } from "@/lib/sh";

// Bitta hujjat qatori: nomi, turi/davri, sana, hajmi va PDF yuklab olish (document_download hodisasi).
// Tashqi hujjat (openinfo.uz’dagi muhim fakt) — PDF o‘rniga rasmiy sahifa yangi oynada ochiladi.
export function DocRow({ doc, downloadLabel, publishedLabel, showSection = false }: { doc: DocView; downloadLabel: string; publishedLabel: string; showSection?: boolean }) {
  const btn = "btn btn-ghost shrink-0 self-start !px-4 !py-2 text-sm sm:self-center";
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-5">
      <FileText className="hidden h-8 w-8 shrink-0 text-brand sm:block" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-snug">{doc.title}</p>
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-2">
          <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-ink">{doc.typeLabel}</span>
          {doc.periodLabel && <span>{doc.year} · {doc.periodLabel}</span>}
          {!doc.periodLabel && <span>{doc.year}</span>}
          {showSection && <span>{doc.sectionLabel}</span>}
          <span>{publishedLabel}: <time dateTime={doc.date.split(".").reverse().join("-")}>{doc.date}</time></span>
        </p>
      </div>
      {doc.external ? (
        <TrackLink
          href={doc.external.url}
          target="_blank"
          rel="noopener noreferrer"
          event="document_open_external"
          params={{ url: doc.external.url, section: doc.section, doc_type: doc.docType }}
          className={btn}
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          {doc.external.label}
          <span className="sr-only"> — {doc.title}</span>
        </TrackLink>
      ) : (
        <TrackLink
          href={doc.url}
          download={doc.filename}
          event="document_download"
          params={{ file: doc.filename, section: doc.section, doc_type: doc.docType }}
          className={btn}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          PDF{doc.sizeLabel ? ` · ${doc.sizeLabel}` : ""}
          <span className="sr-only"> — {downloadLabel}: {doc.title}</span>
        </TrackLink>
      )}
    </li>
  );
}
