import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, Phone, Rss } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { getData, getShData } from "@/lib/cms";
import { docView, isRecent } from "@/lib/sh";
import { SECTION_SLUGS } from "@/lib/sh-meta";
import { PageHead } from "@/components/PageHead";
import { ShShell } from "@/components/sh/ShNav";
import { DocRow } from "@/components/sh/DocRow";
import { Rich } from "@/components/Rich";
import { Indicators } from "@/components/sh/Indicators";
import { readIndicators } from "@/lib/indicators";
import { Quarters } from "@/components/sh/Quarters";
import { readQuarters } from "@/lib/quarters";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return {
    title: d.meta.shTitle, description: d.meta.shDesc, openGraph: og(lang, d.meta.shTitle, d.meta.shDesc),
    alternates: { ...alternates(lang, "/aksiyadorlarga/"), types: { "application/rss+xml": [{ url: `/${lang}/aksiyadorlarga/rss.xml`, title: d.sh.whatsNew.rssTitle }] } },
  };
}

export default async function ShareholdersPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const [{ site }, { docs }] = await Promise.all([getData(), getShData()]);
  const base = `/${lang}/aksiyadorlarga/`;
  // Nima yangi: oxirgi 30 kunda e’lon qilinganlar (ko‘pi bilan 15 ta); bo‘lmasa — so‘nggi 6 ta hujjat
  const recent = docs.filter((x) => isRecent(x.publishedAt));
  const latest = (recent.length ? recent.slice(0, 15) : docs.slice(0, 6)).map((x) => docView(x, lang, d));
  const count = (s: string) => docs.filter((x) => x.section === s).length;

  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.common.shareholders, href: base }]} title={d.sh.h1} lead={d.sh.lead} />
      <ShShell lang={lang} d={d} active="hub">
        <div className="card p-5 md:p-6">
          <p className="leading-relaxed text-ink-2">{d.sh.legal}</p>
          <p className="mt-3">
            {site.company.openinfoUrl ? (
              <a href={site.company.openinfoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-bold text-brand hover:underline">
                {d.sh.openinfo}<ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <Rich text={d.sh.openinfoMissing} />
            )}
          </p>
        </div>

        {site.blocks.shIndicators && <Indicators data={readIndicators()} t={d.sh.ind} csv={{ href: `/${lang}/aksiyadorlarga/jadval/yillik.csv`, label: d.sh.export.link }} />}
        {site.blocks.shQuarters && <Quarters data={readQuarters()} t={d.sh.quarters} csv={{ href: `/${lang}/aksiyadorlarga/jadval/choraklik.csv`, label: d.sh.export.link }} />}

        <h2 className="h2 mt-10">{d.sh.sectionsTitle}</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SECTION_SLUGS.map((s) => (
            <li key={s}>
              <Link href={`${base}${s}/`} className="card group flex h-full flex-col p-4 transition hover:border-brand">
                <span className="flex items-start justify-between gap-2 font-extrabold leading-snug">
                  {d.sh.sections[s].t}
                  <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-brand transition group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
                <span className="mt-1.5 text-sm leading-snug text-ink-2">{d.sh.sections[s].d}</span>
                {count(s) > 0 && <span className="mt-auto pt-3 text-xs font-bold text-brand">PDF: {count(s)}</span>}
              </Link>
            </li>
          ))}
          <li className="sm:col-span-2 xl:col-span-3">
            <Link href={`${base}hujjatlar/`} className="card flex items-center gap-4 border-brand bg-brand-50 p-5 hover:bg-surface">
              <BookOpen className="h-8 w-8 shrink-0 text-brand" aria-hidden="true" />
              <span className="flex-1"><span className="block font-extrabold">{d.sh.library}</span><span className="text-sm text-ink-2">{d.sh.libraryDesc}</span></span>
              <ArrowRight className="h-5 w-5 text-brand" aria-hidden="true" />
            </Link>
          </li>
        </ul>

        <div className="mt-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="h2">{recent.length ? d.sh.whatsNew.title : d.sh.latestTitle}</h2>
            {recent.length > 0 && <p className="mt-1 text-ink-2">{d.sh.whatsNew.lead}</p>}
          </div>
          <a href={`${base}rss.xml`} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline" title={d.sh.whatsNew.rssHint}>
            <Rss className="h-4 w-4" aria-hidden="true" />{d.sh.whatsNew.rss}
          </a>
        </div>
        {latest.length ? (
          <>
            <ul className="mt-2 divide-y divide-line">{latest.map((x) => <DocRow key={x.id} doc={x} downloadLabel={d.sh.download} publishedLabel={d.sh.published} showSection />)}</ul>
            <Link href={`${base}hujjatlar/`} className="btn btn-ghost mt-4">{d.sh.openLibrary}</Link>
          </>
        ) : (
          <p className="card mt-4 p-6 text-ink-2">{d.sh.noDocs}</p>
        )}

        <div className="card mt-10 flex gap-4 p-5 md:p-6">
          <Phone className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
          <div><h2 className="text-xl font-extrabold">{d.sh.contactTitle}</h2><p className="mt-2 leading-relaxed text-ink-2"><Rich text={d.sh.contactText} /></p></div>
        </div>
      </ShShell>
    </>
  );
}
