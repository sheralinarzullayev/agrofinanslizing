import type { Metadata } from "next";
import { og } from "@/lib/og";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { loc } from "@/lib/settings";
import { yandexEmbed, yandexLink } from "@/lib/map";
import { getData } from "@/lib/cms";
import { PageHead } from "@/components/PageHead";
import { TrackLink } from "@/components/TrackLink";
import { Rich, Todo } from "@/components/Rich";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.contactTitle, description: d.meta.contactDesc, alternates: alternates(lang, "/aloqa/"), openGraph: og(lang, d.meta.contactTitle, d.meta.contactDesc) };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const { site } = await getData();
  const show = site.blocks; // admin → Sahifa bloklari
  const c = site.company;
  const { lat, lng } = c.geo;
  const address = loc(c.address, lang);
  const hours = loc(c.hours, lang);
  const item = "border-b border-line py-4 last:border-0";
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.contact.h1, href: `/${lang}/aloqa/` }]} title={d.contact.h1} lead={d.contact.lead} />
      <section className="section !pt-10">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div className="card px-6 py-2">
            <dl>
              <div className={item}><dt className="relative pl-8 text-sm text-ink-2"><Phone className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />{d.contact.phone}</dt><dd className="pl-8"><TrackLink event="phone_click" params={{ place: "contact" }} href={`tel:${c.phone}`} className="text-xl font-extrabold hover:text-brand">{c.phoneDisplay}</TrackLink></dd></div>
              <div className={item}><dt className="relative pl-8 text-sm text-ink-2"><MapPin className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />{d.contact.address}</dt><dd className="pl-8 font-semibold">{d.contact.city}{address ? `, ${address}` : <>, <Todo>TO‘LDIRING: to‘liq manzil</Todo></>}</dd></div>
              <div className={item}><dt className="relative pl-8 text-sm text-ink-2"><Clock className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />{d.contact.hours}</dt><dd className="pl-8 font-semibold">{hours ?? <Todo>TO‘LDIRING</Todo>}</dd></div>
              <div className={item}><dt className="relative pl-8 text-sm text-ink-2"><Mail className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />{d.contact.email}</dt><dd className="pl-8 font-semibold">{c.email ? <a href={`mailto:${c.email}`} className="hover:text-brand">{c.email}</a> : <Todo>TO‘LDIRING</Todo>}</dd></div>
              <div className={item}><dt className="relative pl-8 text-sm text-ink-2"><Send className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />{d.contact.telegram}</dt><dd className="pl-8 font-semibold">{c.telegramUrl ? <TrackLink event="telegram_click" params={{ place: "contact" }} href={c.telegramUrl} target="_blank" rel="noopener" className="hover:text-brand">@{c.telegramUrl.replace(/^https:\/\/t\.me\//, "")}</TrackLink> : <Todo>TO‘LDIRING</Todo>}</dd></div>
            </dl>
          </div>
          {show.contactMap && (
            <div className="card overflow-hidden">
              <iframe
                title={d.contact.mapTitle}
                src={yandexEmbed(lat, lng, lang)}
                className="h-[340px] w-full border-0 md:h-full md:min-h-[380px]"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <div className="flex flex-wrap gap-4 p-4 text-sm font-bold">
                <a href={yandexLink(lat, lng)} target="_blank" rel="noopener" className="text-brand hover:underline">{d.contact.openMap}: Yandex</a>
                <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noopener" className="text-brand hover:underline">{d.contact.openMap}: Google</a>
              </div>
            </div>
          )}
        </div>
      </section>
      {show.contactManagers && (
        <section className="section !pt-0">
          <div className="container-x">
            <h2 className="h2">{d.contact.managersTitle}</h2>
            <p className="mt-4"><Rich text={d.contact.managersTodo} /></p>
          </div>
        </section>
      )}
    </>
  );
}

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
