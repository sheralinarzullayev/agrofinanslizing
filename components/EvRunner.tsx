"use client";
import { useEffect, useRef, useState } from "react";

export type RunnerText = { gameTitle: string; gameHint: string; start: string; again: string; score: string; best: string; over: string };

/** 404 sahifasidagi kichik o‘yin (o‘zimizning original o‘yin): elektromobil to‘siqlardan sakrab o‘tadi va chaqmoq-zaryad yig‘adi.
 *  Boshqaruv: Probel / ↑ / bosish (telefonda — ekranga tegish). Faqat tugma bosilgandan keyin boshlanadi. Eng yaxshi natija — brauzerda. */
export function EvRunner({ t }: { t: RunnerText }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"idle" | "run" | "over">("idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const jumpRef = useRef<() => void>(() => {});

  useEffect(() => { setBest(Number(localStorage.getItem("afl-runner-best") || 0)); }, []);

  useEffect(() => {
    if (state !== "run") return;
    const c = cv.current, g = c?.getContext("2d");
    if (!c || !g) return;
    const W = 720, H = 220, GROUND = 180, dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = () => document.documentElement.dataset.theme === "dark";
    const car = { x: 70, y: GROUND, vy: 0, w: 64, h: 26 };
    type Thing = { x: number; kind: "cone" | "box" | "bolt"; y: number; w: number; h: number; hit?: boolean };
    let things: Thing[] = [], speed = 280, dist = 0, pts = 0, next = 0.9, raf = 0, last = 0, wheel = 0, alive = true;
    const jump = () => { if (car.y >= GROUND - 0.5) car.vy = -560; };
    jumpRef.current = jump;
    const spawn = () => {
      const r = Math.random();
      if (r < 0.35) things.push({ x: W + 20, kind: "bolt", y: GROUND - 60 - Math.random() * 40, w: 16, h: 24 });
      else if (r < 0.7) things.push({ x: W + 20, kind: "cone", y: GROUND, w: 18, h: 26 });
      else things.push({ x: W + 20, kind: "box", y: GROUND, w: 30, h: 22 });
    };
    const drawCar = (ink: string) => {
      const x = car.x, y = car.y;
      g.fillStyle = "#E70023";
      g.beginPath();
      g.moveTo(x, y - 8); g.quadraticCurveTo(x + 6, y - 24, x + 26, y - 26); g.lineTo(x + 42, y - 26);
      g.quadraticCurveTo(x + 54, y - 22, x + 60, y - 14); g.quadraticCurveTo(x + 66, y - 12, x + 64, y - 6); g.lineTo(x, y - 6); g.closePath(); g.fill();
      g.fillStyle = dark() ? "#9fb8cc" : "#DCEBF5";
      g.fillRect(x + 16, y - 22, 12, 9); g.fillRect(x + 31, y - 22, 13, 9);
      for (const wx of [x + 14, x + 50]) {
        g.fillStyle = ink; g.beginPath(); g.arc(wx, y - 4, 7, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#c8ced6"; g.lineWidth = 2; g.beginPath(); g.moveTo(wx + Math.cos(wheel) * 4, y - 4 + Math.sin(wheel) * 4); g.lineTo(wx - Math.cos(wheel) * 4, y - 4 - Math.sin(wheel) * 4); g.stroke();
      }
    };
    const frame = (tm: number) => {
      const dt = Math.min(0.033, last ? (tm - last) / 1000 : 0.016); last = tm;
      const ink = dark() ? "#e8e8e8" : "#1F1F1F", soft = dark() ? "#555" : "#c8c8c8";
      speed += dt * 6; dist += speed * dt; wheel += speed * dt / 7;
      car.vy += 1500 * dt; car.y = Math.min(GROUND, car.y + car.vy * dt); if (car.y >= GROUND) car.vy = 0;
      next -= dt; if (next <= 0) { spawn(); next = 0.75 + Math.random() * 1.1 * (300 / speed); }
      g.clearRect(0, 0, W, H);
      // yo‘l
      g.fillStyle = soft; g.fillRect(0, GROUND + 3, W, 2);
      g.fillStyle = ink; for (let i = -((dist * 0.9) % 48); i < W; i += 48) g.fillRect(i, GROUND + 12, 22, 2);
      for (const o of things) {
        o.x -= speed * dt;
        if (o.kind === "bolt") {
          if (o.hit) continue;
          g.fillStyle = "#F5B800"; g.beginPath();
          const { x, y } = o; g.moveTo(x + 9, y); g.lineTo(x, y + 14); g.lineTo(x + 7, y + 14); g.lineTo(x + 4, y + 24); g.lineTo(x + 16, y + 9); g.lineTo(x + 9, y + 9); g.closePath(); g.fill();
        } else if (o.kind === "cone") {
          g.fillStyle = "#F07A1A"; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x + o.w / 2, o.y - o.h); g.lineTo(o.x + o.w, o.y); g.closePath(); g.fill();
          g.fillStyle = "#fff"; g.fillRect(o.x + 5, o.y - 13, o.w - 10, 3);
        } else { g.fillStyle = dark() ? "#8a6a4a" : "#B8875A"; g.fillRect(o.x, o.y - o.h, o.w, o.h); g.strokeStyle = ink; g.lineWidth = 1; g.strokeRect(o.x + 0.5, o.y - o.h + 0.5, o.w - 1, o.h - 1); }
        // to‘qnashuv (biroz kechirimli chegaralar)
        const cx1 = car.x + 6, cx2 = car.x + car.w - 6, cy1 = car.y - car.h + 4, cy2 = car.y;
        const ox1 = o.x + 3, ox2 = o.x + o.w - 3, oy1 = (o.kind === "bolt" ? o.y : o.y - o.h) + 3, oy2 = o.kind === "bolt" ? o.y + o.h : o.y;
        if (cx1 < ox2 && cx2 > ox1 && cy1 < oy2 && cy2 > oy1) {
          if (o.kind === "bolt") { o.hit = true; pts += 10; } else alive = false;
        }
      }
      things = things.filter((o) => o.x > -40);
      drawCar(ink);
      const s = Math.floor(dist / 40) + pts;
      g.fillStyle = ink; g.font = "600 15px system-ui, sans-serif"; g.textAlign = "right"; g.fillText(`${t.score}: ${s}`, W - 12, 24);
      if (!alive) {
        setScore(s);
        const b = Math.max(s, Number(localStorage.getItem("afl-runner-best") || 0));
        localStorage.setItem("afl-runner-best", String(b)); setBest(b);
        setState("over"); return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const onKey = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); jump(); } };
    const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf && alive) { last = 0; raf = requestAnimationFrame(frame); } };
    window.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", onKey); document.removeEventListener("visibilitychange", onVis); };
  }, [state, t.score]);

  return (
    <div className="card mx-auto mt-10 max-w-3xl p-4 text-left">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-extrabold">{t.gameTitle}</h2>
        <p className="text-sm text-ink-2" aria-live="polite">
          {state === "over" ? `${t.over} ${t.score}: ${score}. ` : ""}{best > 0 && `${t.best}: ${best}`}
        </p>
      </div>
      <div className="relative mt-3">
        <canvas
          ref={cv}
          onPointerDown={() => state === "run" && jumpRef.current()}
          aria-label={t.gameHint}
          role="img"
          className="block aspect-[720/220] w-full touch-manipulation rounded-xl bg-bg"
        />
        {state !== "run" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-surface/70 text-center">
            <button type="button" onClick={() => setState("run")} className="btn btn-brand">{state === "over" ? t.again : t.start}</button>
            <p className="px-4 text-sm text-ink-2">{t.gameHint}</p>
          </div>
        )}
      </div>
    </div>
  );
}
