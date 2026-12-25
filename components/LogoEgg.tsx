"use client";
import { useEffect, useState } from "react";

/** Yashirin syurpriz: sayt logotipi 3 soniya ichida 5 marta bosilsa, ekran bo‘ylab kichik elektromobil “bip-bip” deb o‘tib ketadi.
 *  Ovoz juda past; “harakatsiz” rejimda — avtomobil yurmaydi, faqat bir zum ko‘rinadi. */
export function LogoEgg() {
  const [run, setRun] = useState(0);
  useEffect(() => {
    let clicks: number[] = [];
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.("[data-logo]")) return;
      const now = Date.now();
      clicks = [...clicks.filter((t) => now - t < 3000), now];
      if (clicks.length >= 5) { clicks = []; setRun(now); honk(); }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setRun(0), 4200);
    return () => clearTimeout(t);
  }, [run]);
  if (!run) return null;
  return (
    <div key={run} className="logo-egg pointer-events-none fixed bottom-24 left-0 z-[70] print:hidden" aria-hidden="true">
      <div className="logo-egg-car relative w-32">
        <span className="logo-egg-bubble absolute -top-9 right-0 whitespace-nowrap rounded-full bg-white px-3 py-1 text-sm font-extrabold text-[#E70023] shadow-lg">Bip-bip! ⚡</span>
        <svg viewBox="0 0 120 48" className="w-full drop-shadow-lg">
          <path d="M12 30 C18 16 34 10 58 10 C76 10 88 16 98 26 L108 28 C113 29 115 33 114 37 L113 40 L8 40 L7 35 C7 32 9 30 12 30 Z" fill="#E70023" />
          <path d="M30 27 C35 18 44 15 56 15 L57 27 Z M62 15 C74 15 82 19 89 27 L62 27 Z" fill="#DCEBF5" />
          <path d="M57 29 l-3 6 h3.5 l-1.5 5 5-7 h-3.5 l2-4z" fill="#fff" />
          <rect x="106" y="30" width="7" height="3.5" rx="1.75" fill="#FFF6C8" />
          <g className="hero-drive-wheel" style={{ transformOrigin: "30px 40px" }}><circle cx="30" cy="40" r="8" fill="#1B232D" /><circle cx="30" cy="40" r="3.5" fill="#c8ced6" /><rect x="29" y="33" width="2" height="14" fill="#c8ced6" opacity=".6" /></g>
          <g className="hero-drive-wheel" style={{ transformOrigin: "92px 40px" }}><circle cx="92" cy="40" r="8" fill="#1B232D" /><circle cx="92" cy="40" r="3.5" fill="#c8ced6" /><rect x="91" y="33" width="2" height="14" fill="#c8ced6" opacity=".6" /></g>
        </svg>
      </div>
    </div>
  );
}

/** Ikki qisqa past ovozli signal (Web Audio; fayl yuklanmaydi) */
function honk() {
  try {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new A();
    [0, 0.22].forEach((at) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square";
      o.frequency.value = 420;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + 0.18);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {}
}
