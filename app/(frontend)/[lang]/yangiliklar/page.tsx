import type { Metadata } from "next";
import { og } from "@/lib/og";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { getContent } from "@/lib/cms";
import { PageHead } from "@/components/PageHead";
import { NewsList } from "@/components/news/NewsList";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.newsTitle, description: d.meta.newsDesc, alternates: alternates(lang, "/yangiliklar/"), openGraph: og(lang, d.meta.newsTitle, d.meta.newsDesc) };
}

export default async function NewsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const { news } = await getContent();
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.news, href: `/${lang}/yangiliklar/` }]} title={d.news.h1} lead={d.news.lead} />
      <section className="section !pt-10"><div className="container-x"><NewsList lang={lang} d={d} news={news} active={null} /></div></section>
    </>
  );
}
