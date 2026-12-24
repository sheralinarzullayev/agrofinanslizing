import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { Shield, Stethoscope, Swords, ShieldCheck, Landmark, Check, BadgeCheck } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { promoState, promoModels } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { href } from "@/lib/routes";
import { cardText, toCard } from "@/lib/shared";
import { PageHead } from "@/components/PageHead";
import { PromoDeadline } from "@/components/PromoBanner";
import { ModelCard } from "@/components/ModelCard";
import { ContactCta } from "@/components/ContactCta";
import { Rich } from "@/components/Rich";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.promoTitle, description: d.meta.promoDesc, alternates: alternates(lang, "/aksiyalar/"), openGraph: og(lang, d.meta.promoTitle, d.meta.promoDesc) };
}

const icons: Record<string, typeof Shield> = { iiv: Shield, ssv: Stethoscope, mv: Swords, mg: ShieldCheck, bq: Landmark };

export default async function PromoPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const p = d.promo;
  const { site, models } = await getData();
  const show = site.blocks; // admin → Sahifa bloklari
  const state = promoState(site).state;
  const ended = state === "ended" || state === "off";
  const promoList = promoModels(site, models);

  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.promo, href: `/${lang}/aksiyalar/` }]} title={p.h1} lead={p.lead}>
        <div className="mt-5 inline-flex flex-wrap items-center gap-3 rounded-2xl border-2 border-brand bg-brand-50 px-4 py-3">
          <BadgeCheck className="h-6 w-6 text-brand" aria-hidden="true" />
          <PromoDeadline lang={lang} site={site} className="font-semibold" />
        </div>
      </PageHead>

      {ended ? (
        <section className="section">
          <div className="container-x max-w-2xl text-center">
            <h2 className="h2">{p.ended}</h2>
            <p className="mt-3 text-ink-2">{p.endedText}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href={href(lang, "conditions")} className="btn btn-ghost">{d.nav.conditions}</Link>
              <Link href={href(lang, "contact")} className="btn btn-accent">{d.nav.contact}</Link>
            </div>
          </div>
        </section>
      ) : (
        <>
          {show.promoWho && (
            <section className="section !pt-10" aria-labelledby="who-h">
              <div className="container-x">
                <h2 id="who-h" className="h2 mb-8">{p.whoTitle}</h2>
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {p.agencies.map((a) => {
                    const Icon = icons[a.id];
                    return (
                      <li key={a.id} className="card p-5">
                        <Icon className="h-8 w-8 text-brand" aria-hidden="true" />
                        <h3 className="mt-3 font-extrabold leading-snug">{a.t}</h3>
                        <p className="mt-1 text-sm text-ink-2">{a.d}</p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          )}

          {show.promoModels && (
            <section className="section bg-surface" aria-labelledby="pm-h">
              <div className="container-x">
                <h2 id="pm-h" className="h2 mb-8">{p.modelsTitle}</h2>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {promoList.map((m) => (
                    <li key={m.slug}>
                      <ModelCard m={toCard(m)} t={cardText(lang)} detailHref={m.published ? `/${lang}/elektromobillar/${m.slug}/` : null} />
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {show.promoConditions && (
            <section className="section">
              <div className="container-x grid gap-6 md:grid-cols-2">
                <div className="card p-6">
                  <h2 className="text-2xl font-extrabold">{p.conditionsTitle}</h2>
                  <ul className="mt-4 space-y-3">{p.conditions.map((x) => <li key={x} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span><Rich text={x} /></span></li>)}</ul>
                </div>
                <div className="card p-6">
                  <h2 className="text-2xl font-extrabold">{p.verifyTitle}</h2>
                  <p className="mt-4 leading-relaxed"><Rich text={p.verifyText} /></p>
                </div>
              </div>
            </section>
          )}

          {show.promoCta && (
            <section className="section !pt-0">
              <div className="container-x"><ContactCta lang={lang} place="promo" /></div>
            </section>
          )}
        </>
      )}
      <div className="container-x pb-12 text-center">
        <Link href={`/${lang}/aksiyalar/arxiv/`} className="font-semibold text-brand underline-offset-2 hover:underline">{d.archive.link}</Link>
      </div>
    </>
  );
}
