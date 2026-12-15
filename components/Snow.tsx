"use client";
import { useEffect, useRef, useState } from "react";

type Amount = "light" | "medium" | "heavy";
/** 1440 px enli ekran uchun parchalar soni (torroq ekranda mutanosib kamayadi) */
const COUNT: Record<Amount, number> = { light: 45, medium: 90, heavy: 160 };

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number };

/** Mavsumiy bezak: yog‘ayotgan qor. Admin panel → “Qor (bezak)” orqali yoqiladi.
 *  Tugma va havolalarni to‘smaydi (pointer-events: none), ekran o‘quvchilardan yashirilgan,
 *  “harakatni kamaytirish” sozlamasida va yashirin tabda chizilmaydi. */
export function Snow({ amount, until }: { amount: Amount; until: string | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (until) {
      const n = new Date();
      const today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
      if (today > until) return;
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    // Sahifa yuklanishiga xalaqit bermasligi uchun bo‘sh vaqtda boshlanadi
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setOn(true)) : window.setTimeout(() => setOn(true), 1200);
    return () => { if (!w.requestIdleCallback) clearTimeout(id); };
  }, [until]);

  useEffect(() => {
    if (!on) return;
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, raf = 0, last = 0;
    let flakes: Flake[] = [];

    const make = (y?: number): Flake => {
      const r = 1 + Math.random() * 2.6;
      return { x: Math.random() * W, y: y ?? Math.random() * H, r, vy: 18 + r * 14 + Math.random() * 12, sway: 8 + Math.random() * 22, phase: Math.random() * Math.PI * 2, a: 0.55 + Math.random() * 0.4 };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(COUNT[amount] * Math.max(0.4, Math.min(1.3, W / 1440)));
      flakes = flakes.length ? flakes.slice(0, n) : [];
      while (flakes.length < n) flakes.push(make());
    };
    const frame = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      ctx.clearRect(0, 0, W, H);
      // Oq parcha; yorug‘ rejimda och fonda ham ko‘rinishi uchun ingichka moviy-kulrang chegara
      const dark = document.documentElement.dataset.theme === "dark";
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(110,140,175,0.6)";
      ctx.lineWidth = 0.8;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += dt * 0.9;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y - f.r > H) Object.assign(f, make(-f.r * 2));
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        if (!dark) ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && !document.hidden && !mq.matches) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const onVis = () => (document.hidden ? stop() : start());
    const onMotion = () => { if (mq.matches) { stop(); ctx.clearRect(0, 0, W, H); } else start(); };

    resize();
    start();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    mq.addEventListener("change", onMotion);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener("change", onMotion);
    };
  }, [on, amount]);

  if (!on) return null;
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-full w-full print:hidden" />;
}
