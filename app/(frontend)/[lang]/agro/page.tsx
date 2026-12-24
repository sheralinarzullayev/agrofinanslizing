import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { AGRO_SLUGS } from "@/lib/content-meta";
import { PageHead } from "@/components/PageHead";
import { AgroIcon } from "@/components/AgroIcon";
import { ContactCta } from "@/components/ContactCta";
import { Photo } from "@/components/Photo";
import { getData } from "@/lib/cms";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.agroTitle, description: d.meta.agroDesc, alternates: alternates(lang, "/agro/"), openGraph: og(lang, d.meta.agroTitle, d.meta.agroDesc) };
}

export default async function AgroPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const a = d.agroPages;
  const { site } = await getData();
  const show = site.blocks; // admin → Sahifa bloklari
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.agro, href: `/${lang}/agro/` }]} title={a.h1} lead={a.lead} />
      <section className="section !pt-10">
        <div className="container-x">
          <ul className="grid gap-5 md:grid-cols-2">
            {AGRO_SLUGS.map((s) => {
              const p = a.pages[s];
              return (
                <li key={s}>
                  <Link href={`/${lang}/agro/${s}/`} className="card group flex h-full flex-col overflow-hidden transition hover:border-brand">
                    {site.photos.agro[s] && <Photo img={site.photos.agro[s]!} lang={lang} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/9] w-full object-cover" />}
                    <span className="flex flex-1 flex-col p-6 md:p-8">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50"><AgroIcon slug={s} className="h-7 w-7 text-brand" /></span>
                    <span role="heading" aria-level={2} className="mt-5 block text-2xl font-extrabold leading-snug">{p.t}</span>
                    <span className="mt-2 block leading-relaxed text-ink-2">{p.lead}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-bold text-brand">
                      {a.more}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      {show.agroCta && (
        <section className="section !pt-0">
          <div className="container-x"><ContactCta lang={lang} place="agro" title={a.ctaTitle} text={a.ctaText} email /></div>
        </section>
      )}
    </>
  );
}
