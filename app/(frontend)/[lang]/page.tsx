import type { Metadata } from "next";
import { og } from "@/lib/og";
import Link from "next/link";
import { ArrowRight, Phone, Percent, CalendarRange, FileCheck2, MapPinned, User, Building2, BadgeCheck, Sprout, Droplets, Globe2, Tractor, CarFront } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { promoState, publishedModels } from "@/lib/settings";
import { getData, getContent } from "@/lib/cms";
import { NewsCard } from "@/components/news/NewsCard";
import { href, isReady } from "@/lib/routes";
import { cardText, toCard } from "@/lib/shared";
import { ModelCard } from "@/components/ModelCard";
import { CarArt } from "@/components/CarArt";
import { Photo } from "@/components/Photo";
import { Faq } from "@/components/Faq";
import { LogoMarquee } from "@/components/LogoMarquee";
import { ContactCta } from "@/components/ContactCta";
import { OfficeMap } from "@/components/OfficeMap";
import { TrackLink } from "@/components/TrackLink";
import { PromoBanner } from "@/components/PromoBanner";
import { HeroDrive, seasonNow } from "@/components/HeroDrive";
import { CountUp } from "@/components/CountUp";
import { plural } from "@/lib/plural";
import { yearsSince } from "@/lib/format";
import { Rich, Todo } from "@/components/Rich";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.homeTitle, description: d.meta.homeDesc, alternates: alternates(lang, "/"), openGraph: og(lang, d.meta.homeTitle, d.meta.homeDesc) };
}

