"use client";
import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Sahifadan sahifaga o‘tishda ekran tepasida yuguradigan ingichka qizil chiziq.
 *  Admin panel → “Bezaklar” orqali yoqib-o‘chiriladi. Tez (oldindan yuklangan) o‘tishlarda
 *  miltillamasligi uchun 120 ms dan keyingina ko‘rinadi. Bezak — ekran o‘quvchilardan yashirilgan. */
export function TopProgress() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}

const SHOW_DELAY = 120;
const MAX_WAIT = 12000;
// Fayllar va server manzillari sahifa emas — ular uchun chiziq kerak emas
const NOT_PAGE = /^\/(api|admin|documents|docs|media|_next)\/|\.[a-z0-9]{2,5}$/i;

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams();
  const el = useRef<HTMLDivElement>(null);
  const doneRef = useRef<() => void>(() => {});
  const current = useRef("");
  const t = useRef<{ active: boolean; w: number; show?: number; tick?: number; stop?: number; hide?: number }>({ active: false, w: 0 });

  useEffect(() => {
    const s = t.current;
    const set = (w: number, opacity?: number) => {
      const d = el.current;
      if (!d) return;
      d.style.transform = `scaleX(${w / 100})`;
      if (opacity != null) d.style.opacity = String(opacity);
    };
    const clear = () => { clearTimeout(s.show); clearInterval(s.tick); clearTimeout(s.stop); clearTimeout(s.hide); };
    const done = () => {
      if (!s.active) return;
      s.active = false;
      clear();
      if (s.w === 0) return; // hali ko‘rinmagan edi
      set(100);
      s.hide = window.setTimeout(() => { set(100, 0); s.hide = window.setTimeout(() => { s.w = 0; set(0); }, 300); }, 200);
    };
    const start = () => {
      if (s.active) return;
      clear();
      s.active = true;
      s.w = 0;
      s.show = window.setTimeout(() => {
        s.w = 12;
        set(s.w, 1);
        // 90% ga asta-sekin yaqinlashadi; sahifa ochilganda 100% bo‘lib yo‘qoladi
        s.tick = window.setInterval(() => { s.w += (90 - s.w) * 0.1; set(s.w); }, 250);
      }, SHOW_DELAY);
      s.stop = window.setTimeout(done, MAX_WAIT);
    };
    doneRef.current = done;

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      let url: URL;
      try { url = new URL(a.href, location.href); } catch { return; }
      if (url.origin !== location.origin || NOT_PAGE.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // shu sahifa yoki #bo‘lim
      start();
    };
    // Orqaga/oldinga: faqat boshqa sahifaga qaytilganda (#bo‘limlar orasida emas)
    const onPop = () => { if (location.pathname + location.search !== current.current) start(); };
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    return () => {
      clear();
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // Yangi sahifa ochildi — chiziq oxirigacha boradi va yo‘qoladi
  useEffect(() => {
    const q = search.toString();
    current.current = pathname + (q ? `?${q}` : "");
    doneRef.current();
  }, [pathname, search]);

  return (
    <div
      ref={el}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-red opacity-0 shadow-[0_0_8px_rgba(231,0,35,0.6)] transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none print:hidden"
      style={{ transform: "scaleX(0)" }}
    />
  );
}
