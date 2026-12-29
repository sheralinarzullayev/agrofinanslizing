"use client";
import { useEffect, useRef, useState } from "react";

type Amount = "light" | "medium" | "heavy";
/** 1440 px enli ekran uchun parchalar soni (torroq ekranda mutanosib kamayadi) */
const COUNT: Record<Amount, number> = { light: 35, medium: 70, heavy: 120 };

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number; v: number; rot: number; spin: number };
/** Bezak turi: qor, Navro‘z gul barglari yoki Mustaqillik kuni — bayroq ranglaridagi konfetti */
export type FallKind = "snow" | "petals" | "confetti" | "jubilee";
const COLORS: Record<Exclude<FallKind, "snow">, string[]> = {
  petals: ["#F7B6C8", "#F49AB5", "#FBD3DF", "#FFFFFF", "#F28CA8"],
  confetti: ["#0099B5", "#1EB53A", "#FFFFFF", "#CE1126", "#0099B5", "#1EB53A"],
  // Kompaniya yubileyi: brend qizili, oltin va oq
  jubilee: ["#DA0025", "#FFD400", "#FFFFFF", "#B5001F", "#FFD400", "#F5A623"],
};
/** Barg va konfetti qordan siyrakroq */
const DENSITY: Record<FallKind, number> = { snow: 1, petals: 0.45, confetti: 0.55, jubilee: 0.6 };

/** Olti qirrali qor parchasi shakllari: har biri qo‘lning shoxchalari [masofa, uzunlik] ro‘yxati (radiusga nisbatan) */
const SHAPES: { branches: [number, number][]; hex?: number; tip?: number }[] = [
  { branches: [], hex: 0.22 },
  { branches: [[0.55, 0.32]] },
  { branches: [[0.4, 0.26], [0.7, 0.2]], hex: 0.16 },
  { branches: [[0.5, 0.3]], tip: 0.18 },
  { branches: [[0.32, 0.18], [0.55, 0.28], [0.78, 0.16]] },
];
const SPRITE = 64; // px: parcha bir marta katta o‘lchamda chizilib, kichraytirib ishlatiladi

/** Parcha rasmini oldindan tayyorlash (har kadrda chiziqlarni qayta chizmaslik uchun) */
function sprite(shape: (typeof SHAPES)[number], outline: boolean): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const R = SPRITE / 2 - 4;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.lineCap = "round";
  g.lineJoin = "round";
  const path = () => {
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const ca = Math.cos(a), sa = Math.sin(a);
      const P = (d: number, side: number, len: number) => {
        // qo‘l bo‘ylab d masofadagi nuqtadan 60° burchak ostida shoxcha
        const bx = ca * d * R, by = sa * d * R;
        const ba = a + side * (Math.PI / 3);
        g.moveTo(bx, by);
        g.lineTo(bx + Math.cos(ba) * len * R, by + Math.sin(ba) * len * R);
      };
      g.moveTo(0, 0);
      g.lineTo(ca * R, sa * R);
      for (const [d, len] of shape.branches) { P(d, 1, len); P(d, -1, len); }
      if (shape.tip) { P(1 - shape.tip, 1, shape.tip); P(1 - shape.tip, -1, shape.tip); }
    }
    if (shape.hex) {
      for (let i = 0; i <= 6; i++) {
        const a = (i * Math.PI) / 3;
        const x = Math.cos(a) * shape.hex * R, y = Math.sin(a) * shape.hex * R;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
    }
  };
  if (outline) {
    // Yorug‘ fonda ko‘rinishi uchun oq chiziq ostida moviy-kulrang chegara
    path(); g.strokeStyle = "rgba(95,125,165,0.75)"; g.lineWidth = 7; g.stroke();
  }
  path(); g.strokeStyle = "#ffffff"; g.lineWidth = 3.6; g.stroke();
  return c;
}

/** Mavsumiy bezak: yog‘ayotgan qor. Admin panel → “Qor (bezak)” orqali yoqiladi.
 *  Tugma va havolalarni to‘smaydi (pointer-events: none), ekran o‘quvchilardan yashirilgan,
 *  “harakatni kamaytirish” sozlamasida va yashirin tabda chizilmaydi. */
