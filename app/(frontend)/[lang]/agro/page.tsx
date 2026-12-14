import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { AGRO_SLUGS } from "@/lib/content-meta";
import { PageHead } from "@/components/PageHead";
import { AgroIcon } from "@/components/AgroIcon";
import { ContactCta } from "@/components/ContactCta";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.agroTitle, description: d.meta.agroDesc, alternates: alternates(lang, "/agro/"), openGraph: { title: d.meta.agroTitle, description: d.meta.agroDesc } };
}

export default async function AgroPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const a = d.agroPages;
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
                  <Link href={`/${lang}/agro/${s}/`} className="card group flex h-full flex-col p-6 transition hover:border-brand md:p-8">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50"><AgroIcon slug={s} className="h-7 w-7 text-brand" /></span>
                    <h2 className="mt-5 text-2xl font-extrabold leading-snug">{p.t}</h2>
                    <p className="mt-2 leading-relaxed text-ink-2">{p.lead}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-bold text-brand">
                      {a.more}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="section !pt-0">
        <div className="container-x"><ContactCta lang={lang} place="agro" title={a.ctaTitle} text={a.ctaText} email /></div>
      </section>
    </>
  );
}
