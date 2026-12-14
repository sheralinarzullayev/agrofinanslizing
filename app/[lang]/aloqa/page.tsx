import type { Metadata } from "next";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { settings, loc } from "@/lib/settings";
import { formProps } from "@/lib/shared";
import { PageHead } from "@/components/PageHead";
import { LeadForm } from "@/components/LeadForm";
import { TrackLink } from "@/components/TrackLink";
import { Rich, Todo } from "@/components/Rich";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  return { title: d.meta.contactTitle, description: d.meta.contactDesc, alternates: alternates(lang, "/aloqa/"), openGraph: { title: d.meta.contactTitle, description: d.meta.contactDesc } };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const d = getDict(lang);
  const c = settings.company;
  const { lat, lng } = c.geo;
  const bbox = [lng - 0.006, lat - 0.0035, lng + 0.006, lat + 0.0035].join(",");
  const address = loc(c.address, lang);
  const hours = loc(c.hours, lang);
  const item = "flex gap-4 border-b border-line py-4 last:border-0";
  return (
    <>
      <PageHead crumbsLabel={d.common.breadcrumbs} crumbs={[{ name: d.common.home, href: `/${lang}/` }, { name: d.contact.h1, href: `/${lang}/aloqa/` }]} title={d.contact.h1} lead={d.contact.lead} />
      <section className="section !pt-10">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div className="card px-6 py-2">
            <dl>
              <div className={item}><Phone className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><div><dt className="text-sm text-ink-2">{d.contact.phone}</dt><dd><TrackLink event="phone_click" params={{ place: "contact" }} href={`tel:${c.phone}`} className="text-xl font-extrabold hover:text-brand">{c.phoneDisplay}</TrackLink></dd></div></div>
              <div className={item}><MapPin className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><div><dt className="text-sm text-ink-2">{d.contact.address}</dt><dd className="font-semibold">{d.contact.city}{address ? `, ${address}` : <>, <Todo>TO‘LDIRING: to‘liq manzil</Todo></>}</dd></div></div>
              <div className={item}><Clock className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><div><dt className="text-sm text-ink-2">{d.contact.hours}</dt><dd className="font-semibold">{hours ?? <Todo>TO‘LDIRING</Todo>}</dd></div></div>
              <div className={item}><Mail className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><div><dt className="text-sm text-ink-2">{d.contact.email}</dt><dd className="font-semibold">{c.email ? <a href={`mailto:${c.email}`} className="hover:text-brand">{c.email}</a> : <Todo>TO‘LDIRING</Todo>}</dd></div></div>
              <div className={item}><Send className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><div><dt className="text-sm text-ink-2">{d.contact.telegram}</dt><dd className="font-semibold">{c.telegramUrl ? <TrackLink event="telegram_click" params={{ place: "contact" }} href={c.telegramUrl} target="_blank" rel="noopener" className="hover:text-brand">Telegram</TrackLink> : <Todo>TO‘LDIRING</Todo>}</dd></div></div>
            </dl>
          </div>
          <div className="card overflow-hidden">
            <iframe
              title={d.contact.mapTitle}
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
              className="h-[340px] w-full border-0 md:h-full md:min-h-[380px]"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-wrap gap-4 p-4 text-sm font-bold">
              <a href={`https://yandex.uz/maps/?pt=${lng},${lat}&z=17&l=map`} target="_blank" rel="noopener" className="text-brand hover:underline">{d.contact.openMap}: Yandex</a>
              <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noopener" className="text-brand hover:underline">{d.contact.openMap}: Google</a>
            </div>
          </div>
        </div>
      </section>
      <section className="section !pt-0">
        <div className="container-x">
          <h2 className="h2">{d.contact.managersTitle}</h2>
          <p className="mt-4"><Rich text={d.contact.managersTodo} /></p>
        </div>
      </section>
      <section id="ariza-forma" className="section scroll-mt-20 bg-white">
        <div className="container-x max-w-3xl">
          <h2 className="h2 mb-6">{d.contact.formTitle}</h2>
          <LeadForm {...formProps(lang)} />
        </div>
      </section>
    </>
  );
}
