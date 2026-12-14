import type { Metadata } from "next";
import { og } from "@/lib/og";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { publishedModels } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { cardText, toCard } from "@/lib/shared";
import { PageHead } from "@/components/PageHead";
import { Catalog } from "@/components/Catalog";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.catalogTitle, description: d.meta.catalogDesc, alternates: alternates(lang, "/elektromobillar/"), openGraph: og(lang, d.meta.catalogTitle, d.meta.catalogDesc) };
}

export default async function CatalogPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const { site, models } = await getData();
  const list = publishedModels(models).map((m) => ({ ...toCard(m), seats: m.seats, powerKw: m.powerKw, popular: !!m.popular }));
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.cars, href: `/${lang}/elektromobillar/` }]} title={d.models.h1} lead={d.models.lead} />
      <section className="section !pt-8 md:!pt-12">
        <div className="container-x">
          <Catalog lang={lang} models={list} t={d.models} card={cardText(lang)} />
          <p className="mt-6 text-sm text-ink-2">{d.models.subtitle}</p>
        </div>
      </section>
    </>
  );
}

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
