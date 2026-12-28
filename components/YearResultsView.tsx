// “Yil yakunlari” sahifasi: yil raqamlarda (lib/year-results.ts). Raqamlar sanab chiqadi, oylik faollik ustunlari o‘sib chiqadi.
import Link from "next/link";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import type { Dict, Locale } from "@/lib/i18n";
import type { YearResults } from "@/lib/year-results";
import { CountUp } from "@/components/CountUp";
import { num } from "@/lib/format";
import { plural } from "@/lib/plural";
import { href } from "@/lib/routes";

const MONTHS: Record<Locale, string> = { uz: "uz-Latn", oz: "uz-Cyrl", ru: "ru", en: "en" };
const bn = (thousand: number) => thousand / 1e6;

export function YearResultsView({ r, lang, d }: { r: YearResults; lang: Locale; d: Dict }) {
  const t = d.results;
  const yearHref = (y: number) => (y === r.years[0] ? href(lang, "results") : `${href(lang, "results")}${y}/`);
  const stats = [
    { v: r.year - 2006, label: plural(t.inMarket, r.year - 2006, lang) },
    { v: r.docs, label: plural(t.docs, r.docs, lang) },
    { v: r.facts, label: plural(t.facts, r.facts, lang) },
    { v: r.reports, label: plural(t.reports, r.reports, lang) },
    { v: r.meetings, label: plural(t.meetings, r.meetings, lang) },
    { v: r.news, label: plural(t.news, r.news, lang) },
    { v: r.promos, label: plural(t.promos, r.promos, lang) },
    ...(!r.finished ? [{ v: r.models, label: plural(t.models, r.models, lang) }] : []),
  ].filter((x) => x.v > 0);
  const maxM = Math.max(1, ...r.months);
  const monthName = (i: number) => new Date(Date.UTC(2020, i, 1)).toLocaleString(MONTHS[lang], { month: "short", timeZone: "UTC" }).replace(".", "");
  const fin = [
    r.assets && { title: t.assets, sub: r.assets.label === "year" ? t.atYearEnd : t.atQuarter.replace("{q}", String(r.assets.q)), value: bn(r.assets.value), prev: r.assets.prev != null ? bn(r.assets.prev) : null, unit: t.unit },
    r.netProfit && { title: t.netProfit, sub: r.netProfit.label === "year" ? t.forYear : t.ytdQuarter.replace("{q}", String(r.netProfit.q)), value: bn(r.netProfit.value), prev: r.netProfit.prev != null ? bn(r.netProfit.prev) : null, unit: t.unit },
    r.dividend && { title: t.dividend, sub: t.dividendFor.replace("{year}", String(r.dividend.year)), value: r.dividend.value, prev: null, unit: t.som },
  ].filter(Boolean) as { title: string; sub: string; value: number; prev: number | null; unit: string }[];

  return (
    <>
      <section className="relative overflow-hidden bg-night text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand/40 blur-3xl" aria-hidden="true" />
        <div className="container-x relative py-14 md:py-20">
          <p className="font-bold uppercase tracking-widest text-white/70">{t.eyebrow}</p>
          <h1 className="mt-2 text-6xl font-extrabold leading-none md:text-8xl">
            <span className="bg-gradient-to-r from-white to-[#ff8a8a] bg-clip-text text-transparent"><CountUp to={r.year} from={r.year - 20} eager /></span>
            <span className="mt-3 block text-2xl font-extrabold md:text-4xl">{t.title}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{r.finished ? t.lead : t.leadOngoing}</p>
          {r.years.length > 1 && (
            <nav aria-label={t.yearsNav} className="mt-8 flex flex-wrap gap-2">
              {r.years.map((y) => (
                <Link key={y} href={yearHref(y)} aria-current={y === r.year ? "page" : undefined}
                  className={`rounded-full px-4 py-1.5 text-sm font-bold ${y === r.year ? "bg-white text-night" : "bg-white/10 text-white hover:bg-white/20"}`}>{y}</Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="res-num">
        <div className="container-x">
          <h2 id="res-num" className="h2">{t.numbersTitle}</h2>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="card flex flex-col p-6">
                <dt className="text-ink-2">{s.label}</dt>
                <dd className="order-first text-5xl font-extrabold text-brand"><CountUp to={s.v} eager /></dd>
              </div>
            ))}
          </dl>
          {r.topFact && <p className="mt-6 text-ink-2">{t.topFact} <strong className="text-ink">{r.topFact.title}</strong> — {plural(t.times, r.topFact.count, lang).replace("{n}", String(r.topFact.count))}.</p>}
        </div>
      </section>

      {fin.length > 0 && (
        <section className="section !pt-0" aria-labelledby="res-fin">
          <div className="container-x">
            <h2 id="res-fin" className="h2">{t.finTitle}</h2>
            <dl className="mt-6 grid gap-4 md:grid-cols-3">
              {fin.map((f) => {
                const pct = f.prev ? ((f.value - f.prev) / Math.abs(f.prev)) * 100 : null;
                return (
                  <div key={f.title} className="card p-6">
                    <dt className="font-extrabold">{f.title} <span className="block text-sm font-normal text-ink-2">{f.sub}</span></dt>
                    <dd className="mt-3 text-4xl font-extrabold tabular-nums">{num(f.value, Math.abs(f.value) < 10 ? 2 : Math.abs(f.value) < 100 ? 1 : 0)} <span className="text-base font-bold text-ink-2">{f.unit}</span></dd>
                    {pct != null && Number.isFinite(pct) && (
                      <dd className={`mt-2 inline-flex items-center gap-1 text-sm font-bold ${pct >= 0 ? "text-[#1a7f37]" : "text-brand"}`}>
                        {pct >= 0 ? <TrendingUp className="h-4 w-4" aria-hidden="true" /> : <TrendingDown className="h-4 w-4" aria-hidden="true" />}
                        {pct >= 0 ? "+" : ""}{num(pct, Math.abs(pct) < 10 ? 1 : 0)}% <span className="font-normal text-ink-2">{t.vsPrev}</span>
                      </dd>
                    )}
                  </div>
                );
              })}
            </dl>
            <p className="mt-3 text-sm text-ink-2">{t.finSource}</p>
          </div>
        </section>
      )}

      {r.months.some(Boolean) && (
        <section className="section !pt-0" aria-labelledby="res-m">
          <div className="container-x">
            <h2 id="res-m" className="h2">{t.monthsTitle}</h2>
            <p className="mt-2 text-ink-2">{t.monthsLead}</p>
            <figure className="card mt-6 p-4 sm:p-6">
              <ul className="flex h-48 items-end gap-1 sm:gap-2" aria-hidden="true">
                {r.months.map((m, i) => (
                  <li key={i} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
                    <span className="mb-1 text-center text-[10px] font-bold text-ink-2 tabular-nums sm:text-xs">{m || ""}</span>
                    <span className="bar-grow block rounded-t bg-brand/70 transition group-hover:bg-brand" style={{ height: `max(${(m / maxM) * 85}%, ${m ? 4 : 1}px)`, animationDelay: `${i * 60}ms` }} />
                  </li>
                ))}
              </ul>
              <ul className="mt-2 flex gap-1 text-center text-[10px] capitalize text-ink-2 sm:gap-2 sm:text-xs" aria-hidden="true">
                {r.months.map((_, i) => <li key={i} className="min-w-0 flex-1 truncate">{monthName(i)}</li>)}
              </ul>
              <figcaption className="sr-only">{r.months.map((m, i) => `${monthName(i)}: ${m}`).join(", ")}</figcaption>
            </figure>
          </div>
        </section>
      )}

      <section className="section !pt-0">
        <div className="container-x flex flex-wrap gap-3">
          <Link href={href(lang, "shareholders")} className="btn btn-brand">{t.toShareholders}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <Link href={href(lang, "news")} className="btn btn-ghost">{t.toNews}</Link>
        </div>
      </section>
    </>
  );
}
