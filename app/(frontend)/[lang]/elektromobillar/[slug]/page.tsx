import type { Metadata } from "next";
import { og } from "@/lib/og";
import { notFound } from "next/navigation";
import { getDict, alternates, locales, SITE_URL, type Locale } from "@/lib/i18n";
import { kwToHp } from "@/content/models";
import { publishedModels } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { YouTube } from "@/components/YouTube";
import { Gallery } from "@/components/Gallery";
import { ViewTransition } from "react";
import { PrintButton } from "@/components/PrintButton";
import QRCode from "qrcode";
import { num, dec } from "@/lib/format";
import { fill } from "@/lib/t";
import { PageHead } from "@/components/PageHead";
import { CarArt } from "@/components/CarArt";
import { ContactCta } from "@/components/ContactCta";
import { JsonLd } from "@/components/JsonLd";
import { Todo } from "@/components/Rich";
import { TrackLink } from "@/components/TrackLink";
import { Phone } from "lucide-react";

export const dynamicParams = false;
export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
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
  const show = site.blocks; // admin → Sahifa bloklari
  const m = models.find((x) => x.slug === slug);
  if (!m || !m.published) notFound();
  const d = getDict(lang);
  const u = d.units;
  const s = d.models.spec;
  const T = (label = "TO‘LDIRING") => <Todo>{label}</Todo>;

  const pageUrl = `${SITE_URL}/${lang}/elektromobillar/${m.slug}/`;
  const pageQr = await QRCode.toString(pageUrl, { type: "svg", errorCorrectionLevel: "M", margin: 1 });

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
          <span className="font-extrabold">{m.priceFrom ? fill(d.common.priceFrom, { x: `${num(m.priceFrom)} ${d.common.sum}` }) : <span className="no-print">{fill(d.common.priceFrom, { x: "…" })} {T("TO‘LDIRING: narx")}</span>}</span>
        </div>
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <TrackLink event="phone_click" params={{ place: "model_head" }} href={`tel:${site.company.phone}`} className="btn btn-accent"><Phone className="h-5 w-5" aria-hidden="true" />{d.common.call}</TrackLink>
          <PrintButton label={d.models.print} />
        </div>
      </PageHead>

      <section className="section !pt-10" aria-labelledby="gal-h">
        <div className="container-x grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="gal-h" className="sr-only">{d.models.galleryTitle}</h2>
            {m.images.length ? (
              <>
                <Gallery vt={`car-${m.slug}`} images={m.images} t={{ zoom: d.models.zoom, prev: d.models.prev, next: d.models.next, close: d.common.close }} />
                {m.images.length < 5 && <p className="mt-2 text-sm">{T(`FOTO YUKLANG: ${d.models.photoTodo}`)}</p>}
              </>
            ) : (
              <>
                <div className="card bg-gradient-to-b from-brand-50 to-surface p-6 md:p-10">
                  <ViewTransition name={`car-${m.slug}`}><CarArt seed={m.slug} body={m.body} className="h-auto w-full" /></ViewTransition>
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



      {/* Faqat chop etilganda: aloqa va sahifaga QR-kod */}
      <section className="print-only print-card">
        <div className="container-x">
          <div className="flex items-center gap-6 border-t border-line pt-4">
            <div className="h-28 w-28 shrink-0" dangerouslySetInnerHTML={{ __html: pageQr }} />
            <div className="text-sm leading-relaxed">
              <p className="text-base font-extrabold">“Agro Finans Lizing” AJ</p>
              <p>{d.common.call}: <b>{site.company.phoneDisplay}</b>{site.company.telegramUrl ? <> · Telegram: {site.company.telegramUrl.replace(/^https:\/\//, "")}</> : null}</p>
              <p>{pageUrl.replace(/^https?:\/\//, "")}</p>
              <p className="mt-1 text-ink-2">{d.models.printNote} · {new Date().toLocaleDateString(lang === "en" ? "en-GB" : lang === "ru" ? "ru-RU" : "uz-UZ", { timeZone: "Asia/Tashkent" })}</p>
            </div>
          </div>
        </div>
      </section>

      {m.video && (
        <section className="no-print section !pt-0" aria-labelledby="video-h">
          <div className="container-x max-w-4xl">
            <h2 id="video-h" className="h2 mb-5">{d.models.videoTitle}</h2>
            <YouTube id={m.video} title={m.name} playLabel={d.models.videoPlay} />
          </div>
        </section>
      )}

      {show.modelCta && (
        <section className="no-print section">
          <div className="container-x"><ContactCta lang={lang} place="model" /></div>
        </section>
      )}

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
