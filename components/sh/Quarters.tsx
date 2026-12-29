// Aksiyadorlar sahifasi: “Choraklik ko‘rsatkichlar” — openinfo.uz choraklik hisobotlaridan (lib/quarters.ts).
// O‘zgarish — o‘tgan yilning shu davriga nisbatan (bizdagi o‘sha chorak hisoboti; bo‘lmasa — hisobotdagi taqqoslash ustuni).
import type { Quarter } from "@/lib/quarters";
import type { Dict } from "@/lib/i18n";
import { num } from "@/lib/format";
import { CsvLink } from "./CsvLink";

type T = Dict["sh"]["quarters"];
const LAST = 8;
const bn = (thousand: number) => thousand / 1e6; // ming so‘m → mlrd so‘m
const fmt = (v: number) => num(bn(v), Math.abs(bn(v)) < 10 ? 2 : 1);

function Change({ cur, prev, t }: { cur: number; prev: number | null | undefined; t: T }) {
  if (prev == null || prev === 0) return <span className="text-ink-2">—</span>;
  const pct = ((cur - prev) / Math.abs(prev)) * 100;
  if (!Number.isFinite(pct)) return <span className="text-ink-2">—</span>;
  const up = pct > 0.05, down = pct < -0.05;
  const label = `${up ? "+" : ""}${num(pct, Math.abs(pct) < 10 ? 1 : 0)}%`;
  return (
    <span className={`whitespace-nowrap text-xs font-bold ${up ? "text-[#1a7f37]" : down ? "text-brand" : "text-ink-2"}`} title={t.vsPrev}>
      <span aria-hidden="true">{up ? "▲" : down ? "▼" : "•"}</span> {label}
      <span className="sr-only"> {t.vsPrev}</span>
    </span>
  );
}

export function Quarters({ data, t, csv }: { data: Quarter[]; t: T; csv?: { href: string; label: string } }) {
  if (!data.length) return null;
  const find = (y: number, q: number) => data.find((x) => x.year === y && x.q === q);
  const rows = data.slice(-LAST).reverse();
  return (
    <section className="mt-10" aria-labelledby="q-h">
      <h2 id="q-h" className="text-2xl font-extrabold">{t.title}</h2>
      <p className="mt-2 max-w-3xl text-ink-2">{t.lead}</p>
      <div className="relative mt-5 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[620px] text-sm tabular-nums">
          <caption className="sr-only">{t.title}</caption>
          <thead className="bg-bg text-left">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">{t.period}</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{t.assets}, {t.unit}</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{t.revenue}, {t.unit}</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{t.netProfit}, {t.unit}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => {
              const p = find(x.year - 1, x.q);
              return (
                <tr key={`${x.year}-${x.q}`} className="border-t border-line">
                  <th scope="row" className="whitespace-nowrap px-4 py-3 text-left font-bold">{t.label.replace("{q}", String(x.q)).replace("{year}", String(x.year))}</th>
                  <td className="px-4 py-3 text-right"><div className="font-semibold">{fmt(x.assets)}</div><Change cur={x.assets} prev={p?.assets} t={t} /></td>
                  <td className="px-4 py-3 text-right"><div className="font-semibold">{fmt(x.revenue)}</div><Change cur={x.revenue} prev={p?.revenue ?? x.revenuePrev} t={t} /></td>
                  <td className="px-4 py-3 text-right"><div className="font-semibold">{fmt(x.netProfit)}</div><Change cur={x.netProfit} prev={p?.netProfit ?? x.netProfitPrev} t={t} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-ink-2">{t.note}</p>
      {csv && <CsvLink {...csv} />}
    </section>
  );
}
