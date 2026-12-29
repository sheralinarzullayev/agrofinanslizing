"use client";
// Brauzer tili ruscha yoki inglizcha bo‘lgan mehmonga bir marta: “Сайт есть на русском — Перейти”.
// Bosilsa yoki yopilsa, eslab qolinadi (localStorage) va boshqa chiqmaydi. Til almashtirgichdan tanlov ham eslab qolinadi.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Languages, X } from "lucide-react";

type T = { text: string; go: string; close: string };
const KEY = "lang-pref";

export function LangSuggest({ current, t }: { current: string; t: Record<"ru" | "en", T> }) {
  const path = usePathname() || `/${current}/`;
  const [target, setTarget] = useState<"ru" | "en" | null>(null);
  useEffect(() => {
    let pref: string | null = null;
    try { pref = localStorage.getItem(KEY); } catch { /* maxfiy rejim */ }
    const remember = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[hreflang]") as HTMLAnchorElement | null;
      const code = a?.getAttribute("href")?.match(/^\/([a-z]{2})(\/|$)/)?.[1];
      if (code) try { localStorage.setItem(KEY, code); } catch { /* */ }
    };
    document.addEventListener("click", remember, true);
    const nav = (navigator.languages?.[0] || navigator.language || "").toLowerCase();
    const want = nav.startsWith("ru") ? "ru" : nav.startsWith("en") ? "en" : null;
    const show = () => { if (!pref && want && want !== current) setTarget(want); };
    // Cookie oynasi ochiq bo‘lsa — ustma-ust tushmasligi uchun tanlov qilingandan keyin chiqadi
    let consent: string | null = "x";
    try { consent = localStorage.getItem("afl-consent"); } catch { /* */ }
    if (consent) show(); else window.addEventListener("afl-consent", show, { once: true });
    return () => { document.removeEventListener("click", remember, true); window.removeEventListener("afl-consent", show); };
  }, [current]);
  if (!target) return null;
  const rest = path.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  const tt = t[target];
  const done = (code: string) => { try { localStorage.setItem(KEY, code); } catch { /* */ } setTarget(null); };
  return (
    <div className="lang-suggest fixed inset-x-3 bottom-24 z-50 mx-auto max-w-md lg:bottom-6" lang={target === "ru" ? "ru" : "en"} role="region" aria-label={tt.text}>
      <div className="card flex items-center gap-3 p-3 pl-4 shadow-xl">
        <Languages className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-sm font-semibold">{tt.text}</p>
        <a href={`/${target}${rest || "/"}`} hrefLang={target} onClick={() => done(target)} className="btn btn-accent shrink-0 !min-h-10 !px-4 !py-1.5 text-sm">{tt.go}</a>
        <button type="button" onClick={() => done(current)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-bg" aria-label={tt.close}><X className="h-4 w-4" aria-hidden="true" /></button>
      </div>
    </div>
  );
}
