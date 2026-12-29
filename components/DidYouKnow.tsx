"use client";
// Bosh sahifa: “Bilasizmi?” — har kuni elektromobillar haqida bitta fakt (Toshkent sanasi bo‘yicha almashadi).
// “Yana bir fakt” tugmasi navbatdagisini ko‘rsatadi. Faktlar — admin → Sayt matnlari → “Matnlar: bosh sahifa…” → “Bilasizmi?”.
import { useEffect, useState } from "react";
import { Lightbulb, RefreshCw } from "lucide-react";

const dayIndex = () => Math.floor((Date.now() + 5 * 3600_000) / 86_400_000); // Toshkent (UTC+5) bo‘yicha kun

export function DidYouKnow({ title, more, items, of }: { title: string; more: string; items: string[]; of: string }) {
  const n = items.length;
  // Server va brauzerda bir xil boshlanadi (kunlik), keyin tugma bilan almashtiriladi
  const [i, setI] = useState(() => dayIndex() % n);
  const [key, setKey] = useState(0);
  useEffect(() => { setI(dayIndex() % n); }, [n]);
  if (!n) return null;
  return (
    <section className="section !pt-0" aria-labelledby="dyk-h">
      <div className="container-x">
        <div className="card relative overflow-hidden p-6 md:p-8">
          <span className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/25 blur-2xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
            <span className="dyk-bulb grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent/30 text-ink" aria-hidden="true"><Lightbulb className="h-7 w-7" /></span>
            <div className="min-w-0 flex-1">
              <h2 id="dyk-h" className="text-sm font-extrabold uppercase tracking-widest text-brand">{title}</h2>
              <p key={key} className="dyk-text mt-1 text-lg font-semibold leading-snug md:text-xl" aria-live="polite">{items[i]}</p>
            </div>
            {n > 1 && (
              <button type="button" onClick={() => { setI((v) => (v + 1) % n); setKey((k) => k + 1); }} className="btn btn-ghost shrink-0 self-start md:self-center">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />{more}
                <span className="sr-only"> ({of.replace("{i}", String(i + 1)).replace("{n}", String(n))})</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
