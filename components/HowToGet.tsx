// Aloqa sahifasi: “Ofisga qanday kelish” — metro, mo‘ljal, mashina qo‘yish joyi, kirish fotosi (admin → Kompaniya),
// “Yandex Go’da taksi” va “Yo‘lni ko‘rsatish” tugmalari (xaritadagi nuqtadan).
import { CarTaxiFront, Navigation, ParkingSquare, TrainFront, Landmark } from "lucide-react";
import type { Site } from "@/lib/cms";
import type { Locale } from "@/lib/i18n";
import { loc } from "@/lib/settings";
import { yandexGo, yandexRoute } from "@/lib/map";
import { Photo } from "@/components/Photo";
import { TrackLink } from "@/components/TrackLink";

type T = { title: string; metro: string; landmark: string; parking: string; taxi: string; route: string };

export function HowToGet({ c, lang, t }: { c: Site["company"]; lang: Locale; t: T }) {
  const { lat, lng } = c.geo;
  const rows = [
    { Icon: TrainFront, label: t.metro, v: loc(c.howTo.metro, lang) },
    { Icon: Landmark, label: t.landmark, v: loc(c.howTo.landmark, lang) },
    { Icon: ParkingSquare, label: t.parking, v: loc(c.howTo.parking, lang) },
  ].filter((r) => r.v);
  const photo = c.howTo.photo;
  return (
    <section className="section !pt-0" aria-labelledby="howto-h">
      <div className="container-x">
        <div className={`card grid overflow-hidden ${photo ? "md:grid-cols-[1.2fr_1fr]" : ""}`}>
          <div className="p-6 md:p-8">
            <h2 id="howto-h" className="h2">{t.title}</h2>
            {rows.length > 0 && (
              <dl className="mt-5 grid gap-4">
                {rows.map(({ Icon, label, v }) => (
                  <div key={label} className="flex gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand" aria-hidden="true"><Icon className="h-5 w-5" /></span>
                    <div><dt className="text-sm text-ink-2">{label}</dt><dd className="font-semibold">{v}</dd></div>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <TrackLink event="taxi_click" params={{ place: "contact" }} href={yandexGo(lat, lng)} target="_blank" rel="noopener" className="btn btn-accent">
                <CarTaxiFront className="h-5 w-5" aria-hidden="true" />{t.taxi}
              </TrackLink>
              <TrackLink event="route_click" params={{ place: "contact" }} href={yandexRoute(lat, lng)} target="_blank" rel="noopener" className="btn btn-ghost">
                <Navigation className="h-5 w-5" aria-hidden="true" />{t.route}
              </TrackLink>
            </div>
          </div>
          {photo && <Photo img={photo} lang={lang} sizes="(min-width: 768px) 40vw, 100vw" className="h-full max-h-[420px] w-full object-cover" />}
        </div>
      </div>
    </section>
  );
}
