import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDict, alternates, locales, SITE_URL, type Locale } from "@/lib/i18n";
import { getContent, getData, getNewsDraft } from "@/lib/cms";
import { draftMode, headers } from "next/headers";
import { DraftBar } from "@/components/DraftBar";
import { ReadProgress } from "@/components/ReadProgress";
import { catSlug } from "@/lib/content-meta";
import { pick, pickRich } from "@/lib/t";
import { PageHead } from "@/components/PageHead";
import { CmsRichText } from "@/components/CmsRichText";
import { JsonLd } from "@/components/JsonLd";
import { NewsCard, ddmmyyyy } from "@/components/news/NewsCard";

export const dynamicParams = true; // admin panelda qo‘shilgan yangilik rebuild’siz ochiladi
export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
export async function generateStaticParams() {
  const { news } = await getContent();
  return locales.flatMap((lang) => news.map((n) => ({ lang, slug: n.slug })));
}
type P = { params: Promise<{ lang: Locale; slug: string }> };

const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const { news } = await getContent();
  const n = news.find((x) => x.slug === slug);
  if (!n) return {};
  const title = clip(pick(n.title, lang), 60);
  const description = clip(pick(n.excerpt, lang) || pick(n.title, lang), 155);
  return {
    title, description, alternates: alternates(lang, `/yangiliklar/${slug}/`),
    openGraph: og(lang, title, description, { type: "article", publishedTime: n.publishedAt, ...(n.image ? { image: n.image.large } : {}) }),
  };
}

export default async function NewsArticlePage({ params }: P) {
  const { lang, slug } = await params;
  const show = (await getData()).site.blocks; // admin → Sahifa bloklari
  const d = getDict(lang);
  const { news } = await getContent();
  // Ko‘rish rejimi: admin “Ko‘rish” tugmasini bosgan bo‘lsa — saqlangan qoralama (hali e’lon qilinmagan bo‘lishi mumkin)
  const draft = (await draftMode()).isEnabled ? await getNewsDraft(slug, await headers()) : null;
  const n = draft ?? news.find((x) => x.slug === slug);
  if (!n) notFound();
  const title = pick(n.title, lang);
  const catName = (d.news.categories as Record<string, string>)[n.category] ?? n.category;
  const url = `/${lang}/yangiliklar/${slug}/`;
  const related = news.filter((x) => x.slug !== slug).sort((a, b) => Number(b.category === n.category) - Number(a.category === n.category)).slice(0, 3);

  return (
    <>
      {draft && <DraftBar path={url} status={draft.status} />}
      {show.readProgress && <ReadProgress target="news-article" />}
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.news, href: `/${lang}/yangiliklar/` }, { name: title, href: url }]} title={title}>
        <p className="mt-4 flex flex-wrap items-center gap-3 text-ink-2">
          <Link href={`/${lang}/yangiliklar/kategoriya/${catSlug(n.category)}/`} className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-dark hover:underline">{catName}</Link>
          <time dateTime={n.publishedAt}>{ddmmyyyy(n.publishedAt)}</time>
        </p>
      </PageHead>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "NewsArticle", headline: clip(title, 110), datePublished: n.publishedAt, dateModified: n.updatedAt,
        mainEntityOfPage: SITE_URL + url, inLanguage: lang === "oz" ? "uz-Cyrl" : lang, ...(n.image ? { image: [SITE_URL + n.image.large] } : {}),
        author: { "@type": "Organization", name: "Agro Finans Lizing", url: SITE_URL },
        publisher: { "@type": "Organization", name: "Agro Finans Lizing", logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-vertical.png` } },
      }} />
      <article id="news-article" className="section !pt-8">
        <div className="container-x max-w-3xl">
          {n.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={n.image.large} alt={pick(n.image.alt, lang) || ""} className="mb-8 w-full rounded-[24px] object-cover" />
          )}
          {pick(n.excerpt, lang) && <p className="mb-6 text-xl leading-relaxed text-ink">{pick(n.excerpt, lang)}</p>}
          <CmsRichText data={pickRich(n.content, lang)} />
          <Link href={`/${lang}/yangiliklar/`} className="btn btn-ghost mt-10"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{d.news.back}</Link>
        </div>
      </article>
      {show.newsRelated && related.length > 0 && (
        <section className="section bg-surface" aria-labelledby="rel-h">
          <div className="container-x">
            <h2 id="rel-h" className="h2 mb-6">{d.news.related}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <li key={r.slug}><NewsCard n={r} lang={lang} d={d} headingLevel="h3" /></li>)}</ul>
          </div>
        </section>
      )}
    </>
  );
}
