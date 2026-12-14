"use client";
import { useMemo, useState } from "react";
import { ModelCard, type CardModel, type CardText } from "./ModelCard";
import type { Dict } from "@/lib/i18n";
import { fill } from "@/lib/t";

type M = CardModel & { seats: number | null; powerKw: number | null; popular: boolean };
type Sort = "popular" | "rangeDesc" | "priceAsc" | "powerDesc";

export function Catalog({ lang, models, t, card }: { lang: string; models: M[]; t: Dict["models"]; card: CardText }) {
  const [brand, setBrand] = useState("");
  const [body, setBody] = useState("");
  const [seats, setSeats] = useState("");
  const [rangeMin, setRangeMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [sort, setSort] = useState<Sort>("popular");

  const brands = [...new Set(models.map((m) => m.brand))].sort();
  const bodies = [...new Set(models.map((m) => m.body).filter(Boolean))] as string[];
  const seatOpts = [...new Set(models.map((m) => m.seats).filter(Boolean))].sort() as number[];
  const anyPrice = models.some((m) => m.priceFrom);

  const list = useMemo(() => {
    const r = models.filter(
      (m) =>
        (!brand || m.brand === brand) &&
        (!body || m.body === body) &&
        (!seats || m.seats === Number(seats)) &&
        (!rangeMin || (m.rangeKm ?? 0) >= Number(rangeMin)) &&
        (!priceMax || (m.priceFrom != null && m.priceFrom <= Number(priceMax)))
    );
    const by: Record<Sort, (a: M, b: M) => number> = {
      popular: (a, b) => Number(b.popular) - Number(a.popular),
      rangeDesc: (a, b) => (b.rangeKm ?? 0) - (a.rangeKm ?? 0),
      priceAsc: (a, b) => (a.priceFrom ?? Infinity) - (b.priceFrom ?? Infinity),
      powerDesc: (a, b) => (b.powerKw ?? 0) - (a.powerKw ?? 0),
    };
    return [...r].sort(by[sort]);
  }, [models, brand, body, seats, rangeMin, priceMax, sort]);

  const reset = () => { setBrand(""); setBody(""); setSeats(""); setRangeMin(""); setPriceMax(""); };
  const sel = "field !min-h-11 !py-2";

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <form className="card h-fit space-y-4 p-5" aria-label={t.filters} onSubmit={(e) => e.preventDefault()}>
        <h2 className="text-lg font-extrabold">{t.filters}</h2>
        <F id="f-brand" label={t.brand}>
          <select id="f-brand" className={sel} value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="">{t.any}</option>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
        </F>
        <F id="f-body" label={t.body}>
          <select id="f-body" className={sel} value={body} onChange={(e) => setBody(e.target.value)}>
            <option value="">{t.any}</option>
            {bodies.map((b) => <option key={b} value={b}>{t.bodyTypes[b as keyof typeof t.bodyTypes]}</option>)}
          </select>
        </F>
        <F id="f-seats" label={t.seats}>
          <select id="f-seats" className={sel} value={seats} onChange={(e) => setSeats(e.target.value)}>
            <option value="">{t.any}</option>
            {seatOpts.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </F>
        <F id="f-range" label={t.rangeMin}>
          <select id="f-range" className={sel} value={rangeMin} onChange={(e) => setRangeMin(e.target.value)}>
            <option value="">{t.any}</option>
            {[400, 450, 500, 550, 600].map((v) => <option key={v} value={v}>{v}+</option>)}
          </select>
        </F>
        {anyPrice && (
          <F id="f-price" label={t.priceMax}>
            <input id="f-price" className={sel} inputMode="numeric" value={priceMax} onChange={(e) => setPriceMax(e.target.value.replace(/\D/g, ""))} />
          </F>
        )}
        <button type="button" className="btn btn-ghost w-full !min-h-11" onClick={reset}>{t.reset}</button>
      </form>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="font-semibold text-ink-2">{fill(t.found, { n: list.length })}</p>
          <div className="flex items-center gap-2">
            <label htmlFor="f-sort" className="text-sm font-semibold">{t.sort}</label>
            <select id="f-sort" className="field !min-h-10 !w-auto !py-1.5" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              {(Object.keys(t.sortOpts) as Sort[]).filter((k) => k !== "priceAsc" || anyPrice).map((k) => <option key={k} value={k}>{t.sortOpts[k]}</option>)}
            </select>
          </div>
        </div>
        {list.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((m) => (
              <li key={m.slug}><ModelCard m={m} t={card} headingLevel={2} detailHref={`/${lang}/elektromobillar/${m.slug}/`} applyHref={`/${lang}/ariza/?model=${m.slug}`} /></li>
            ))}
          </ul>
        ) : (
          <p className="card p-8 text-center text-ink-2">{t.empty}</p>
        )}
      </div>
    </div>
  );
}

function F({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return <div><label htmlFor={id} className="field-label">{label}</label>{children}</div>;
}
