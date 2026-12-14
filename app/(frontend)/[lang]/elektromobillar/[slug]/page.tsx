import type { Metadata } from "next";
import { og } from "@/lib/og";
import { notFound } from "next/navigation";
import { getDict, alternates, locales, SITE_URL, type Locale } from "@/lib/i18n";
import { kwToHp } from "@/content/models";
import { publishedModels } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { calcProps, monthlyFrom } from "@/lib/shared";
import { num, dec } from "@/lib/format";
import { fill } from "@/lib/t";
import { PageHead } from "@/components/PageHead";
import { CarArt } from "@/components/CarArt";
import { Calculator } from "@/components/Calculator";
import { ContactCta } from "@/components/ContactCta";
import { FuelCompare } from "@/components/FuelCompare";
import { JsonLd } from "@/components/JsonLd";
import { Todo } from "@/components/Rich";

export const dynamicParams = false;
export const revalidate = 3600;
export async function generateStaticParams() {
  const { models } = await getData();
  return locales.flatMap((lang) => publishedModels(models).map((m) => ({ lang, slug: m.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const { models } = await getData();
  const m = models.find((x) => x.slug === slug);
  if (!m) return {};
  const d = getDict(lang);
  const title = fill(d.meta.modelTitle, { model: m.name });
  const description = fill(d.meta.modelDesc, { model: m.name, range: m.rangeKm ? num(m.rangeKm) : "—", battery: m.batteryKwh ? dec(m.batteryKwh) : "—" });
  return { title, description, alternates: alternates(lang, `/elektromobillar/${slug}/`), openGraph: og(lang, title, description) };
}

export default async function ModelPage({ params }: { params: Promise<{ lang: Locale; slug: string }> }) {
  const { lang, slug } = await params;
  const { site, models } = await getData();
  const m = models.find((x) => x.slug === slug);
  if (!m || !m.published) notFound();
  const d = getDict(lang);
  const u = d.units;
  const s = d.models.spec;
  const T = (label = "TO‘LDIRING") => <Todo>{label}</Todo>;
  const monthly = monthlyFrom(site, m.priceFrom);

  const specs: [string, React.ReactNode][] = [
    [s.year, m.year ?? T()],
    [s.body, m.body ? d.models.bodyTypes[m.body] : T()],
    [s.range, m.rangeKm ? `${num(m.rangeKm)} ${u.km}` : T()],
    [s.topSpeed, m.topSpeedKmh ? `${num(m.topSpeedKmh)} ${u.kmh}` : T()],
    [s.battery, m.batteryKwh ? <>{dec(m.batteryKwh)} {u.kwh}{m.batteryNeedsCheck && <> {T("TEKSHIRING")}</>}</> : T()],
    [s.power, m.powerKw ? `${num(m.powerKw)} ${u.kw} / ${num(kwToHp(m.powerKw))} ${u.hp}` : T()],
    [s.accel, m.accel0100s ? `${dec(m.accel0100s)} ${u.s}` : T()],
    [s.seats, m.seats ?? T()],
    [s.dims, m.dimensionsMm ? `${m.dimensionsMm.map((x) => num(x)).join(" × ")} ${u.mm}` : T()],
    [s.chargeNormal, m.chargeNormalH ? `${dec(m.chargeNormalH)} ${u.h}` : T()],
    [s.chargeFast, m.chargeFastMin ? <>{m.chargeFastMin} {u.min}{m.chargeFastRange ? ` (${m.chargeFastRange[0]}% → ${m.chargeFastRange[1]}%)` : <> {T("TO‘LDIRING: %dan %gacha")}</>}</> : T()],
    [s.availability, m.availability ? d.common[m.availability] : T()],
  ];

  return (
    <>
      <PageHead
        crumbsLabel={d.common.breadcrumbs}
        crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.nav.cars, href: `/${lang}/elektromobillar/` }, { name: m.name, href: `/${lang}/elektromobillar/${m.slug}/` }]}
        title={m.name}
      >
        <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-lg">
          {m.year && <span className="text-ink-2">{m.year}</span>}
          <span className="font-extrabold">{m.priceFrom ? fill(d.common.priceFrom, { x: `${num(m.priceFrom)} ${d.common.sum}` }) : <>{fill(d.common.priceFrom, { x: "…" })} {T("TO‘LDIRING: narx")}</>}</span>
          {monthly && <span className="font-bold text-brand">{fill(d.common.monthlyFrom, { x: `${num(monthly)} ${d.common.sum}` })}</span>}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#kalkulyator" className="btn btn-accent">{d.hero.ctaCalc}</a>
        </div>
      </PageHead>

      <section className="section !pt-10" aria-labelledby="gal-h">
        <div className="container-x grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="gal-h" className="sr-only">{d.models.galleryTitle}</h2>
            {m.images.length ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.images[0].url} alt={m.images[0].alt} width={1600} height={900} fetchPriority="high" className="card aspect-[16/9] h-auto w-full bg-white object-contain" />
                {m.images.length > 1 && (
                  <ul className="mt-3 grid grid-cols-4 gap-3">
                    {m.images.slice(1).map((img) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <li key={img.url}><img src={img.url} alt={img.alt} loading="lazy" width={400} height={225} className="aspect-[16/9] h-auto w-full rounded-xl border border-line bg-white object-cover" /></li>
                    ))}
                  </ul>
                )}
                {m.images.length < 5 && <p className="mt-2 text-sm">{T(`FOTO YUKLANG: ${d.models.photoTodo}`)}</p>}
              </>
            ) : (
              <>
                <div className="card bg-gradient-to-b from-brand-50 to-white p-6 md:p-10">
                  <CarArt seed={m.slug} body={m.body} className="h-auto w-full" />
                </div>
                <p className="mt-2 text-sm">{T(`FOTO YUKLANG: ${d.models.photoTodo}`)}</p>
              </>
            )}
          </div>
          <div>
            <h2 className="mb-4 text-2xl font-extrabold">{d.models.specsTitle}</h2>
            <table className="w-full text-[15px]">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} className="border-b border-line">
                    <th scope="row" className="py-2.5 pr-4 text-left font-medium text-ink-2">{k}</th>
                    <td className="py-2.5 text-right font-bold tabular-nums">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section !pt-0">
        <div className="container-x"><FuelCompare t={d.fuel} sum={d.common.sum} d={site.fuelCompare} /></div>
      </section>

      <section id="kalkulyator" className="section scroll-mt-20 bg-white" aria-labelledby="calc-h">
        <div className="container-x">
          <h2 id="calc-h" className="h2 mb-8">{fill(d.models.calcFor, { model: m.name })}</h2>
          <Calculator {...calcProps(lang, site, models)} initialModel={m.slug} />
        </div>
      </section>

      <section className="section">
        <div className="container-x"><ContactCta lang={lang} place="model" /></div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": ["Product", "Car"],
          name: m.name,
          brand: { "@type": "Brand", name: m.brand },
          ...(m.year ? { vehicleModelDate: String(m.year) } : {}),
          fuelType: "Electric",
          ...(m.seats ? { seatingCapacity: m.seats } : {}),
          ...(m.topSpeedKmh ? { speed: { "@type": "QuantitativeValue", maxValue: m.topSpeedKmh, unitCode: "KMH" } } : {}),
          ...(m.accel0100s ? { accelerationTime: { "@type": "QuantitativeValue", value: m.accel0100s, unitCode: "SEC" } } : {}),
          ...(m.dimensionsMm ? { length: { "@type": "QuantitativeValue", value: m.dimensionsMm[0], unitCode: "MMT" }, width: { "@type": "QuantitativeValue", value: m.dimensionsMm[1], unitCode: "MMT" }, height: { "@type": "QuantitativeValue", value: m.dimensionsMm[2], unitCode: "MMT" } } : {}),
          url: `${SITE_URL}/${lang}/elektromobillar/${m.slug}/`,
          ...(m.priceFrom ? { offers: { "@type": "Offer", priceCurrency: "UZS", price: m.priceFrom, seller: { "@id": `${SITE_URL}/#org` } } } : {}),
        }}
      />
    </>
  );
}
