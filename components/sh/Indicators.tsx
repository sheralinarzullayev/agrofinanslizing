import { CsvLink } from "./CsvLink";
// Aksiyadorlar sahifasi: “Asosiy ko‘rsatkichlar” — openinfo.uz yillik hisobotlaridan (lib/indicators.ts).
// Har bir ko‘rsatkich — alohida ustunli grafik (bitta o‘q), oxirgi yil qiymati yozilgan; qolganlari — ustun ustiga
// kursor/fokus bilan. To‘liq raqamlar — pastdagi jadvalda (grafikning jadval ko‘rinishi).
import type { Indicator } from "@/lib/indicators";
import { num } from "@/lib/format";
import type { Dict } from "@/lib/i18n";

type T = Dict["sh"]["ind"];
const bn = (thousand: number) => thousand / 1e6; // ming so‘m → mlrd so‘m
const fmt = (v: number) => num(v, Math.abs(v) < 10 ? 1 : 0);
const LAST = 6;

export function Bars({ title, unit, data, value, fmtV }: { title: string; unit: string; data: Indicator[]; value: (x: Indicator) => number; fmtV: (v: number) => string }) {
  const vals = data.map(value);
  const max = Math.max(0, ...vals);
  const min = Math.min(0, ...vals);
  const span = max - min || 1;
  const zero = (max / span) * 100; // nol chizig‘i — yuqoridan foizda
  const last = data[data.length - 1];
  return (
    <figure className="card p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-extrabold">{title}</span>
        <span className="text-sm text-ink-2">{unit}</span>
      </figcaption>
      <p className="mt-2 text-3xl font-extrabold tabular-nums">
        {fmtV(value(last))} <span className="text-base font-bold text-ink-2">{last.year}</span>
      </p>
      <div className="relative mt-5 h-36" aria-hidden="true">
        <div className="absolute inset-x-0 border-t border-line" style={{ top: `${zero}%` }} />
        <ul className="absolute inset-0 flex gap-2">
          {data.map((x, i) => {
            const v = vals[i];
            const h = (Math.abs(v) / span) * 100;
            const isLast = x === last;
            return (
              <li key={x.year} className="group relative flex-1">
                <span
                  className={`absolute inset-x-0 ${v >= 0 ? "rounded-t" : "rounded-b"} ${isLast ? "bg-brand" : "bg-brand/45"} transition group-hover:bg-brand`}
                  style={v >= 0 ? { bottom: `${100 - zero}%`, height: `max(${h}%, 2px)` } : { top: `${zero}%`, height: `max(${h}%, 2px)` }}
                />
                <span className="pointer-events-none absolute left-1/2 top-0 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-night px-2 py-1 text-xs font-bold text-white group-hover:block">
                  {x.year}: {fmtV(v)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <ul className="mt-2 flex gap-2 text-center text-xs text-ink-2 tabular-nums" aria-hidden="true">
        {data.map((x) => <li key={x.year} className="flex-1">{String(x.year).slice(2)}</li>)}
      </ul>
    </figure>
  );
}

export function Indicators({ data, t, csv }: { data: Indicator[]; t: T; csv?: { href: string; label: string } }) {
  if (!data.length) return null;
  const recent = data.slice(-LAST);
  const rows = [...data].reverse();
  return (
    <section aria-labelledby="ind-h" className="mt-10">
      <h2 id="ind-h" className="h2">{t.title}</h2>
      <p className="mt-2 text-ink-2">{t.lead}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Bars title={t.assets} unit={t.unit} data={recent} value={(x) => bn(x.assets)} fmtV={fmt} />
        <Bars title={t.equity} unit={t.unit} data={recent} value={(x) => bn(x.equity)} fmtV={fmt} />
        <Bars title={t.netProfit} unit={t.unit} data={recent} value={(x) => bn(x.netProfit)} fmtV={fmt} />
      </div>
      <details className="card mt-4 p-5">
        <summary className="cursor-pointer font-bold text-brand">{t.table}</summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm tabular-nums">
            <caption className="sr-only">{t.title}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-2">
                <th scope="col" className="py-2 pr-3 font-semibold">{t.year}</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">{t.assets}, {t.unit}</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">{t.equity}, {t.unit}</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold">{t.netProfit}, {t.unit}</th>
                <th scope="col" className="py-2 text-right font-semibold">{t.dividend}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.year} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2 pr-3 text-left font-bold">{x.year}</th>
                  <td className="py-2 pr-3 text-right">{num(bn(x.assets), 1)}</td>
                  <td className="py-2 pr-3 text-right">{num(bn(x.equity), 1)}</td>
                  <td className="py-2 pr-3 text-right">{num(bn(x.netProfit), 1)}</td>
                  <td className="py-2 text-right">{x.dividend == null ? "—" : num(x.dividend, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="mt-3 text-sm text-ink-2">{t.source}</p>
      {csv && <CsvLink {...csv} />}
    </section>
  );
}

/** “Dividendlar” sahifasi: bitta oddiy aksiyaga hisoblangan dividend, yillar bo‘yicha */
export function Dividends({ data, t }: { data: Indicator[]; t: T }) {
  const rows = data.filter((x) => x.dividend != null);
  if (!rows.length) return null;
  const recent = rows.slice(-10);
  const d2 = (v: number) => num(v, v > 0 && v < 100 ? 2 : 0);
  return (
    <section aria-labelledby="div-h" className="mb-10">
      <h2 id="div-h" className="h2">{t.divTitle}</h2>
      <p className="mt-2 text-ink-2">{t.divLead}</p>
      <div className="mt-5">
        <Bars title={t.divChart} unit={t.divUnit} data={recent} value={(x) => x.dividend ?? 0} fmtV={d2} />
      </div>
      <details className="card mt-4 p-5">
        <summary className="cursor-pointer font-bold text-brand">{t.table}</summary>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[320px] text-sm tabular-nums">
            <caption className="sr-only">{t.divTitle}</caption>
            <thead>
              <tr className="border-b border-line text-left text-ink-2">
                <th scope="col" className="py-2 pr-3 font-semibold">{t.year}</th>
                <th scope="col" className="py-2 text-right font-semibold">{t.dividend}</th>
              </tr>
            </thead>
            <tbody>
              {[...rows].reverse().map((x) => (
                <tr key={x.year} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2 pr-3 text-left font-bold">{x.year}</th>
                  <td className="py-2 text-right">{num(x.dividend!, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="mt-3 text-sm text-ink-2">{t.divNote} {t.source}</p>
    </section>
  );
}
