import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, FileText, Search } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import { fill } from "@/lib/fill";
import { search, type Hit } from "@/lib/search";
import { PageHead } from "@/components/PageHead";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(lang).search.title, robots: { index: false, follow: true } };
}

function Group({ title, hits }: { title: string; hits: Hit[] }) {
  if (!hits.length) return null;
  return (
    <section className="mt-8" aria-label={title}>
      <h2 className="text-xl font-extrabold">{title} <span className="text-base font-bold text-ink-2">({hits.length})</span></h2>
      <ul className="mt-3 divide-y divide-line">
        {hits.map((h) => (
          <li key={h.href + h.title}>
            {h.external ? (
              <a href={h.href} target="_blank" rel="noopener" className="group flex items-start gap-3 py-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <span className="flex-1">
                  <span className="font-bold group-hover:text-brand">{h.title}</span>
                  {h.meta && <span className="mt-0.5 block text-sm text-ink-2">{h.meta}</span>}
                </span>
                <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-ink-2" aria-hidden="true" />
              </a>
            ) : (
              <Link href={h.href} className="group flex items-start gap-3 py-3">
                <span className="flex-1">
                  <span className="font-bold group-hover:text-brand">{h.title}</span>
                  {h.meta && <span className="ml-2 text-sm text-ink-2">{h.meta}</span>}
                  {h.text && <span className="mt-0.5 line-clamp-2 block text-sm text-ink-2">{h.text}</span>}
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-brand transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function SearchPage({ params, searchParams }: { params: Promise<{ lang: Locale }>; searchParams: Promise<{ q?: string | string[] }> }) {
  const { lang } = await params;
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q ?? "").trim().slice(0, 100);
  const d = getDict(lang);
  const t = d.search;
  const r = q.length >= 2 ? await search(q, lang, d) : null;
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: t.title, href: `/${lang}/qidiruv/` }]} title={t.title} />
      <section className="section !pt-8">
        <div className="container-x max-w-3xl">
          <form role="search" action={`/${lang}/qidiruv/`} className="flex gap-2">
            <label htmlFor="q" className="sr-only">{t.title}</label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder={t.placeholder} autoFocus={!q} minLength={2} maxLength={100} className="field flex-1" />
            <button type="submit" className="btn btn-brand shrink-0"><Search className="h-4 w-4" aria-hidden="true" /><span className="max-sm:sr-only">{t.button}</span></button>
          </form>
          <div aria-live="polite">
            {q && q.length < 2 && <p className="mt-6 text-ink-2">{t.short}</p>}
            {r && (
              r.total ? (
                <>
                  <p className="mt-6 font-semibold">{fill(t.results, { q, n: r.total })}</p>
                  <Group title={t.pages} hits={r.pages} />
                  <Group title={t.models} hits={r.models} />
                  <Group title={t.news} hits={r.news} />
                  <Group title={t.docs} hits={r.docs} />
                  {r.cut && <p className="mt-4 text-sm text-ink-2">{fill(t.more, { n: 30 })}</p>}
                </>
              ) : (
                <p className="card mt-6 p-6 text-ink-2">{fill(t.none, { q })}</p>
              )
            )}
          </div>
        </div>
      </section>
    </>
  );
}
