import { MapPin, Clock, ExternalLink } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import { getData } from "@/lib/cms";
import { loc } from "@/lib/settings";

// Sahifa oxiridagi ofis xaritasi (OpenStreetMap, sekin yuklanadi). Koordinatalar: admin → “Kompaniya va aloqa”.
export async function OfficeMap({ lang }: { lang: Locale }) {
  const d = getDict(lang);
  const { site } = await getData();
  const c = site.company;
  const { lat, lng } = c.geo;
  const bbox = [lng - 0.008, lat - 0.004, lng + 0.008, lat + 0.004].join(",");
  const address = loc(c.address, lang);
  const hours = loc(c.hours, lang);
  const link = "inline-flex items-center gap-1.5 font-bold text-brand hover:underline";
  return (
    <section className="section !pt-0" aria-labelledby="map-h">
      <div className="container-x">
        <div className="card relative overflow-hidden p-0">
          <iframe
            title={d.contact.mapTitle}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
            className="block h-[320px] w-full border-0 md:h-[420px]"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <div className="border-t border-line bg-surface p-5 md:absolute md:bottom-5 md:left-5 md:max-w-sm md:rounded-2xl md:border md:shadow-lg">
            <h2 id="map-h" className="text-lg font-extrabold">{d.contact.address}</h2>
            <p className="relative mt-3 pl-7">
              <MapPin className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />
              {d.contact.city}{address ? `, ${address}` : ""}
            </p>
            {hours && (
              <p className="relative mt-2 pl-7 text-ink-2">
                <Clock className="absolute left-0 top-0.5 h-5 w-5 text-brand" aria-hidden="true" />
                <span className="sr-only">{d.contact.hours}: </span>{hours}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a href={`https://yandex.uz/maps/?pt=${lng},${lat}&z=17&l=map`} target="_blank" rel="noopener" className={link}>
                {d.contact.openMap}: Yandex <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a href={`https://www.google.com/maps?q=${lat},${lng}`} target="_blank" rel="noopener" className={link}>
                {d.contact.openMap}: Google <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
