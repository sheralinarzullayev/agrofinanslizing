import type { Metadata } from "next";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { formProps } from "@/lib/shared";
import { PageHead } from "@/components/PageHead";
import { LeadForm } from "@/components/LeadForm";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.applyTitle, description: d.meta.applyDesc, alternates: alternates(lang, "/ariza/") };
}

export default async function ApplyPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.common.apply, href: `/${lang}/ariza/` }]} title={d.form.title} />
      <section id="ariza-forma" className="section !pt-8">
        <div className="container-x max-w-3xl">
          <LeadForm {...formProps(lang)} />
          <ol className="mt-10 grid gap-3 sm:grid-cols-2">
            {d.steps.items.map((s, i) => (
              <li key={s.t} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 font-extrabold text-brand" aria-hidden="true">{i + 1}</span><span><strong>{s.t}.</strong> <span className="text-ink-2">{s.d}</span></span></li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
