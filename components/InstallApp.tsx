"use client";
// “Ilovani o‘rnatish” — footer’da. Android/Chrome/Edge: brauzerning o‘rnatish oynasi.
// iPhone/iPad Safari: qanday qo‘shish haqida qisqa yo‘riqnoma. O‘rnatilgan ilova ichida ko‘rinmaydi.
import { useEffect, useRef, useState } from "react";
import { Share, Smartphone, SquarePlus, X } from "lucide-react";

type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type T = { install: string; iosTitle: string; iosShare: string; iosAdd: string; close: string };

export function InstallApp({ t }: { t: T }) {
  const [mode, setMode] = useState<"none" | "prompt" | "ios">("none");
  const ev = useRef<BIP | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (standalone) return;
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    if (ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) setMode("ios");
    const on = (e: Event) => { e.preventDefault(); ev.current = e as BIP; setMode("prompt"); };
    const done = () => setMode("none");
    window.addEventListener("beforeinstallprompt", on);
    window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", on); window.removeEventListener("appinstalled", done); };
  }, []);
  if (mode === "none") return null;
  const click = async () => {
    if (mode === "ios") { dlg.current?.showModal(); return; }
    const e = ev.current; if (!e) return;
    await e.prompt();
    const { outcome } = await e.userChoice;
    if (outcome === "accepted") setMode("none");
    ev.current = null;
  };
  return (
    <>
      <button type="button" onClick={click} className="inline-flex items-center gap-1.5 hover:text-accent">
        <Smartphone className="h-4 w-4" aria-hidden="true" />{t.install}
      </button>
      {mode === "ios" && (
        <dialog ref={dlg} aria-labelledby="ios-h" className="m-auto w-[min(92vw,420px)] rounded-2xl bg-surface p-6 text-ink shadow-xl backdrop:bg-black/50">
          <div className="flex items-start justify-between gap-4">
            <h2 id="ios-h" className="text-lg font-extrabold">{t.iosTitle}</h2>
            <button type="button" onClick={() => dlg.current?.close()} aria-label={t.close} className="rounded-lg p-1 hover:bg-line"><X className="h-5 w-5" aria-hidden="true" /></button>
          </div>
          <ol className="mt-4 space-y-3">
            <li className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Share className="h-5 w-5" aria-hidden="true" /></span>{t.iosShare}</li>
            <li className="flex items-center gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><SquarePlus className="h-5 w-5" aria-hidden="true" /></span>{t.iosAdd}</li>
          </ol>
        </dialog>
      )}
    </>
  );
}
