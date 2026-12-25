"use client";
import { useEffect } from "react";

/** Model kartochkalarida 3D egilish: sichqoncha kartochka ustida yurganda u tomonga biroz egiladi va yorug‘lik jilosi yuguradi.
 *  Faqat sichqonchali qurilmada; “harakatni kamaytirish” va maxsus imkoniyatlardagi “harakatsiz” rejimda — o‘chiq. */
export function CardTilt() {
  useEffect(() => {
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let cur: HTMLElement | null = null, raf = 0, ev: PointerEvent | null = null;
    const reset = (el: HTMLElement) => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); el.style.removeProperty("--go"); };
    const apply = () => {
      raf = 0;
      if (!cur || !ev) return;
      const r = cur.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      cur.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
      cur.style.setProperty("--ry", `${((x - 0.5) * 9).toFixed(2)}deg`);
      cur.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      cur.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      cur.style.setProperty("--go", "1");
    };
    const move = (e: PointerEvent) => {
      if (!fine.matches || still.matches || document.documentElement.classList.contains("a11y-still") || e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".tilt") ?? null;
      if (el !== cur) { if (cur) reset(cur); cur = el; }
      if (!cur) return;
      ev = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => { if (cur) reset(cur); cur = null; };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => { document.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); window.removeEventListener("blur", leave); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
