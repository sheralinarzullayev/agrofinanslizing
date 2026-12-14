import Link from "next/link";
import { BatteryCharging, Gauge } from "lucide-react";
import { CarArt } from "./CarArt";
import { Todo } from "./Rich";
import { num, dec } from "@/lib/format";
import { fill } from "@/lib/t";

export type CardModel = { slug: string; name: string; brand: string; body: string | null; rangeKm: number | null; batteryKwh: number | null; priceFrom: number | null; monthlyFrom: number | null; image?: { url: string; alt: string } };
export type CardText = { priceFrom: string; monthlyFrom: string; sum: string; more: string; calculate: string; km: string; kwh: string; bodyLabel?: string };

export function ModelCard({ m, t, detailHref, headingLevel = 3 }: { m: CardModel; t: CardText; detailHref: string | null; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="card group relative flex h-full flex-col overflow-hidden">
      <div className="relative bg-gradient-to-b from-brand-50 to-white px-6 pt-6">
        {m.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.image.url} alt={m.image.alt} loading="lazy" decoding="async" width={640} height={320} className="aspect-[2/1] h-auto w-full object-contain" />
        ) : (
          <CarArt seed={m.slug} body={m.body} className="h-auto w-full" />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-lg font-extrabold leading-snug">
          {detailHref ? <Link href={detailHref} className="hover:text-brand">{m.name}</Link> : m.name}
        </H>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
          <li className="inline-flex items-center gap-1.5"><Gauge className="h-4 w-4 text-brand" aria-hidden="true" />{m.rangeKm ? `${num(m.rangeKm)} ${t.km}` : <Todo>TO‘LDIRING</Todo>}</li>
          {m.batteryKwh && <li className="inline-flex items-center gap-1.5"><BatteryCharging className="h-4 w-4 text-brand" aria-hidden="true" />{dec(m.batteryKwh)} {t.kwh}</li>}
        </ul>
        <div className="mt-4 space-y-0.5">
          <p className="font-bold">{m.priceFrom ? fill(t.priceFrom, { x: `${num(m.priceFrom)} ${t.sum}` }) : <>{fill(t.priceFrom, { x: "…" })} <Todo>TO‘LDIRING: narx</Todo></>}</p>
          {m.monthlyFrom && <p className="text-sm font-semibold text-brand">{fill(t.monthlyFrom, { x: `${num(m.monthlyFrom)} ${t.sum}` })}</p>}
        </div>
        {detailHref && (
          <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
            <Link href={detailHref} className="btn btn-ghost !min-h-11 text-sm">{t.more}<span className="sr-only">: {m.name}</span></Link>
            <Link href={`${detailHref}#kalkulyator`} className="btn btn-brand !min-h-11 text-sm">{t.calculate}<span className="sr-only">: {m.name}</span></Link>
          </div>
        )}
      </div>
    </article>
  );
}
