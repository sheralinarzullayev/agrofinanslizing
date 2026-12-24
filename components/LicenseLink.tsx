import { FileText } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { abcText } from "@/lib/alphabet";

const OPEN: Record<Locale, string> = {
  uz: "guvohnomani ochish",
  oz: "гувоҳномани очиш",
  ru: "открыть свидетельство",
  en: "open the certificate",
};

/** Guvohnoma raqami; fayl yuklangan bo‘lsa — uni yangi oynada ochadigan havola */
export function LicenseLink({ number, url, lang, className }: { number: string; url: string | null; lang: Locale; className?: string }) {
  if (!url) return <>{number}</>;
  const open = abcText(OPEN[lang], lang);
  return (
    <a href={url} target="_blank" rel="noopener" title={open} className={`inline-flex items-center gap-1 underline underline-offset-2 ${className ?? ""}`}>
      {number}
      <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only"> — {open}</span>
    </a>
  );
}
