import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { Archive } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { getContent } from "@/lib/cms";
import { pick } from "@/lib/t";
import { PageHead } from "@/components/PageHead";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.archiveTitle, description: d.meta.archiveDesc, alternates: alternates(lang, "/aksiyalar/arxiv/"), openGraph: og(lang, d.meta.archiveTitle, d.meta.archiveDesc) };
}

const ddmmyyyy = (iso: string | null) => (iso ? iso.split("-").reverse().join(".") : "…");

export default async function PromoArchivePage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const a = d.archive;
  const { promotions } = await getContent();
  const today = new Date().toISOString().slice(0, 10);
  // Arxiv: tugash sanasi o‘tgan aksiyalar (yoqilgan-yoqilmaganidan qat’i nazar)
  const ended = promotions.filter((p) => p.endDate && p.endDate < today).sort((x, y) => (y.endDate! > x.endDate! ? 1 : -1));

  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.promo, href: `/${lang}/aksiyalar/` }, { name: a.h1, href: `/${lang}/aksiyalar/arxiv/` }]} title={a.h1} lead={a.lead} />
      <section className="section !pt-10">
        <div className="container-x max-w-4xl">
          {ended.length ? (
            <ul className="space-y-4">
              {ended.map((p) => (
                <li key={p.slug} className="card p-6">
                  <h2 className="flex items-start gap-3 text-xl font-extrabold"><Archive className="mt-1 h-5 w-5 shrink-0 text-ink-2" aria-hidden="true" />{pick(p.title, lang)}</h2>
                  <dl className="mt-4 grid gap-3 pl-8 sm:grid-cols-3">
                    <div><dt className="text-sm text-ink-2">{a.period}</dt><dd className="font-semibold">{ddmmyyyy(p.startDate)} — {ddmmyyyy(p.endDate)}</dd></div>
                    <div><dt className="text-sm text-ink-2">{a.down}</dt><dd className="font-semibold">{p.downPercent}%</dd></div>
                    {p.models.length > 0 && <div><dt className="text-sm text-ink-2">{a.models}</dt><dd className="font-semibold">{p.models.join(", ")}</dd></div>}
                  </dl>
                </li>
              ))}
            </ul>
          ) : (
            <p className="card p-6 text-lg text-ink-2">{a.empty}</p>
          )}
          <Link href={`/${lang}/aksiyalar/`} className="btn btn-ghost mt-8">{a.current}</Link>
        </div>
      </section>
    </>
  );
}
