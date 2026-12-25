"use client";
// Interaktiv tashkiliy tuzilma: yuqori darajadagi bandlar ketma-ket (strelka bilan), har birining ichidagi
// bo‘linmalar bosilganda ochiladi. Klaviatura va ekran o‘qish dasturlari uchun — oddiy tugma va ro‘yxat (aria-expanded).
import { useState } from "react";
import { ChevronDown, ChevronsDown, ChevronsUp, User } from "lucide-react";

export type OrgNode = { id: string; title: string; person: string | null; note: string | null; children: OrgNode[] };
type T = { title: string; expand: string; collapse: string; units: string };

const allIds = (n: OrgNode[]): string[] => n.flatMap((x) => (x.children.length ? [x.id, ...allIds(x.children)] : []));

function Node({ n, open, toggle, level, units }: { n: OrgNode; open: Set<string>; toggle: (id: string) => void; level: number; units: string }) {
  const has = n.children.length > 0;
  const isOpen = open.has(n.id);
  const body = (
    <>
      <span className="block font-extrabold">{n.title}</span>
      {n.person && <span className="mt-1 flex items-center gap-1.5 text-sm text-ink-2"><User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{n.person}</span>}
      {n.note && <span className="mt-1 block text-sm text-ink-2">{n.note}</span>}
    </>
  );
  const box = `w-full rounded-xl border bg-surface p-4 text-left ${level === 0 ? "border-brand/40 shadow-sm" : "border-line"}`;
  return (
    <li className={level > 0 ? "relative pl-6 before:absolute before:left-0 before:top-0 before:h-full before:border-l-2 before:border-line last:before:h-7 after:absolute after:left-0 after:top-7 after:w-5 after:border-t-2 after:border-line" : ""}>
      {has ? (
        <button type="button" onClick={() => toggle(n.id)} aria-expanded={isOpen} className={`${box} flex items-start justify-between gap-3 transition hover:border-brand`}>
          <span>{body}<span className="mt-2 block text-xs font-bold text-brand">{units}: {n.children.length}</span></span>
          <ChevronDown className={`mt-1 h-5 w-5 shrink-0 text-brand transition ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      ) : (
        <div className={box}>{body}</div>
      )}
      {has && isOpen && (
        <ul className="mt-3 space-y-3 pl-4">
          {n.children.map((c) => <Node key={c.id} n={c} open={open} toggle={toggle} level={level + 1} units={units} />)}
        </ul>
      )}
    </li>
  );
}

export function OrgChart({ nodes, t }: { nodes: OrgNode[]; t: T }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(nodes.length === 1 ? [nodes[0].id] : []));
  const ids = allIds(nodes);
  const toggle = (id: string) => setOpen((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  return (
    <section aria-labelledby="org-h" className="mb-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="org-h" className="h2">{t.title}</h2>
        {ids.length > 0 && (
          <div className="flex gap-2">
            <button type="button" onClick={() => setOpen(new Set(ids))} className="btn btn-ghost !min-h-10 !py-1.5 text-sm"><ChevronsDown className="h-4 w-4" aria-hidden="true" />{t.expand}</button>
            <button type="button" onClick={() => setOpen(new Set())} className="btn btn-ghost !min-h-10 !py-1.5 text-sm"><ChevronsUp className="h-4 w-4" aria-hidden="true" />{t.collapse}</button>
          </div>
        )}
      </div>
      <ol className="mt-5 space-y-2">
        {nodes.map((n, i) => (
          <li key={n.id}>
            <ul><Node n={n} open={open} toggle={toggle} level={0} units={t.units} /></ul>
            {i < nodes.length - 1 && <div className="mx-auto my-1 h-6 w-0.5 bg-brand/40" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </section>
  );
}
