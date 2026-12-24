"use client";
// Viloyat menejerlari: O‘zbekiston xaritasi (14 hudud) + tanlangan hudud menejerlari.
// Xarita bilan bir qatorda oddiy ro‘yxat (select) ham bor — klaviatura, ekran o‘qish dasturi va kichik ekranlar uchun.
import { useState } from "react";
import { Phone, Send, MapPin } from "lucide-react";
import { MAP_H, MAP_W, REGIONS, type RegionId } from "@/lib/uz-regions";

export type MgrView = { name: string; phone: string; phoneDisplay: string; regions: RegionId[]; telegramUrl: string | null };
type T = { select: string; hint: string; none: string; manager: string };

export function ManagersMap({ managers, names, t, office }: { managers: MgrView[]; names: Record<RegionId, string>; t: T; office: { phone: string; display: string } }) {
  const has = new Set(managers.flatMap((m) => m.regions));
  const [sel, setSel] = useState<RegionId>(has.has("TK") ? "TK" : (REGIONS.find((r) => has.has(r.id))?.id ?? "TK"));
  const list = managers.filter((m) => m.regions.includes(sel));
  const tk = REGIONS.find((r) => r.id === "TK")!;

  const fill = (id: RegionId) =>
    id === sel ? "fill-brand stroke-white" : has.has(id) ? "fill-brand-50 stroke-brand hover:fill-brand/40" : "fill-surface stroke-grey hover:fill-brand/15";
  const pick = (id: RegionId) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": names[id],
    "aria-pressed": id === sel,
    onClick: () => setSel(id),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(id); }
    },
  });

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="card p-4 md:p-6">
        <label htmlFor="mgr-region" className="text-sm text-ink-2">{t.select}</label>
        <select id="mgr-region" value={sel} onChange={(e) => setSel(e.target.value as RegionId)} className="field mt-1">
          {REGIONS.map((r) => (
            <option key={r.id} value={r.id}>{names[r.id]}{has.has(r.id) ? " ●" : ""}</option>
          ))}
        </select>
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="mgr-map mt-4 h-auto w-full select-none" role="group" aria-label={t.hint}>
          {REGIONS.map((r) => (
            <path key={r.id} d={r.d} className={`cursor-pointer transition-colors [stroke-linejoin:round] [stroke-width:1.5] ${fill(r.id)}`} {...pick(r.id)}>
              <title>{names[r.id]}</title>
            </path>
          ))}
          {/* Toshkent shahri xaritada juda kichik — ustiga bosiladigan nuqta */}
          <circle cx={tk.cx} cy={tk.cy} r={9} className={`cursor-pointer [stroke-width:2] ${sel === "TK" ? "fill-brand stroke-white" : "fill-brand-dark stroke-white"}`} {...pick("TK")}>
            <title>{names.TK}</title>
          </circle>
        </svg>
        <p className="mt-2 text-sm text-ink-2">{t.hint}</p>
      </div>

      <div className="card p-5 md:p-6" aria-live="polite">
        <h3 className="flex items-start gap-2 text-xl font-extrabold"><MapPin className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{names[sel]}</h3>
        {list.length ? (
          <ul className="mt-4 divide-y divide-line">
            {list.map((m) => (
              <li key={m.name + m.phone} className="py-3">
                <p className="text-sm text-ink-2">{t.manager}</p>
                <p className="font-extrabold">{m.name}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <a href={`tel:${m.phone}`} className="btn btn-brand !min-h-10 !py-1.5 text-sm"><Phone className="h-4 w-4" aria-hidden="true" />{m.phoneDisplay}</a>
                  {m.telegramUrl && (
                    <a href={m.telegramUrl} target="_blank" rel="noopener" className="btn btn-ghost !min-h-10 !py-1.5 text-sm"><Send className="h-4 w-4" aria-hidden="true" />Telegram</a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <p className="text-ink-2">{t.none}</p>
            <a href={`tel:${office.phone}`} className="btn btn-brand mt-3 !min-h-10 !py-1.5 text-sm"><Phone className="h-4 w-4" aria-hidden="true" />{office.display}</a>
          </div>
        )}
      </div>
    </div>
  );
}
