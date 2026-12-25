import { LicenseLink } from "@/components/LicenseLink";
import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDict, alternates, SITE_URL, type Locale } from "@/lib/i18n";
import { getData } from "@/lib/cms";
import { href, type PageKey } from "@/lib/routes";
import { CountUp } from "@/components/CountUp";
import { plural } from "@/lib/plural";
import { yearsSince } from "@/lib/format";
import { PageHead } from "@/components/PageHead";
import { ContactCta } from "@/components/ContactCta";
import { Photo } from "@/components/Photo";
import { JsonLd } from "@/components/JsonLd";
import { Rich, Todo } from "@/components/Rich";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.aboutTitle, description: d.meta.aboutDesc, alternates: alternates(lang, "/kompaniya/"), openGraph: og(lang, d.meta.aboutTitle, d.meta.aboutDesc) };
}

const ddmmyyyy = (iso: string) => iso.split("-").reverse().join(".");

export default async function AboutPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const a = d.about;
  const { site } = await getData();
  const yearsOn = yearsSince(d.numbers.since); // bozordagi yillar — har yili o‘zi oshadi
  const show = site.blocks; // admin → Sahifa bloklari
  const c = site.company;
  const req: [string, React.ReactNode | null][] = [
    [d.footer.inn, c.inn],
    [d.footer.bank, c.bankDetails],
    [d.footer.license, c.license ? <LicenseLink number={c.license} url={c.licenseUrl} lang={lang} className="hover:text-brand" /> : null],
  ];
  const more: [PageKey, string][] = [["news", d.nav.news], ["vacancies", d.nav.vacancies], ["shareholders", d.common.shareholders], ["contact", d.nav.contact]];

  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.about, href: `/${lang}/kompaniya/` }]} title={a.h1} lead={a.lead} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Organization", name: "Agro Finans Lizing", legalName: a.fullNameValue, alternateName: "Paxta Lizing",
        url: SITE_URL, foundingDate: "2006-02-22", telephone: c.phone, ...(c.email ? { email: c.email } : {}),
        address: { "@type": "PostalAddress", addressLocality: "Tashkent", addressCountry: "UZ" },
      }} />

      {show.aboutIntro && (
        <section className="section !pt-10">
          <div className="container-x grid gap-10 lg:grid-cols-2">
            <div>
              <p className="text-lg leading-relaxed text-ink-2">{a.intro}</p>
              <dl className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="card flex flex-col p-5"><dt className="text-sm text-ink-2">{plural(d.numbers.years, yearsOn, lang)}</dt><dd className="order-first text-4xl font-extrabold text-brand"><CountUp to={yearsOn} /></dd></div>
                <div className="card flex flex-col p-5"><dt className="text-sm text-ink-2">{d.numbers.sinceText}</dt><dd className="order-first text-4xl font-extrabold text-brand">{/^\d+$/.test(d.numbers.since) ? <CountUp from={Number(d.numbers.since) - 40} to={Number(d.numbers.since)} /> : d.numbers.since}</dd></div>
                <div className="card flex flex-col p-5"><dt className="text-sm text-ink-2">{d.numbers.directionsText}</dt><dd className="order-first text-4xl font-extrabold text-brand">{/^\d+$/.test(d.numbers.directions) ? <CountUp to={Number(d.numbers.directions)} /> : d.numbers.directions}</dd></div>
              </dl>
              <p className="mt-4 text-sm"><Rich text={d.numbers.todo} /></p>
              {site.photos.about ? (
                <Photo img={site.photos.about} lang={lang} className="mt-8 w-full rounded-[24px] object-cover" />
              ) : (
                <p className="mt-6 text-sm"><Todo>FOTO YUKLANG: ofis yoki jamoa (admin → Saytdagi fotolar)</Todo></p>
              )}
            </div>
            <div>
              <h2 className="h2">{a.timelineTitle}</h2>
              <ol className="relative mt-6 border-l-2 border-brand/30 pl-6">
                {a.timeline.map((t) => (
                  <li key={t.date} className="relative pb-7 last:pb-0">
                    <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-bg bg-brand" aria-hidden="true" />
                    <time dateTime={t.date} className="font-extrabold text-brand">{ddmmyyyy(t.date)}</time>
                    <p className="mt-1 text-lg font-semibold">{t.t}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      {show.aboutActivities && (
        <section className="section bg-surface">
          <div className="container-x">
            <h2 className="h2">{a.activitiesTitle}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {a.activities.map((x, i) => (
                <li key={x} className="card flex gap-4 p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-white">{i + 1}</span>
                  <span className="leading-relaxed">{x}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {show.aboutMission && (
        <section className="section">
          <div className="container-x grid gap-6 md:grid-cols-3">
            {[[a.missionTitle, a.mission], [a.leadershipTitle, a.leadership], [a.partnersTitle, a.partners]].map(([t, v]) => (
              <div key={t} className="card p-6"><h2 className="text-xl font-extrabold">{t}</h2><p className="mt-3"><Rich text={v} /></p></div>
            ))}
          </div>
        </section>
      )}

      {show.aboutRequisites && (
        <section className="section !pt-0">
          <div className="container-x grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h2 className="text-xl font-extrabold">{a.requisitesTitle}</h2>
              <dl className="mt-4 space-y-3">
                <div><dt className="text-sm text-ink-2">{a.fullName}</dt><dd className="font-semibold">{a.fullNameValue}</dd></div>
                {req.map(([k, v]) => (
                  <div key={k}><dt className="text-sm text-ink-2">{k}</dt><dd className="whitespace-pre-line font-semibold">{v ?? <Todo>TO‘LDIRING</Todo>}</dd></div>
                ))}
              </dl>
            </div>
            <div className="card p-6">
              <h2 className="text-xl font-extrabold">{a.moreTitle}</h2>
              <ul className="mt-4 divide-y divide-line">
                {more.map(([k, label]) => (
                  <li key={k}><Link href={href(lang, k)} className="flex items-center justify-between py-3 font-bold hover:text-brand">{label}<ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" /></Link></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {show.aboutCta && (
        <section className="section !pt-0">
          <div className="container-x"><ContactCta lang={lang} place="about" /></div>
        </section>
      )}
    </>
  );
}
