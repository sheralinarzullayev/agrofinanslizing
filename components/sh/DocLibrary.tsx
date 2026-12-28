"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { DocView } from "@/lib/sh";
import { DocRow } from "./DocRow";

type Opt = { value: string; label: string };
type Labels = { inPdf: string; search: string; year: string; type: string; section: string; all: string; reset: string; found: string; none: string; download: string; published: string };

// Hujjatlar kutubxonasi: yil, tur, bo‘lim filtrlari va nom bo‘yicha qidiruv. Holat URL’da saqlanadi (?yil=&tur=&bolim=&q=).
export function DocLibrary({ docs, types, sections, t, textSearchUrl }: { docs: DocView[]; types: Opt[]; sections: Opt[]; t: Labels; textSearchUrl: string }) {
  const [q, setQ] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [section, setSection] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setQ(p.get("q") ?? ""); setYear(p.get("yil") ?? ""); setType(p.get("tur") ?? ""); setSection(p.get("bolim") ?? "");
  }, []);
  useEffect(() => {
    const p = new URLSearchParams();
    if (year) p.set("yil", year); if (type) p.set("tur", type); if (section) p.set("bolim", section); if (q.trim()) p.set("q", q.trim());
    const s = p.toString();
    window.history.replaceState(null, "", s ? `?${s}` : window.location.pathname);
  }, [q, year, type, section]);

  // PDF ichidagi matn bo‘yicha (server indeksi): 3+ belgi, 300 ms kutib
  const [hits, setHits] = useState<Map<string, string>>(new Map());
  useEffect(() => {
    const qq = q.trim();
    if (qq.length < 3) { setHits(new Map()); return; }
    const ctl = new AbortController();
    const tm = setTimeout(() => {
      fetch(`${textSearchUrl}?q=${encodeURIComponent(qq)}`, { signal: ctl.signal })
        .then((r) => (r.ok ? r.json() : { hits: [] }))
        .then((j: { hits: { id: string; snippet: string }[] }) => setHits(new Map(j.hits.map((h) => [h.id, h.snippet]))))
        .catch(() => {});
    }, 300);
    return () => { clearTimeout(tm); ctl.abort(); };
  }, [q, textSearchUrl]);

  const years = useMemo(() => [...new Set(docs.map((d) => d.year))].sort((a, b) => b - a), [docs]);
  const usedTypes = types.filter((o) => docs.some((d) => d.docType === o.value));
  const usedSections = sections.filter((o) => docs.some((d) => d.section === o.value));
  const needle = q.trim().toLocaleLowerCase();
  const list = docs.filter((d) =>
    (!year || String(d.year) === year) && (!type || d.docType === type) && (!section || d.section === section) &&
    (!needle || d.title.toLocaleLowerCase().includes(needle) || d.filename.includes(needle) || hits.has(d.id))
  );
  const active = !!(q || year || type || section);
  const sel = "w-full rounded-xl border border-line bg-surface px-3 py-2.5 font-semibold";

  return (
    <div>
      <div className="card grid gap-3 p-4 md:grid-cols-3">
        <label className="relative block md:col-span-3">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-2" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className={`${sel} pl-10 font-normal`} />
        </label>
        <label className="block">
          <span className="sr-only">{t.year}</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} className={sel}>
            <option value="">{t.year}: {t.all}</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">{t.type}</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className={sel}>
            <option value="">{t.type}: {t.all}</option>
            {usedTypes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">{t.section}</span>
          <select value={section} onChange={(e) => setSection(e.target.value)} className={sel}>
            <option value="">{t.section}: {t.all}</option>
            {usedSections.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold" aria-live="polite">{t.found.replace("{n}", String(list.length))}</p>
        {active && (
          <button type="button" onClick={() => { setQ(""); setYear(""); setType(""); setSection(""); }} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            <X className="h-4 w-4" aria-hidden="true" />{t.reset}
          </button>
        )}
      </div>

      {list.length ? (
        <ul className="mt-2 divide-y divide-line">
          {list.map((d) => <DocRow key={d.id} doc={d} downloadLabel={t.download} publishedLabel={t.published} showSection snippet={hits.get(d.id)} snippetLabel={t.inPdf} needle={q.trim()} />)}
        </ul>
      ) : (
        <p className="card mt-4 p-6 text-ink-2">{t.none}</p>
      )}
    </div>
  );
}
