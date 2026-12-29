"use client";
// Service worker’ni ro‘yxatdan o‘tkazish (public/sw.js), oflayn sahifa uchun joriy tilni eslab qolish,
// bosh va aloqa sahifalarini oldindan saqlash, internet yo‘q paytda “saqlangan nusxa” yozuvi.
import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function PwaRegister({ lang, warm, offlineText }: { lang: string; warm: string[]; offlineText: string }) {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    try { localStorage.setItem("pwa-lang", lang); } catch { /* */ }
    const upd = () => setOffline(!navigator.onLine && !document.getElementById("offline-copy"));
    upd();
    window.addEventListener("online", upd);
    window.addEventListener("offline", upd);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const reg = () => navigator.serviceWorker.register("/sw.js", { scope: "/" })
        .then(() => navigator.serviceWorker.ready)
        .then((r) => r.active?.postMessage({ type: "warm", urls: warm }))
        .catch(() => {});
      if (document.readyState === "complete") reg();
      else window.addEventListener("load", reg, { once: true });
    }
    return () => { window.removeEventListener("online", upd); window.removeEventListener("offline", upd); };
  }, [lang, warm]);
  if (!offline) return null;
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-2 bg-night px-4 py-2 text-center text-sm font-bold text-white">
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />{offlineText}
    </div>
  );
}
