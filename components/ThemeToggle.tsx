"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useAbc } from "@/components/AbcProvider";

type Theme = "light" | "dark";
const L: Record<string, { dark: string; light: string }> = {
  uz: { dark: "Qorong‘i rejimni yoqish", light: "Yorug‘ rejimni yoqish" },
  oz: { dark: "Қоронғи режимни ёқиш", light: "Ёруғ режимни ёқиш" },
  ru: { dark: "Включить тёмную тему", light: "Включить светлую тему" },
  en: { dark: "Switch to dark mode", light: "Switch to light mode" },
};

/** Yorug‘/qorong‘i rejim almashtirgichi. Boshlang‘ich holatni layout’dagi kichik skript o‘rnatadi
 *  (sahifa yorug‘ bo‘lib miltillamasligi uchun), tanlov localStorage’da saqlanadi. */
export function ThemeToggle({ lang }: { lang: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    // Foydalanuvchi o‘zi tanlamagan bo‘lsa, qurilma sozlamasi o‘zgarganda ham ergashadi
    const mq = matchMedia("(prefers-color-scheme: dark)");
    // “Quyosh bo‘yicha” rejim: quyosh botganda/chiqqanda sahifa ochiq tursa ham rejim almashadi
    const h = document.documentElement;
    const next = Number(h.dataset.sunNext || 0);
    let timer = 0;
    if (next > Date.now() && next - Date.now() < 864e5) {
      timer = window.setTimeout(() => {
        try { if (localStorage.getItem("theme")) return; } catch {}
        const t: Theme = h.dataset.theme === "dark" ? "light" : "dark";
        h.dataset.theme = t;
        setTheme(t);
      }, next - Date.now() + 1000);
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (h.dataset.sunMode) return;
      try { if (localStorage.getItem("theme")) return; } catch {}
      const t: Theme = e.matches ? "dark" : "light";
      document.documentElement.dataset.theme = t;
      setTheme(t);
    };
    mq.addEventListener("change", onChange);
    return () => { mq.removeEventListener("change", onChange); clearTimeout(timer); };
  }, []);
  const abc = useAbc();
  const l = L[lang] ?? L.uz;
  const t = { dark: abc(l.dark), light: abc(l.light) };
  const next: Theme = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
    setTheme(next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t[next]}
      title={t[next]}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/80 hover:bg-white/15 hover:text-white"
    >
      {/* SSR paytida ikkalasi ham CSS orqali tanlanadi — gidratatsiyagacha to‘g‘ri belgi ko‘rinadi */}
      <Moon className="h-4 w-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-4 w-4 dark:block" aria-hidden="true" />
    </button>
  );
}
