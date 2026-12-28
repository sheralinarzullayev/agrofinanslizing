"use client";
// Ish vaqtidan tashqari: ofis telefoni bosilganda “Hozir ofis yopiq” oynasi — qachon ochilishi, Telegram’da yozish
// yoki baribir qo‘ng‘iroq qilish. Menejerlar raqamlariga tegilmaydi (faqat ofis raqami). Vaqt — Toshkent bo‘yicha.
import { useEffect, useRef, useState } from "react";
import { Clock, Send, Phone, X } from "lucide-react";
import type { Schedule } from "@/lib/cms";
import { openState, type SchedT } from "@/lib/schedule";

type T = { title: string; text: string; telegram: string; call: string; close: string };
const digits = (s: string) => s.replace(/\D/g, "");

export function ClosedCallNotice({ s, sched, phone, telegramUrl, t }: { s: Schedule; sched: SchedT; phone: string; telegramUrl: string | null; t: T }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ text: string; href: string } | null>(null);
  useEffect(() => {
    const office = digits(phone);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="tel:"]') as HTMLAnchorElement | null;
      if (!a || a.dataset.callAnyway !== undefined || digits(a.getAttribute("href") ?? "") !== office) return;
      const st = openState(s, sched);
      if (st.open) return;
      e.preventDefault();
      setState({ text: st.text, href: a.getAttribute("href")! });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [s, sched, phone]);
  useEffect(() => { if (state && !ref.current?.open) ref.current?.showModal(); }, [state]);
  const close = () => { ref.current?.close(); };
  return (
    <dialog
      ref={ref}
      onClose={() => setState(null)}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      aria-labelledby="closed-h"
      className="m-auto w-[min(92vw,420px)] rounded-[24px] bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
    >
      {state && (
        <div className="relative p-6">
          <button type="button" onClick={close} className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-bg" aria-label={t.close}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand"><Clock className="h-6 w-6" aria-hidden="true" /></span>
          <h2 id="closed-h" className="mt-4 text-xl font-extrabold">{t.title}</h2>
          <p className="mt-1 font-semibold text-ink-2">{state.text}</p>
          <p className="mt-3 text-ink-2">{t.text}</p>
          <div className="mt-6 flex flex-col gap-2">
            {telegramUrl && (
              <a href={telegramUrl} target="_blank" rel="noopener" className="btn btn-brand" onClick={close}>
                <Send className="h-4 w-4" aria-hidden="true" />{t.telegram}
              </a>
            )}
            <a href={state.href} data-call-anyway="" className="btn btn-ghost" onClick={close}>
              <Phone className="h-4 w-4" aria-hidden="true" />{t.call}
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
