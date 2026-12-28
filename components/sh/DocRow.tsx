import { FileText, Download, ExternalLink } from "lucide-react";
import { TrackLink } from "@/components/TrackLink";
import type { DocView } from "@/lib/sh";

/** Parcha ichida qidirilgan so‘zlarni ajratib ko‘rsatish (katta-kichik harf farqsiz) */
function Highlight({ text, needle }: { text: string; needle: string }) {
  const words = needle.split(/\s+/).filter((w) => w.length >= 2).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return <>{text}</>;
  const re = new RegExp(`(${words.join("|")})`, "giu");
  return <>{text.split(re).map((p, i) => (i % 2 ? <mark key={i} className="rounded bg-accent/40 px-0.5 text-ink">{p}</mark> : p))}</>;
}

// Bitta hujjat qatori: nomi, turi/davri, sana, hajmi va PDF yuklab olish (document_download hodisasi).
// Tashqi hujjat (openinfo.uz’dagi muhim fakt) — PDF o‘rniga rasmiy sahifa yangi oynada ochiladi.
export function DocRow({ doc, downloadLabel, publishedLabel, showSection = false, snippet, snippetLabel, needle }: { doc: DocView; downloadLabel: string; publishedLabel: string; showSection?: boolean; snippet?: string; snippetLabel?: string; needle?: string }) {
  const btn = "btn btn-ghost shrink-0 self-start !px-4 !py-2 text-sm sm:self-center";
  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-5">
      <FileText className="hidden h-8 w-8 shrink-0 text-brand sm:block" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-snug">{doc.newLabel && <span className="mr-2 inline-block rounded-md bg-brand px-1.5 py-0.5 align-[2px] text-[11px] font-extrabold uppercase tracking-wide text-white">{doc.newLabel}</span>}{doc.title}</p>
        <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-2">
          <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-ink">{doc.typeLabel}</span>
          {doc.periodLabel && <span>{doc.year} · {doc.periodLabel}</span>}
          {!doc.periodLabel && <span>{doc.year}</span>}
          {showSection && <span>{doc.sectionLabel}</span>}
          <span>{publishedLabel}: <time dateTime={doc.date.split(".").reverse().join("-")}>{doc.date}</time></span>
        </p>
        {snippet && (
          <p className="mt-2 rounded-lg bg-bg px-3 py-2 text-sm text-ink-2">
            <span className="font-semibold text-ink">{snippetLabel}:</span> <Highlight text={snippet} needle={needle ?? ""} />
          </p>
        )}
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
