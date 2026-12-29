import { FileSpreadsheet } from "lucide-react";
import { TrackLink } from "@/components/TrackLink";

/** “Excel’da yuklab olish (CSV)” havolasi ko‘rsatkichlar jadvallari ostida */
export function CsvLink({ href, label }: { href: string; label: string }) {
  return (
    <TrackLink event="document_download" params={{ file: href.split("/").pop() ?? "", section: "indicators", doc_type: "csv" }} href={href} download className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
      <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />{label}
    </TrackLink>
  );
}