export function Snow({ amount, until, kind = "snow" }: { amount: Amount; until: string | null; kind?: FallKind }) {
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
    let W = 0, H = 0, raf = 0, last = 0, dpr = 1;
    let flakes: Flake[] = [];

    const sprites = { light: SHAPES.map((sh) => sprite(sh, true)), dark: SHAPES.map((sh) => sprite(sh, false)) };
    const make = (y?: number): Flake => {
      const r = 3.5 + Math.random() ** 1.6 * 7.5; // asosan mayda, ba’zilari yirik
      if (kind !== "snow") {
        const pal = COLORS[kind];
        return {
          x: Math.random() * W, y: y ?? Math.random() * H, r: kind === "petals" ? 5 + Math.random() * 5 : 3 + Math.random() * 3,
          vy: kind === "petals" ? 28 + Math.random() * 22 : 50 + Math.random() * 40, sway: 14 + Math.random() * 30,
          phase: Math.random() * Math.PI * 2, a: 0.75 + Math.random() * 0.25, v: Math.floor(Math.random() * pal.length),
          rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * (kind === "petals" ? 2 : 6),
        };
      }
      return {
        x: Math.random() * W, y: y ?? Math.random() * H, r, vy: 22 + r * 5 + Math.random() * 14, sway: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2, a: 0.6 + Math.random() * 0.35, v: Math.floor(Math.random() * SHAPES.length),
        rot: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 1.2,
      };
    };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      // Kanvasning ekrandagi haqiqiy o‘lchami (scrollbar’siz): innerWidth olinsa rasm siqilib, 125% masshtabda o‘ng chetda iz qoladi
      W = cv.clientWidth || document.documentElement.clientWidth; H = cv.clientHeight || window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(COUNT[amount] * DENSITY[kind] * Math.max(0.4, Math.min(1.3, W / 1440)));
      flakes = flakes.length ? flakes.slice(0, n) : [];
      while (flakes.length < n) flakes.push(make());
    };
    const frame = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      ctx.clearRect(0, 0, W, H);
      const set = document.documentElement.dataset.theme === "dark" ? sprites.dark : sprites.light;
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += dt * 0.9;
        f.rot += f.spin * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y - f.r > H) Object.assign(f, make(-f.r * 2));
        const s = (f.r * 2 * SPRITE) / (SPRITE - 8); // sprite chetidagi bo‘sh joyni hisobga olib
        ctx.globalAlpha = f.a;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(x, f.y);
        ctx.rotate(f.rot);
        if (kind === "snow") ctx.drawImage(set[f.v], -s / 2, -s / 2, s, s);
        else {
          ctx.fillStyle = COLORS[kind][f.v];
          // oq bo‘lak och fonda ko‘rinishi uchun ingichka kulrang chegara
          const white = COLORS[kind][f.v] === "#FFFFFF";
          if (kind === "petals") {
            // barg: ikki yoyli shakl, aylanganda “tebranadi” (eni sinus bilan o‘zgaradi)
            const w = f.r * (0.45 + 0.35 * Math.abs(Math.sin(f.phase * 2)));
            ctx.beginPath();
            ctx.moveTo(0, -f.r);
            ctx.quadraticCurveTo(w * 1.6, 0, 0, f.r);
            ctx.quadraticCurveTo(-w * 1.6, 0, 0, -f.r);
            ctx.fill();
            if (white) { ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 0.7; ctx.stroke(); }
          } else {
            const h = f.r * 2 * Math.abs(Math.cos(f.phase * 3)) + 0.6; // konfetti aylanib yalt-yalt qiladi
            ctx.fillRect(-f.r, -h / 2, f.r * 2, h);
            if (white) { ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 0.6; ctx.strokeRect(-f.r, -h / 2, f.r * 2, h); }
          }
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
  }, [on, amount, kind]);

  if (!on) return null;
  return <canvas ref={ref} aria-hidden="true" className="snow-canvas pointer-events-none fixed inset-0 z-30 h-full w-full print:hidden" />;
}
