import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ArrowRight } from "lucide-react";
import { getDict, alternates, locales, SITE_URL, type Locale } from "@/lib/i18n";
import { AGRO_SLUGS, isAgro } from "@/lib/content-meta";
import { PageHead } from "@/components/PageHead";
import { AgroIcon } from "@/components/AgroIcon";
import { ContactCta } from "@/components/ContactCta";
import { Photo } from "@/components/Photo";
import { getData } from "@/lib/cms";
import { JsonLd } from "@/components/JsonLd";
import { Rich, Todo } from "@/components/Rich";

export const dynamicParams = false;
export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
export function generateStaticParams() {
  return locales.flatMap((lang) => AGRO_SLUGS.map((page) => ({ lang, page })));
}
type P = { params: Promise<{ lang: Locale; page: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, page } = await params;
  if (!isAgro(page)) return {};
  const p = getDict(lang).agroPages.pages[page];
  return { title: p.seo, description: p.lead, alternates: alternates(lang, `/agro/${page}/`), openGraph: og(lang, p.seo, p.lead) };
}

export default async function AgroSubPage({ params }: P) {
  const { lang, page } = await params;
  if (!isAgro(page)) notFound();
  const d = getDict(lang);
  const a = d.agroPages;
  const p = a.pages[page];
  const url = `/${lang}/agro/${page}/`;
  const photo = (await getData()).site.photos.agro[page];
  const show = (await getData()).site.blocks; // admin → Sahifa bloklari
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.agro, href: `/${lang}/agro/` }, { name: p.t, href: url }]} title={p.t} lead={p.lead} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: p.t, description: p.lead, url: SITE_URL + url, provider: { "@type": "Organization", name: "Agro Finans Lizing", url: SITE_URL } }} />

      {show.agroOffer && (
        <section className="section !pt-10">
          <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div>
              <p className="text-lg leading-relaxed text-ink-2">{p.intro}</p>
              <h2 className="h2 mt-10">{a.offerTitle}</h2>
              <ul className="mt-5 space-y-3">
                {p.offers.map((o) => (
                  <li key={o} className="flex gap-3 text-lg"><Check className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span><Rich text={o} /></span></li>
                ))}
              </ul>
            </div>
            {photo ? (
              <Photo img={photo} lang={lang} sizes="(min-width: 1024px) 40vw, 100vw" priority className="h-full max-h-[480px] w-full rounded-[28px] object-cover" />
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-[28px] bg-brand-50 p-8 text-center">
                <AgroIcon slug={page} className="h-20 w-20 text-brand" />
                <Todo>{a.photoTodo}</Todo>
              </div>
            )}
          </div>
        </section>
      )}

      {show.agroGroups && (
        <section className="section bg-surface">
          <div className="container-x grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {p.groups.map((g) => (
              <div key={g.t} className="card p-6">
                <h2 className="text-xl font-extrabold">{g.t}</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {g.items.map((i) => <li key={i} className="rounded-full bg-brand-50 px-3 py-1.5 font-semibold"><Rich text={i} /></li>)}
                </ul>
              </div>
            ))}
            <div className="card p-6 md:col-span-2 lg:col-span-3">
              <h2 className="text-xl font-extrabold">{a.factsTitle}</h2>
              <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {p.facts.map((f) => (
                  <div key={f.k} className="border-b border-line pb-3"><dt className="text-sm text-ink-2">{f.k}</dt><dd className="mt-1 font-semibold"><Rich text={f.v} /></dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}

      {show.agroOther && (
        <section className="section">
          <div className="container-x">
            <h2 className="h2 mb-6">{a.otherTitle}</h2>
            <ul className="grid gap-4 md:grid-cols-3">
              {AGRO_SLUGS.filter((s) => s !== page).map((s) => (
                <li key={s}>
                  <Link href={`/${lang}/agro/${s}/`} className="card group flex h-full items-start gap-3 p-5 hover:border-brand">
                    <AgroIcon slug={s} className="h-6 w-6 shrink-0 text-brand" />
                    <span className="flex-1 font-bold leading-snug">{a.pages[s].t}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {show.agroPageCta && (
        <section className="section !pt-0">
          <div className="container-x"><ContactCta lang={lang} place={`agro_${page}`} title={a.ctaTitle} text={a.ctaText} email /></div>
        </section>
      )}
    </>
  );
}
