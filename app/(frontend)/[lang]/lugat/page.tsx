import type { Metadata } from "next";
import Link from "next/link";
import { og } from "@/lib/og";
import { getDict, alternates, SITE_URL, type Locale } from "@/lib/i18n";
import { href } from "@/lib/routes";
import { PageHead } from "@/components/PageHead";
import { Rich } from "@/components/Rich";
import { ContactCta } from "@/components/ContactCta";

// Lizing atamalari lug‘ati: matnlar — admin → Sayt matnlari → “Matnlar: shartlar, aloqa, lug‘at” → “Lug‘at”.
export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.glossaryTitle, description: d.meta.glossaryDesc, alternates: alternates(lang, "/lugat/"), openGraph: og(lang, d.meta.glossaryTitle, d.meta.glossaryDesc) };
}

const COLL: Record<Locale, string> = { uz: "uz", oz: "uz-Cyrl", ru: "ru", en: "en" };
const slug = (s: string, i: number) => `t-${i + 1}-${s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40)}`;
/** Bosh harf: o‘/g‘ va ch/sh — o‘zbek alifbosida alohida harf */
const letter = (t: string, l: Locale) => {
  const m = l === "uz" ? t.match(/^(O‘|G‘|Ch|Sh)/i) : null;
  return (m ? m[1] : t.charAt(0)).toLocaleUpperCase(COLL[l]);
};

export default async function GlossaryPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const g = d.glossary;
  const items = g.items.map((x, i) => ({ ...x, id: slug(x.t, i) })).sort((a, b) => a.t.localeCompare(b.t, COLL[lang]));
  const letters = [...new Set(items.map((x) => letter(x.t, lang)))];
  const url = `${SITE_URL}/${lang}/lugat/`;
  const ld = {
    "@context": "https://schema.org", "@type": "DefinedTermSet", "@id": url, name: g.title, url, inLanguage: lang === "oz" ? "uz-Cyrl" : lang,
    hasDefinedTerm: items.map((x) => ({ "@type": "DefinedTerm", name: x.t, description: x.d.replace(/\[[^\]]*\]/g, "").trim(), url: `${url}#${x.id}` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: g.title, href: `/${lang}/lugat/` }]} title={g.title} lead={g.lead} />
      <section className="section !pt-8">
        <div className="container-x max-w-4xl">
          <nav aria-label={g.index} className="flex flex-wrap gap-2">
            {letters.map((L) => {
              const first = items.find((x) => letter(x.t, lang) === L)!;
              return <a key={L} href={`#${first.id}`} className="grid h-10 min-w-10 place-items-center rounded-lg border border-line bg-surface px-2 font-bold hover:border-brand hover:text-brand">{L}</a>;
            })}
          </nav>
          <dl className="mt-8 divide-y divide-line rounded-2xl border border-line bg-surface">
            {items.map((x) => (
              <div key={x.id} id={x.id} className="scroll-mt-28 p-5 md:p-6">
                <dt className="text-lg font-extrabold"><a href={`#${x.id}`} className="hover:text-brand">{x.t}</a></dt>
                <dd className="mt-2 text-ink-2"><Rich text={x.d} /></dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-ink-2"><Rich text={g.note} /></p>
          <p className="mt-4"><Link href={href(lang, "conditions")} className="font-bold text-brand underline">{g.related} →</Link></p>
        </div>
      </section>
      <section className="section !pt-0">
        <div className="container-x"><ContactCta lang={lang} place="glossary" /></div>
      </section>
    </>
  );
}

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
