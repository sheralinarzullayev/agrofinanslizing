"use client";
import { useEffect, useRef, useState } from "react";

/** Raqam ekranga chiqqanda `from` dan `to` gacha sanab chiqadi (1,4 s). Sahifa kodida va ekran o‘quvchida — darhol yakuniy qiymat.
 *  “Harakatni kamaytirish” yoki “harakatsiz” rejimda sanalmaydi. */
export function CountUp({ to, from = 0, eager = false }: { to: number; from?: number; eager?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-still")) return;
    if (!eager && el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // allaqachon ko‘rinib turgan raqam — sanalmaydi (eager — baribir sanaladi)
    setV(from);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        setV(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to, from, eager]);
  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">{v}</span>
      <span className="sr-only">{to}</span>
    </>
  );
}
