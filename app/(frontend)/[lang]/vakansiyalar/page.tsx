import type { Metadata } from "next";
import { MailLink } from "@/components/MailLink";
import { mailCode, mailParts } from "@/lib/mail-code";
import { og } from "@/lib/og";
import { Briefcase, MapPin, Clock, Mail, Phone } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { getContent, getData } from "@/lib/cms";
import { pick, pickRich } from "@/lib/t";
import { PageHead } from "@/components/PageHead";
import { CmsRichText, isEmptyRich } from "@/components/CmsRichText";
import { TrackLink } from "@/components/TrackLink";
import { Rich } from "@/components/Rich";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.vacanciesTitle, description: d.meta.vacanciesDesc, alternates: alternates(lang, "/vakansiyalar/"), openGraph: og(lang, d.meta.vacanciesTitle, d.meta.vacanciesDesc) };
}

export default async function VacanciesPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const v = d.vac;
  const [{ vacancies }, { site }] = await Promise.all([getContent(), getData()]);
  const c = site.company;

  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.vacancies, href: `/${lang}/vakansiyalar/` }]} title={v.h1} lead={v.lead} />
      <section className="section !pt-10">
        <div className="container-x grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            {vacancies.length ? (
              <ul className="space-y-4">
                {vacancies.map((x) => {
                  const title = pick(x.title, lang);
                  const loc = pick(x.location, lang);
                  const emp = pick(x.employment, lang);
                  const desc = pickRich(x.description, lang);
                  return (
                    <li key={x.id} className="card p-5 md:p-6">
                      <h2 className="flex items-start gap-3 text-xl font-extrabold"><Briefcase className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{title}</h2>
                      {(loc || emp) && (
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 pl-8 text-ink-2">
                          {loc && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden="true" />{loc}</span>}
                          {emp && <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" />{emp}</span>}
                        </p>
                      )}
                      {!isEmptyRich(desc) && (
                        <details className="mt-4 pl-8">
                          <summary className="cursor-pointer font-bold text-brand">{v.details}</summary>
                          <div className="mt-3"><CmsRichText data={desc} /></div>
                        </details>
                      )}
                      {c.email && (
                        <MailLink code={mailCode(c.email)} {...mailParts(c.email)} subject={`${v.resumeSubject}: ${title}`} hideAddress event="email_click" params={{ place: "vacancy" }} className="btn btn-ghost ml-8 mt-4 !py-2 text-sm">
                          <Mail className="h-4 w-4" aria-hidden="true" />{v.resumeTitle}
                        </MailLink>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="card p-6 text-lg text-ink-2">{v.empty}</p>
            )}
          </div>
          <aside className="card h-fit p-6 lg:sticky lg:top-24">
            <h2 className="text-xl font-extrabold">{v.resumeTitle}</h2>
            <p className="mt-2 leading-relaxed text-ink-2">{v.resumeText}</p>
            <div className="mt-5 flex flex-col gap-3">
              {c.email ? (
                <MailLink code={mailCode(c.email)} {...mailParts(c.email)} subject={v.resumeSubject} event="email_click" params={{ place: "vacancies_aside" }} className="btn btn-brand"><Mail className="h-5 w-5" aria-hidden="true" /></MailLink>
              ) : (
                <p><Rich text={v.emailMissing} /></p>
              )}
              <TrackLink event="phone_click" params={{ place: "vacancies" }} href={`tel:${c.phone}`} className="btn btn-ghost"><Phone className="h-5 w-5" aria-hidden="true" />{c.phoneDisplay}</TrackLink>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