export default async function Home({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const [{ site, models }, { news }] = await Promise.all([getData(), getContent()]);
  const yearsOn = yearsSince(d.numbers.since); // bozordagi yillar — har yili o‘zi oshadi
  const show = site.blocks; // admin → Bosh sahifa bloklari
  const latestNews = news.slice(0, 3);
  const L = site.leasing;
  const popular = publishedModels(models).filter((m) => m.popular).slice(0, 6);
  const promo = promoState(site);
  const benefitIcons = [Percent, CalendarRange, FileCheck2, MapPinned];
  const audienceIcons = [User, Building2, BadgeCheck];
  const audienceHrefs = [href(lang, "conditions", "#jismoniy"), href(lang, "conditions", "#yuridik"), href(lang, "promo")];
  const agroIcons = [Sprout, Droplets, Globe2, Tractor];
  const unconfirmedTerms = !L.termConfirmed || !L.downConfirmed;

  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden bg-red text-white">
        <div className="afl-pattern pointer-events-none absolute inset-y-0 right-0 w-1/2" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-8 py-12 md:py-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="inline-flex rounded-full bg-black/20 px-3 py-1 text-sm font-semibold text-white">{d.hero.eyebrow}</p>
            <h1 className="mt-4 text-[clamp(1.8rem,1.2rem+2.6vw,3.1rem)] font-bold leading-[1.1]">{d.hero.title}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white">{d.hero.lead}</p>
            {unconfirmedTerms && <p className="mt-3 text-sm"><Todo>{`TASDIQLANG: ${String(L.downPercent).replace(".", ",")}% / ${String(Math.round((L.termMax / 12) * 10) / 10).replace(".", ",")} yil shartlari`}</Todo></p>}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={href(lang, "cars")} className="btn btn-white text-[17px]"><CarFront className="h-5 w-5" aria-hidden="true" />{d.hero.ctaModels}</Link>
              <TrackLink event="phone_click" params={{ place: "hero" }} href={`tel:${site.company.phone}`} className="btn btn-onDark text-[17px]"><Phone className="h-5 w-5" aria-hidden="true" />{d.common.call}</TrackLink>
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-x-6 bottom-2 top-10 rounded-[40px] bg-white/10 blur-2xl" aria-hidden="true" />
            {site.photos.hero ? (
              <Photo img={site.photos.hero} lang={lang} priority className="relative h-auto w-full rounded-[28px] object-cover shadow-2xl" />
            ) : (
              <>
                <CarArt seed="hero-ev" body="crossover" color="#1F1F1F" lights={show.heroLights} className="relative h-auto w-full drop-shadow-2xl" />
                <p className="relative mt-2 text-center text-xs"><Todo>FOTO YUKLANG: hero (admin → Saytdagi fotolar)</Todo></p>
              </>
            )}
          </div>
        </div>
        {show.heroDrive && <div data-lights={show.heroLights ? "on" : undefined} className={`container-x relative -mt-6 md:-mt-12 ${show.benefits ? "pb-10 md:pb-16" : "pb-2"}`}><HeroDrive season={show.heroSeason ? seasonNow() : undefined} image={site.photos.drive?.url} /></div>}
      </section>

      {/* 2. Afzalliklar */}
      {show.benefits && (
        <>
          <section aria-labelledby="benefits-h" className="container-x -mt-6 relative z-10 md:-mt-10">
            <h2 id="benefits-h" className="sr-only">{d.benefits.title}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {d.benefits.items.map((b, i) => {
                const Icon = benefitIcons[i];
                return (
                  <li key={b.t} className="card p-5 shadow-sm">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                    <h3 className="mt-3 text-lg font-extrabold">{b.t}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{b.d}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}


      {/* 4. Mashhur modellar */}
      {show.models && (
        <>
          <section className="section overflow-x-clip bg-surface" aria-labelledby="models-h">
            <div className="container-x">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 id="models-h" className="h2">{d.models.title}</h2>
                  <p className="mt-2 text-ink-2">{d.models.subtitle}</p>
                </div>
                <Link href={href(lang, "cars")} className="inline-flex items-center gap-1.5 font-bold text-brand hover:underline">{d.models.toCatalog} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </div>
              <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
                {popular.map((m) => (
                  <li key={m.slug} className="w-[82%] shrink-0 snap-start md:w-auto">
                    <ModelCard m={toCard(m)} t={cardText(lang)} detailHref={`/${lang}/elektromobillar/${m.slug}/`} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      {/* 5. Aksiya banneri */}
      {show.promo && (
        <>
          {(promo.state === "active" || promo.state === "nodate") && (
            <section className="section !pb-0" aria-label={d.promo.badge}>
              <div className="container-x"><PromoBanner lang={lang} site={site} /></div>
            </section>
          )}
        </>
      )}

      {/* 6. Qanday ishlaydi */}
      {show.steps && (
        <>
          <section className="section" aria-labelledby="steps-h">
            <div className="container-x">
              <h2 id="steps-h" className="h2 mb-8">{d.steps.title}</h2>
              <ol className="grid gap-4 md:grid-cols-4">
                {d.steps.items.map((s, i) => (
                  <li key={s.t} className="card relative p-5">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-lg font-extrabold text-white" aria-hidden="true">{i + 1}</span>
                    <h3 className="mt-4 text-lg font-extrabold">{s.t}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{s.d}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </>
      )}

      {/* 7. Kimlar uchun */}
      {show.audience && (
        <>
          <section className="section bg-surface" aria-labelledby="aud-h">
            <div className="container-x">
              <h2 id="aud-h" className="h2 mb-8">{d.audience.title}</h2>
              <ul className="grid gap-4 md:grid-cols-3">
                {d.audience.items.map((a, i) => {
                  const Icon = audienceIcons[i];
                  return (
                    <li key={a.t}>
                      <Link href={audienceHrefs[i]} className="card group flex h-full flex-col p-6 transition-colors hover:border-brand">
                        <Icon className="h-8 w-8 text-brand" aria-hidden="true" />
                        <h3 className="mt-4 text-xl font-extrabold">{a.t}</h3>
                        <p className="mt-2 flex-1 leading-relaxed text-ink-2">{a.d}</p>
                        <span className="mt-4 inline-flex items-center gap-1.5 font-bold text-brand">{a.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </>
      )}

      {/* 8. Agro */}
      {show.agro && (
        <>
          <section className="section" aria-labelledby="agro-h">
            <div className="container-x">
              <div className="rounded-[28px] bg-brand-50 p-6 md:p-10">
                <h2 id="agro-h" className="h2">{d.agro.title}</h2>
                <p className="mt-2 max-w-2xl text-ink-2">{d.agro.lead}</p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {d.agro.items.map((a, i) => {
                    const Icon = agroIcons[i];
                    return (
                      <li key={a.t} className="rounded-2xl bg-surface p-5">
                        <Icon className="h-7 w-7 text-brand" aria-hidden="true" />
                        <h3 className="mt-3 font-extrabold">{a.t}</h3>
                        <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{a.d}</p>
                      </li>
                    );
                  })}
                </ul>
                <Link href={isReady("agro") ? href(lang, "agro") : href(lang, "contact")} className="btn btn-brand mt-8">{d.agro.cta}</Link>
              </div>
            </div>
          </section>
        </>
      )}

      {/* 9. Raqamlarda (bozordagi yillar — har yili o‘zi yangilanadi) */}
      {show.numbers && (
        <>
          <section className="section !pt-0" aria-labelledby="num-h">
            <div className="container-x">
              <h2 id="num-h" className="h2 mb-8">{d.numbers.title}</h2>
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card flex flex-col p-6"><dt className="text-ink-2">{plural(d.numbers.years, yearsOn, lang)}</dt><dd className="order-first text-5xl font-extrabold text-brand"><CountUp to={yearsOn} /></dd></div>
                <div className="card flex flex-col p-6"><dt className="text-ink-2">{d.numbers.sinceText}</dt><dd className="order-first text-5xl font-extrabold text-brand">{/^\d+$/.test(d.numbers.since) ? <CountUp from={Number(d.numbers.since) - 40} to={Number(d.numbers.since)} /> : d.numbers.since}</dd></div>
                <div className="card flex flex-col p-6"><dt className="text-ink-2">{d.numbers.directionsText}</dt><dd className="order-first text-5xl font-extrabold text-brand">{/^\d+$/.test(d.numbers.directions) ? <CountUp to={Number(d.numbers.directions)} /> : d.numbers.directions}</dd></div>
                <div className="card flex items-center p-6 text-sm"><dt className="sr-only">{d.numbers.title}</dt><dd><Rich text={d.numbers.todo} /></dd></div>
              </dl>
            </div>
          </section>
        </>
      )}

      {/* 9a. Hamkorlar — yuguruvchi logotiplar (admin → Hamkorlar) */}
      {show.partners && (
        <>
          <LogoMarquee partners={site.partners} lang={lang} />
        </>
      )}

      {/* 10. FAQ */}
      {show.faq && (
        <>
          <div className="bg-surface"><Faq title={d.faq.title} items={d.faq.items} /></div>
        </>
      )}

      {/* 11. So‘nggi 3 ta yangilik (yangilik bo‘lmasa blok ko‘rinmaydi) */}
      {show.news && (
        <>
          {latestNews.length > 0 && (
            <section className="section" aria-labelledby="news-h">
              <div className="container-x">
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <h2 id="news-h" className="h2">{d.news.latestTitle}</h2>
                  <Link href={href(lang, "news")} className="font-bold text-brand hover:underline">{d.news.back}</Link>
                </div>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{latestNews.map((n) => <li key={n.slug}><NewsCard n={n} lang={lang} d={d} headingLevel="h3" /></li>)}</ul>
              </div>
            </section>
          )}
        </>
      )}

      {/* 12. Pastki CTA: telefon va Telegram */}
      {show.cta && (
        <>
          <section className="section" aria-label={d.bottomCta.title}>
            <div className="container-x"><ContactCta lang={lang} place="home_bottom" /></div>
          </section>
        </>
      )}

      {/* 13. Ofis xaritada */}
      {show.map && (
        <>
          <OfficeMap lang={lang} />
        </>
      )}
    </>
  );
}
