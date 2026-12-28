// Aksiyadorlar hujjatlari kutubxonasi: yil bo‘yicha ZIP arxivlar ro‘yxati
import { Download } from "lucide-react";
import type { Dict, Locale } from "@/lib/i18n";
import { plural } from "@/lib/plural";
import { archiveHref, archiveFilename, type YearSummary } from "@/lib/sh-archive";

const size = (b: number, d: Dict, l: Locale) => {
  const mb = (b / 1024 / 1024).toFixed(1);
  return b >= 1024 * 1024 ? `${l === "en" ? mb : mb.replace(".", ",")} ${d.sh.mb}` : `${Math.max(1, Math.round(b / 1024))} ${d.sh.kb}`;
};

export function YearArchive({ years, lang: l, d }: { years: YearSummary[]; lang: Locale; d: Dict }) {
  if (!years.length) return null;
  const t = d.sh.zip;
  const n = (tpl: string, v: number) => plural(tpl, v, l).replace("{n}", String(v));
  return (
    <section className="mt-12" aria-labelledby="zip-h">
      <h2 id="zip-h" className="text-2xl font-extrabold">{t.title}</h2>
      <p className="mt-2 max-w-3xl text-ink-2">{t.lead}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {years.map((y) => (
          <li key={y.year}>
            <a
              href={archiveHref(l, y.year)}
              download={archiveFilename(l, y.year)}
              rel="nofollow"
              aria-label={t.download.replace("{year}", String(y.year))}
              className="card flex items-center gap-4 p-4 hover:border-brand"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand"><Download className="h-5 w-5" aria-hidden="true" /></span>
              <span className="min-w-0">
                <span className="block text-lg font-extrabold">{y.year} <span className="text-sm font-semibold text-ink-2">ZIP</span></span>
                <span className="block text-sm text-ink-2">
                  <span className="whitespace-nowrap">{n(t.docs, y.docs)}</span> · <span className="whitespace-nowrap">{y.files ? `${n(t.files, y.files)}, ${size(y.bytes, d, l)}` : t.noFiles}</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
