"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, ArrowRight } from "lucide-react";
import { annuity, type ClientType } from "@/lib/calc";
import { num, parseNum } from "@/lib/format";
import { track } from "@/lib/track";
import type { Dict } from "@/lib/i18n";
import { Todo } from "./Rich";

export type CalcModel = { slug: string; name: string; priceFrom: number | null };
export type CalcLeasing = {
  termMinMonths: number; termMaxMonths: number; termStepMonths: number;
  downMinPercent: number; downMaxPercent: number;
  annualRatePercent: Record<string, number>; ratesConfirmed: boolean;
  defaultManualPrice: number; priceMin: number; priceMax: number;
};
export type PrefillDetail = { model: string; type: ClientType; price: number; down: number; term: number };

type Props = {
  lang: string;
  t: Dict["calc"];
  sum: string;
  monthsLabel: string;
  leasing: CalcLeasing;
  models: CalcModel[];
  initialModel?: string;
  initialType?: ClientType;
  govAvailable: boolean;
  applyHref: string;
  idPrefix?: string;
};

export function Calculator({ lang, t, sum, monthsLabel, leasing, models, initialModel = "", initialType = "individual", govAvailable, applyHref, idPrefix = "calc" }: Props) {
  const initial = models.find((m) => m.slug === initialModel);
  const [type, setType] = useState<ClientType>(initialType === "gov" && !govAvailable ? "individual" : initialType);
  const [model, setModel] = useState(initialModel);
  const [price, setPrice] = useState(initial?.priceFrom ?? leasing.defaultManualPrice);
  const [downPct, setDownPct] = useState(Math.max(leasing.downMinPercent, 20));
  const [term, setTerm] = useState(leasing.termMaxMonths);
  const [showTable, setShowTable] = useState(false);
  const touched = useRef(false);

  const effectiveDown = type === "gov" ? 0 : downPct;
  const rate = leasing.annualRatePercent[type] ?? leasing.annualRatePercent.individual;
  const safePrice = Math.min(Math.max(price || 0, 0), leasing.priceMax);
  const res = useMemo(() => annuity({ price: safePrice, downPercent: effectiveDown, termMonths: term, annualRatePercent: rate }), [safePrice, effectiveDown, term, rate]);
  const selected = models.find((m) => m.slug === model);
  const priceMissing = !!model && !selected?.priceFrom;

  // calc_used — birinchi o‘zgarishda va keyin 1,5 s jimlikdan so‘ng
  useEffect(() => {
    if (!touched.current) return;
    const id = setTimeout(() => track("calc_used", { model: model || "manual", client_type: type, price: safePrice, down_percent: effectiveDown, term_months: term }), 1500);
    return () => clearTimeout(id);
  }, [model, type, safePrice, effectiveDown, term]);
  const touch = () => { touched.current = true; };

  const onModel = (slug: string) => {
    touch();
    setModel(slug);
    const m = models.find((x) => x.slug === slug);
    if (m?.priceFrom) setPrice(m.priceFrom);
  };

  const qs = new URLSearchParams({ model: model || "", type, price: String(safePrice), down: String(effectiveDown), term: String(term) });
  const pdfHref = `/api/schedule/?${qs.toString()}&lang=${lang}`;

  const apply = () => {
    const detail: PrefillDetail = { model, type, price: safePrice, down: effectiveDown, term };
    track("calc_apply_click", detail);
    const form = document.getElementById("ariza-forma");
    if (form) {
      window.dispatchEvent(new CustomEvent<PrefillDetail>("afl:prefill", { detail }));
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(() => (form.querySelector("input[name=name]") as HTMLInputElement | null)?.focus({ preventScroll: true }), 500);
    } else {
      window.location.href = `${applyHref}?${qs.toString()}`;
    }
  };

  const types: ClientType[] = govAvailable ? ["individual", "legal", "gov"] : ["individual", "legal"];
  const terms: number[] = [];
  for (let m = leasing.termMinMonths; m <= leasing.termMaxMonths; m += leasing.termStepMonths) terms.push(m);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
      <div className="card p-5 md:p-7">
        <fieldset>
          <legend className="field-label">{t.clientType}</legend>
          <div className="flex flex-wrap gap-2">
            {types.map((ct) => (
              <label key={ct} className={`cursor-pointer rounded-xl border-[1.5px] px-3.5 py-2.5 text-[15px] font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${type === ct ? "border-brand bg-brand-50 text-brand" : "border-line bg-white"}`}>
                <input type="radio" name={`${idPrefix}-type`} value={ct} checked={type === ct} onChange={() => { touch(); setType(ct); }} className="sr-only" />
                {t.types[ct]}
              </label>
            ))}
          </div>
          {type === "gov" && <p className="mt-2 text-sm font-semibold text-brand">{t.govNote}</p>}
        </fieldset>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-model`} className="field-label">{t.model}</label>
            <select id={`${idPrefix}-model`} className="field" value={model} onChange={(e) => onModel(e.target.value)}>
              <option value="">{t.manual}</option>
              {models.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-price`} className="field-label">{t.price}</label>
            <input
              id={`${idPrefix}-price`}
              className="field tabular-nums"
              inputMode="numeric"
              autoComplete="off"
              value={price ? num(price) : ""}
              onChange={(e) => { touch(); setPrice(Math.min(parseNum(e.target.value), leasing.priceMax)); }}
              aria-describedby={priceMissing ? `${idPrefix}-price-note` : undefined}
            />
          </div>
        </div>
        {priceMissing && <p id={`${idPrefix}-price-note`} className="mt-2 text-sm text-ink-2">{t.priceUnknown} <Todo>TO‘LDIRING: narx</Todo></p>}

        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor={`${idPrefix}-down`} className="field-label !mb-0">{t.down}</label>
            <output htmlFor={`${idPrefix}-down`} className="text-right font-bold tabular-nums">
              {effectiveDown}% · {num(res.down)} {sum}
            </output>
          </div>
          <input
            id={`${idPrefix}-down`}
            type="range"
            min={leasing.downMinPercent}
            max={leasing.downMaxPercent}
            step={5}
            value={effectiveDown || leasing.downMinPercent}
            disabled={type === "gov"}
            onChange={(e) => { touch(); setDownPct(Number(e.target.value)); }}
            aria-valuetext={`${effectiveDown}%, ${num(res.down)} ${sum}`}
          />
          <div className="flex justify-between text-xs text-ink-2"><span>{leasing.downMinPercent}%</span><span>{leasing.downMaxPercent}%</span></div>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${idPrefix}-term`} className="field-label !mb-0">{t.term}</label>
            <output htmlFor={`${idPrefix}-term`} className="font-bold tabular-nums">{term} {monthsLabel}</output>
          </div>
          <input
            id={`${idPrefix}-term`}
            type="range"
            min={leasing.termMinMonths}
            max={leasing.termMaxMonths}
            step={leasing.termStepMonths}
            value={term}
            list={`${idPrefix}-terms`}
            onChange={(e) => { touch(); setTerm(Number(e.target.value)); }}
            aria-valuetext={`${term} ${monthsLabel}`}
          />
          <datalist id={`${idPrefix}-terms`}>{terms.map((m) => <option key={m} value={m} />)}</datalist>
          <div className="flex justify-between text-xs text-ink-2"><span>{leasing.termMinMonths}</span><span>{leasing.termMaxMonths}</span></div>
        </div>
      </div>

      <div className="card flex flex-col bg-ink p-5 text-white md:p-7" aria-live="polite">
        <p className="text-white/75">{t.monthly}</p>
        <p className="mt-1 text-[clamp(2rem,1.5rem+2vw,2.75rem)] font-extrabold tabular-nums leading-tight">
          {num(res.monthly)} <span className="text-xl font-bold text-white/80">{sum}</span>
        </p>
        <dl className="mt-5 space-y-2.5 border-t border-white/15 pt-5 text-[15px]">
          <Row k={t.financed} v={`${num(res.financed)} ${sum}`} />
          <Row k={t.total} v={`${num(res.total)} ${sum}`} />
          <Row k={t.overpay} v={`${num(res.overpay)} ${sum}`} />
          <div className="flex justify-between gap-3">
            <dt className="text-white/75">{t.rate}</dt>
            <dd className="text-right font-semibold tabular-nums">
              {num(rate, Number.isInteger(rate) ? 0 : 1)}%
              {!leasing.ratesConfirmed && <span className="ml-1.5"><Todo>TASDIQLANG: stavka</Todo></span>}
            </dd>
          </div>
        </dl>
        <div className="mt-auto pt-6">
          <button type="button" className="btn btn-accent w-full" onClick={apply}>
            {t.applyWith} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" className="btn btn-onDark !min-h-11 text-sm" aria-expanded={showTable} aria-controls={`${idPrefix}-schedule`} onClick={() => setShowTable((v) => !v)}>
              <FileText className="h-4 w-4" aria-hidden="true" /> {showTable ? t.hideSchedule : t.showSchedule}
            </button>
            <a className="btn btn-onDark !min-h-11 text-sm" href={pdfHref} onClick={() => track("document_download", { document: "lease_schedule", model: model || "manual" })}>
              <Download className="h-4 w-4" aria-hidden="true" /> PDF
              <span className="sr-only">{t.pdf}</span>
            </a>
          </div>
        </div>
      </div>

      <p className="text-sm text-ink-2 lg:col-span-2">{t.disclaimer}</p>

      {showTable && (
        <div id={`${idPrefix}-schedule`} className="card overflow-hidden lg:col-span-2">
          <h3 className="px-5 pt-5 text-lg font-bold">{t.scheduleTitle}</h3>
          <div className="max-h-[420px] overflow-auto p-5 pt-3" tabIndex={0} role="region" aria-label={t.scheduleTitle}>
            <table className="w-full min-w-[560px] text-right text-sm tabular-nums">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-line text-ink-2">
                  <th scope="col" className="py-2 text-left font-semibold">{t.table.n}</th>
                  <th scope="col" className="py-2 font-semibold">{t.table.payment}</th>
                  <th scope="col" className="py-2 font-semibold">{t.table.principal}</th>
                  <th scope="col" className="py-2 font-semibold">{t.table.interest}</th>
                  <th scope="col" className="py-2 font-semibold">{t.table.balance}</th>
                </tr>
              </thead>
              <tbody>
                {res.rows.map((r) => (
                  <tr key={r.n} className="border-b border-line/60">
                    <td className="py-1.5 text-left">{r.n}</td>
                    <td>{num(r.payment)}</td>
                    <td>{num(r.principal)}</td>
                    <td>{num(r.interest)}</td>
                    <td>{num(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-white/75">{k}</dt>
      <dd className="text-right font-semibold tabular-nums">{v}</dd>
    </div>
  );
}
