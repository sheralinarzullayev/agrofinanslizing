"use client";
// Service worker’ni ro‘yxatdan o‘tkazish (public/sw.js) va oflayn sahifa uchun joriy tilni eslab qolish.
import { useEffect } from "react";

export function PwaRegister({ lang }: { lang: string }) {
  useEffect(() => {
    try { localStorage.setItem("pwa-lang", lang); } catch { /* */ }
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const reg = () => navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    if (document.readyState === "complete") reg();
    else window.addEventListener("load", reg, { once: true });
  }, [lang]);
  return null;
}
