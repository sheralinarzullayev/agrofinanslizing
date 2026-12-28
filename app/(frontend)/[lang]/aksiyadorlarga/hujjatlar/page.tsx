import type { Metadata } from "next";
import { og } from "@/lib/og";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { getShData } from "@/lib/cms";
import { docView } from "@/lib/sh";
import { DOC_TYPES, SECTION_SLUGS } from "@/lib/sh-meta";
import { PageHead } from "@/components/PageHead";
import { ShShell } from "@/components/sh/ShNav";
import { DocLibrary } from "@/components/sh/DocLibrary";
import { YearArchive } from "@/components/sh/YearArchive";
import { archiveYears } from "@/lib/sh-archive";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.shLibTitle, description: d.meta.shLibDesc, alternates: alternates(lang, "/aksiyadorlarga/hujjatlar/"), openGraph: og(lang, d.meta.shLibTitle, d.meta.shLibDesc) };
}

export default async function ShLibraryPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const base = `/${lang}/aksiyadorlarga/`;
  const { docs } = await getShData();
  const t = d.sh;
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.common.shareholders, href: base }, { name: t.library, href: `${base}hujjatlar/` }]} title={t.library} lead={t.libraryDesc} />
      <ShShell lang={lang} d={d} active="hujjatlar">
        <DocLibrary
          docs={docs.map((x) => docView(x, lang, d))}
          types={DOC_TYPES.map(([v]) => ({ value: v, label: t.types[v] }))}
          sections={SECTION_SLUGS.map((s) => ({ value: s, label: t.sections[s].t }))}
          textSearchUrl={`/${lang}/aksiyadorlarga/hujjatlar/qidiruv.json`}
          t={{ inPdf: t.inPdf, search: t.search, year: t.year, type: t.type, section: t.section, all: t.all, reset: t.reset, found: t.found, none: t.none, download: t.download, published: t.published }}
        />
        <YearArchive years={archiveYears(docs)} lang={lang} d={d} />
      </ShShell>
    </>
  );
}
