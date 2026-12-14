import type { Metadata } from "next";
import { og } from "@/lib/og";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { PageHead } from "@/components/PageHead";
import { Rich } from "@/components/Rich";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.privacyTitle, description: d.meta.privacyDesc, alternates: alternates(lang, "/maxfiylik-siyosati/"), openGraph: og(lang, d.meta.privacyTitle, d.meta.privacyDesc) };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.privacy.h1, href: `/${lang}/maxfiylik-siyosati/` }]} title={d.privacy.h1} lead={undefined} />
      <section className="section !pt-8">
        <div className="container-x prose-afl max-w-3xl">
          <p className="text-sm"><Rich text={d.privacy.updated} /></p>
          {d.privacy.sections.map((s) => (
            <div key={s.t}><h2>{s.t}</h2><p><Rich text={s.p} /></p></div>
          ))}
        </div>
      </section>
    </>
  );
}

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
