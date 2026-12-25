"use client";
// Model galereyasi: asosiy rasm + kichik rasmlar; bosilganda to‘liq ekranli ko‘rgich (<dialog>):
// ←/→ tugmalari va klaviatura strelkalari, telefonda surish (swipe), Esc yoki ✕ — yopish.
import { useEffect, useRef, useState, ViewTransition } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";

type Img = { url: string; alt: string };
type T = { zoom: string; prev: string; next: string; close: string };

export function Gallery({ images, t, vt }: { images: Img[]; t: T; vt?: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const n = images.length;
  const go = (k: number) => setI((x) => (x + k + n) % n);
  const open = (k: number) => { setI(k); dlg.current?.showModal(); };

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      if (!d.open) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    // Fon (rasm tashqarisi) bosilsa — yopiladi
    const onClick = (e: MouseEvent) => { if (e.target === d) d.close(); };
    document.addEventListener("keydown", onKey);
    d.addEventListener("click", onClick);
    return () => { document.removeEventListener("keydown", onKey); d.removeEventListener("click", onClick); };
  });

  const cur = images[i];
  return (
    <>
      <button type="button" onClick={() => open(0)} className="group relative block w-full" aria-label={`${t.zoom}: ${images[0].alt}`}>
        <ViewTransition name={vt}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[0].url} alt={images[0].alt} width={1600} height={900} fetchPriority="high" className="card aspect-[16/9] h-auto w-full cursor-zoom-in bg-surface object-contain" />
        </ViewTransition>
        <span className="no-print absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-night/70 text-white opacity-80 transition group-hover:opacity-100" aria-hidden="true">
          <Maximize2 className="h-5 w-5" />
        </span>
      </button>
      {n > 1 && (
        <ul className="no-print mt-3 grid grid-cols-4 gap-3">
          {images.slice(1).map((img, k) => (
            <li key={img.url}>
              <button type="button" onClick={() => open(k + 1)} className="block w-full cursor-zoom-in" aria-label={`${t.zoom}: ${img.alt}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" loading="lazy" width={400} height={225} className="aspect-[16/9] h-auto w-full rounded-xl border border-line bg-white object-cover transition hover:border-brand" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dlg}
        aria-label={cur.alt}
        className="lightbox m-0 h-dvh max-h-none w-screen max-w-none p-0"
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-3 p-3 text-sm">
            <span className="tabular-nums" aria-live="polite">{i + 1} / {n}</span>
            <button type="button" onClick={() => dlg.current?.close()} className="grid h-11 w-11 place-items-center rounded-full hover:bg-white/15" aria-label={t.close}>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4 md:px-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cur.url} alt={cur.alt} className="max-h-full max-w-full object-contain" />
            {n > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/25" aria-label={t.prev}>
                  <ChevronLeft className="h-7 w-7" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/25" aria-label={t.next}>
                  <ChevronRight className="h-7 w-7" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
