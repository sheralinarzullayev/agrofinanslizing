"use client";
import { useEffect, useRef } from "react";

/** Yangilik o‘qilayotganda sahifa tepasidagi qizil chiziq maqola matnining qancha qismi o‘qilganiga qarab to‘lib boradi.
 *  Bezak: ekran o‘quvchilardan yashirilgan, chop etishda ko‘rinmaydi. */
export function ReadProgress({ target }: { target: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6; // matn oxiri ekranning pastki qismiga yetganda — 100%
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : r.top < window.innerHeight ? 1 : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [target]);
  return <div ref={bar} className="read-progress" aria-hidden="true" />;
}
