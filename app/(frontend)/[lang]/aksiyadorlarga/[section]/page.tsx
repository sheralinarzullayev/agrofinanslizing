import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { getDict, alternates, locales, type Locale } from "@/lib/i18n";
import { getShData, getData, type OrgRaw } from "@/lib/cms";
import { readIndicators } from "@/lib/indicators";
import { Dividends } from "@/components/sh/Indicators";
import { OrgChart, type OrgNode } from "@/components/sh/OrgChart";
import { latinToCyrillic } from "@/cms/tr";
import { abcText } from "@/lib/alphabet";
import { docView } from "@/lib/sh";
import { SECTION_SLUGS, isSection } from "@/lib/sh-meta";
import { fill, pick, pickRich } from "@/lib/t";
import { PageHead } from "@/components/PageHead";
import { ShShell } from "@/components/sh/ShNav";
import { DocRow } from "@/components/sh/DocRow";
import { CmsRichText } from "@/components/CmsRichText";

export const dynamicParams = false;
export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
export function generateStaticParams() {
  return locales.flatMap((lang) => SECTION_SLUGS.map((section) => ({ lang, section })));
}

type P = { params: Promise<{ lang: Locale; section: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, section } = await params;
  if (!isSection(section)) return {};
  const d = getDict(lang);
  const s = d.sh.sections[section];
  const title = fill(d.meta.shSectionTitle, { section: s.t });
  return { title, description: s.d, alternates: alternates(lang, `/aksiyadorlarga/${section}/`), openGraph: og(lang, title, s.d) };
}

export default async function ShSectionPage({ params }: P) {
  const { lang, section } = await params;
  if (!isSection(section)) notFound();
  const d = getDict(lang);
  const s = d.sh.sections[section];
  const base = `/${lang}/aksiyadorlarga/`;
  const [{ docs, pages, org }, { site }] = await Promise.all([getShData(), getData()]);
  const toView = (a: OrgRaw[]): OrgNode[] => a.map((n) => ({
    id: n.id, title: abcText(pick(n.title, lang), lang), note: pick(n.note, lang) ? abcText(pick(n.note, lang), lang) : null,
    person: n.person ? (lang === "oz" ? latinToCyrillic(n.person) : abcText(n.person, lang)) : null, children: toView(n.children),
  }));
  const mine = docs.filter((x) => x.section === section).map((x) => docView(x, lang, d));
  const years = [...new Set(mine.map((x) => x.year))].sort((a, b) => b - a);

  return (
    <>
      <PageHead
        crumbsLabel={d.common.breadcrumbs}
        crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.common.shareholders, href: base }, { name: s.t, href: `${base}${section}/` }]}
        title={s.t}
        lead={s.d}
      />
      <ShShell lang={lang} d={d} active={section}>
        {section === "dividendlar" && site.blocks.shDividends && <Dividends data={readIndicators()} t={d.sh.ind} />}
        {section === "tashkiliy-tuzilma" && site.blocks.shOrgChart && org.length > 0 && <OrgChart nodes={toView(org)} t={d.sh.org} />}
        <div className="card p-5 md:p-7">
          <CmsRichText data={pickRich(pages[section], lang)} fallback={d.sh.noText} />
        </div>

        <h2 className="h2 mt-10">{d.sh.docsTitle}</h2>
        {mine.length ? (
          <>
            {years.map((y) => (
              <div key={y} className="mt-6">
                <h3 className="text-lg font-extrabold text-brand">{y}</h3>
                <ul className="divide-y divide-line">{mine.filter((x) => x.year === y).map((x) => <DocRow key={x.id} doc={x} downloadLabel={d.sh.download} publishedLabel={d.sh.published} />)}</ul>
              </div>
            ))}
            <Link href={`${base}hujjatlar/?bolim=${section}`} className="btn btn-ghost mt-6"><BookOpen className="h-4 w-4" aria-hidden="true" />{d.sh.inLibrary}</Link>
          </>
        ) : (
          <p className="card mt-4 p-6 text-ink-2">{d.sh.noDocs}</p>
        )}
      </ShShell>
    </>
  );
}
