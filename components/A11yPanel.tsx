"use client";
// Maxsus imkoniyatlar: matn o‘lchami, yuqori kontrast, havolalar tagiga chizish, animatsiyani to‘xtatish.
// Tanlov localStorage’da (“a11y”) saqlanadi; sahifa chizilishidan oldin layout’dagi skript <html> ga qo‘llaydi.
import { useEffect, useRef, useState } from "react";
import { Accessibility, RotateCcw } from "lucide-react";
import { useAbc } from "@/components/AbcProvider";

type S = { fs: 0 | 1 | 2; contrast: boolean; links: boolean; still: boolean };
const DEF: S = { fs: 0, contrast: false, links: false, still: false };

const L = {
  uz: { title: "Maxsus imkoniyatlar", size: "Matn o‘lchami", sizes: ["Oddiy", "Katta", "Juda katta"], contrast: "Yuqori kontrast", links: "Havolalarni tagiga chizish", still: "Animatsiyani to‘xtatish", reset: "Asl holatiga qaytarish" },
  oz: { title: "Махсус имкониятлар", size: "Матн ўлчами", sizes: ["Оддий", "Катта", "Жуда катта"], contrast: "Юқори контраст", links: "Ҳаволаларни тагига чизиш", still: "Анимацияни тўхтатиш", reset: "Асл ҳолатига қайтариш" },
  ru: { title: "Специальные возможности", size: "Размер текста", sizes: ["Обычный", "Крупный", "Очень крупный"], contrast: "Высокая контрастность", links: "Подчёркивать ссылки", still: "Остановить анимацию", reset: "Сбросить настройки" },
  en: { title: "Accessibility", size: "Text size", sizes: ["Normal", "Large", "Extra large"], contrast: "High contrast", links: "Underline links", still: "Stop animations", reset: "Reset settings" },
} as const;

/** <html> ga qo‘llash (layout’dagi skript ham xuddi shunday qiladi) */
function apply(s: S) {
  const h = document.documentElement;
  if (s.fs) h.dataset.fs = String(s.fs); else delete h.dataset.fs;
  h.classList.toggle("a11y-contrast", s.contrast);
  h.classList.toggle("a11y-links", s.links);
  h.classList.toggle("a11y-still", s.still);
}

export function A11yPanel({ lang }: { lang: string }) {
  const abc = useAbc();
  const t = L[lang as keyof typeof L] ?? L.uz;
  const [open, setOpen] = useState(false);
  const [s, setS] = useState<S>(DEF);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try { setS({ ...DEF, ...JSON.parse(localStorage.getItem("a11y") || "{}") }); } catch { /* yo‘q */ }
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const set = (patch: Partial<S>) => {
    const n = { ...s, ...patch };
    setS(n);
    apply(n);
    try {
      if (JSON.stringify(n) === JSON.stringify(DEF)) localStorage.removeItem("a11y");
      else localStorage.setItem("a11y", JSON.stringify(n));
    } catch { /* maxfiy rejim */ }
  };

  const toggle = (k: "contrast" | "links" | "still", label: string) => (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-2">
      <span>{abc(label)}</span>
      <input type="checkbox" checked={s[k]} onChange={(e) => set({ [k]: e.target.checked })} className="h-5 w-5 accent-[var(--color-brand)]" />
    </label>
  );

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="a11y-panel"
        className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10 hover:text-accent"
        aria-label={abc(t.title)}
        title={abc(t.title)}
      >
        <Accessibility className="h-4 w-4" aria-hidden="true" />
      </button>
      {open && (
        <div id="a11y-panel" role="group" aria-label={abc(t.title)} className="card absolute right-0 top-full z-[80] mt-2 w-72 p-4 text-[15px] text-ink shadow-xl">
          <p className="font-extrabold">{abc(t.title)}</p>
          <fieldset className="mt-3">
            <legend className="text-sm text-ink-2">{abc(t.size)}</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {t.sizes.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => set({ fs: i as S["fs"] })}
                  aria-pressed={s.fs === i}
                  className={`rounded-lg border px-1 py-1.5 font-bold ${s.fs === i ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}
                  style={{ fontSize: `${13 + i * 2}px` }}
                >
                  {abc(label)}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-2 divide-y divide-line">
            {toggle("contrast", t.contrast)}
            {toggle("links", t.links)}
            {toggle("still", t.still)}
          </div>
          <button type="button" onClick={() => set(DEF)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />{abc(t.reset)}
          </button>
        </div>
      )}
    </div>
  );
}
