"use client";
import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import { num, parseNum } from "@/lib/format";
import { Todo } from "./Rich";

type D = { kmPerMonth: number; petrolLitersPer100: number; petrolPricePerLiter: number | null; evKwhPer100: number; electricityPricePerKwh: number | null };
export function FuelCompare({ t, sum, d }: { t: Dict["fuel"]; sum: string; d: D }) {
  const [km, setKm] = useState(String(d.kmPerMonth));
  const [pc, setPc] = useState(String(d.petrolLitersPer100));
  const [pp, setPp] = useState(d.petrolPricePerLiter ? String(d.petrolPricePerLiter) : "");
  const [ec, setEc] = useState(String(d.evKwhPer100));
  const [ep, setEp] = useState(d.electricityPricePerKwh ? String(d.electricityPricePerKwh) : "");
  const n = (s: string) => Number(s.replace(",", ".")) || 0;
  const ready = n(pp) > 0 && n(ep) > 0;
  const petrol = (n(km) / 100) * n(pc) * n(pp);
  const ev = (n(km) / 100) * n(ec) * n(ep);
  const fields: [string, string, string, (v: string) => void, boolean][] = [
    ["fc-km", t.km, km, setKm, true],
    ["fc-pc", t.petrolCons, pc, setPc, false],
    ["fc-pp", t.petrolPrice, pp, setPp, true],
    ["fc-ec", t.evCons, ec, setEc, false],
    ["fc-ep", t.evPrice, ep, setEp, true],
  ];
  return (
    <div className="card p-5 md:p-7">
      <h2 className="text-2xl font-extrabold">{t.title}</h2>
      <p className="mt-1 text-ink-2">{t.lead}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {fields.map(([id, label, v, set, int]) => (
          <div key={id}>
            <label htmlFor={id} className="field-label text-sm">{label}</label>
            <input id={id} className="field tabular-nums" inputMode="decimal" value={int && v ? num(parseNum(v)) : v} onChange={(e) => set(int ? String(parseNum(e.target.value)) : e.target.value.replace(/[^\d.,]/g, ""))} />
          </div>
        ))}
      </div>
      {!d.petrolPricePerLiter && <p className="mt-2 text-sm"><Todo>TASDIQLANG: benzin va elektr narxining standart qiymati</Todo></p>}
      <dl className="mt-5 grid gap-3 sm:grid-cols-3" aria-live="polite">
        <div className="rounded-xl bg-bg p-4"><dt className="text-sm text-ink-2">{t.petrolCost}</dt><dd className="text-xl font-extrabold tabular-nums">{ready ? `${num(petrol)} ${sum}` : "—"}</dd></div>
        <div className="rounded-xl bg-bg p-4"><dt className="text-sm text-ink-2">{t.evCost}</dt><dd className="text-xl font-extrabold tabular-nums">{ready ? `${num(ev)} ${sum}` : "—"}</dd></div>
        <div className="rounded-xl bg-brand-50 p-4"><dt className="text-sm text-brand">{t.saving}</dt><dd className="text-xl font-extrabold tabular-nums text-brand">{ready ? `${num(petrol - ev)} ${sum}` : t.fill}</dd></div>
      </dl>
      <p className="mt-3 text-sm text-ink-2">{t.note}</p>
    </div>
  );
}
