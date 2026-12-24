import type { Metadata } from "next";
import { og } from "@/lib/og";
import { FileText, Check } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { loc } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { PageHead } from "@/components/PageHead";
import { ContactCta } from "@/components/ContactCta";
import { Faq } from "@/components/Faq";
import { Rich, Todo } from "@/components/Rich";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.conditionsTitle, description: d.meta.conditionsDesc, alternates: alternates(lang, "/lizing-shartlari/"), openGraph: og(lang, d.meta.conditionsTitle, d.meta.conditionsDesc) };
}

export default async function ConditionsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const c = d.conditions;
  const { site } = await getData();
  const show = site.blocks; // admin → Sahifa bloklari
  const L = site.leasing;
  const insurance = loc(L.insurance, lang);
  const early = loc(L.earlyRepayment, lang);
  const tbc = (ok: boolean) => (ok ? null : <> <Todo>TASDIQLANG</Todo></>);
  const rows: [string, React.ReactNode][] = [
    [c.rows.down, <>{c.values.down}{tbc(L.downConfirmed)}<br /><span className="text-sm font-semibold text-brand">{c.values.gov}</span></>],
    [c.rows.term, <>{c.values.term}{tbc(L.termConfirmed)}</>],
    [c.rows.currency, <>{c.values.currency}{tbc(L.currencyConfirmed)}</>],
    [c.rows.insurance, insurance ?? <Todo>TO‘LDIRING</Todo>],
    [c.rows.early, early ?? <Todo>TO‘LDIRING</Todo>],
  ];
  const faq = d.faq.items.filter((_, i) => [0, 2, 4, 7].includes(i));

  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: c.h1, href: `/${lang}/lizing-shartlari/` }]} title={c.h1} lead={c.lead} />

      {show.condMain && (
        <section className="section !pt-10">
          <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="h2">{c.whatTitle}</h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-2">{c.whatText}</p>
              <h2 className="mt-10 text-2xl font-extrabold">{c.installmentTitle}</h2>
              <p className="mt-3 leading-relaxed text-ink-2">{c.installmentText}</p>
              <h2 className="mt-10 text-2xl font-extrabold">{c.earlyTitle}</h2>
              <p className="mt-3 leading-relaxed text-ink-2">{early ?? <Todo>TO‘LDIRING</Todo>}</p>
            </div>
            <div className="card p-5 md:p-7">
              <h2 className="text-2xl font-extrabold">{c.tableTitle}</h2>
              <table className="mt-4 w-full">
                <tbody>
                  {rows.map(([k, v]) => (
                    <tr key={k} className="border-b border-line align-top last:border-0">
                      <th scope="row" className="py-3.5 pr-4 text-left font-medium text-ink-2">{k}</th>
                      <td className="py-3.5 text-right font-bold">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {show.condDocs && (
        <section className="section bg-surface">
          <div className="container-x grid gap-6 md:grid-cols-2">
            <div id="jismoniy" className="card scroll-mt-24 p-6">
              <h2 className="text-2xl font-extrabold">{c.individualTitle}</h2>
              <ul className="mt-4 space-y-3">{c.individualDocs.map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span><Rich text={x} /></span></li>)}</ul>
            </div>
            <div id="yuridik" className="card scroll-mt-24 p-6">
              <h2 className="text-2xl font-extrabold">{c.legalTitle}</h2>
              <ul className="mt-4 space-y-3">{c.legalDocs.map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span>{x}</span></li>)}</ul>
              <h3 className="mt-6 font-extrabold">{c.legalH}</h3>
              <p className="mt-1 text-ink-2">{c.legalText}</p>
            </div>
          </div>
        </section>
      )}

      {show.condStages && (
        <section className="section">
          <div className="container-x">
            <h2 className="h2">{c.stagesTitle}</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-4">
              {d.steps.items.map((s, i) => (
                <li key={s.t} className="card p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-extrabold text-white" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-3 text-lg font-extrabold">{s.t}</h3>
                  <p className="mt-1 text-[15px] text-ink-2">{s.d}</p>
                </li>
              ))}
            </ol>
            <p className="mt-5"><Rich text={c.reviewTerm} /></p>
            <div className="card mt-8 flex items-center gap-4 p-5">
              <FileText className="h-8 w-8 shrink-0 text-brand" aria-hidden="true" />
              <div><h2 className="font-extrabold">{c.contractTitle}</h2><p className="text-sm"><Rich text={c.contractTodo} /></p></div>
            </div>
          </div>
        </section>
      )}

      {show.condFaq && (
        <div className="bg-surface"><Faq title={d.faq.title} items={faq} /></div>
      )}

      {show.condCta && (
        <section className="section !pt-0">
          <div className="container-x"><ContactCta lang={lang} place="conditions" /></div>
        </section>
      )}
    </>
  );
}

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
