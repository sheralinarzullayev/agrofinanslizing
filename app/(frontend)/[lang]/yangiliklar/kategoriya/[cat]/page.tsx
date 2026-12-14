import type { Metadata } from "next";
import { og } from "@/lib/og";
import { notFound } from "next/navigation";
import { getDict, alternates, locales, type Locale } from "@/lib/i18n";
import { getContent } from "@/lib/cms";
import { NEWS_CATS, catBySlug } from "@/lib/content-meta";
import { fill } from "@/lib/t";
import { PageHead } from "@/components/PageHead";
import { NewsList } from "@/components/news/NewsList";

export const dynamicParams = false;
export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
export function generateStaticParams() {
  return locales.flatMap((lang) => NEWS_CATS.map(([, cat]) => ({ lang, cat })));
}
type P = { params: Promise<{ lang: Locale; cat: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, cat } = await params;
  const v = catBySlug(cat);
  if (!v) return {};
  const d = getDict(lang);
  const name = d.news.categories[v];
  const title = fill(d.meta.newsCatTitle, { cat: name });
  const description = fill(d.meta.newsCatDesc, { cat: name });
  const { news } = await getContent();
  const empty = !news.some((n) => n.category === v);
  return { title, description, alternates: alternates(lang, `/yangiliklar/kategoriya/${cat}/`), openGraph: og(lang, title, description), ...(empty ? { robots: { index: false, follow: true } } : {}) };
}

export default async function NewsCatPage({ params }: P) {
  const { lang, cat } = await params;
  const v = catBySlug(cat);
  if (!v) notFound();
  const d = getDict(lang);
  const name = d.news.categories[v];
  const { news } = await getContent();
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.news, href: `/${lang}/yangiliklar/` }, { name, href: `/${lang}/yangiliklar/kategoriya/${cat}/` }]} title={`${d.news.h1}: ${name}`} lead={d.news.lead} />
      <section className="section !pt-10"><div className="container-x"><NewsList lang={lang} d={d} news={news} active={v} /></div></section>
    </>
  );
}
