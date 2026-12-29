import Link from "next/link";
import { BookOpen, LayoutGrid, RefreshCw } from "lucide-react";
import { readLastSync } from "@/lib/sync-status";
import type { Dict, Locale } from "@/lib/i18n";
import { SECTION_SLUGS } from "@/lib/sh-meta";

// Aksiyadorlar bo‘limining ichki menyusi: desktopda yon panel, mobilda yig‘iladigan ro‘yxat
export function ShNav({ lang, d, active }: { lang: Locale; d: Dict; active: string }) {
  const base = `/${lang}/aksiyadorlarga/`;
  const items = [
    { key: "hub", href: base, label: d.sh.h1, icon: LayoutGrid },
    ...SECTION_SLUGS.map((s) => ({ key: s, href: `${base}${s}/`, label: d.sh.sections[s].t, icon: null })),
    { key: "hujjatlar", href: `${base}hujjatlar/`, label: d.sh.library, icon: BookOpen },
  ];
  const current = items.find((i) => i.key === active);
  const list = (
    <ul className="space-y-0.5">
      {items.map((i) => {
        const on = i.key === active;
        const Icon = i.icon;
        return (
          <li key={i.key}>
            <Link
              href={i.href}
              aria-current={on ? "page" : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm leading-snug ${on ? "bg-brand font-bold text-white" : "text-ink hover:bg-brand-50"} ${Icon ? "font-semibold" : ""}`}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
              {i.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
  return (
    <nav aria-label={d.sh.menu}>
      <details className="card p-2 lg:hidden">
        <summary className="cursor-pointer list-item px-3 py-2 font-bold">{d.sh.sectionsTitle}{current && current.key !== "hub" ? `: ${current.label}` : ""}</summary>
        <div className="mt-2">{list}</div>
      </details>
      <div className="card sticky top-24 hidden p-2 lg:block">{list}</div>
    </nav>
  );
}

/** “Ma’lumotlar holati: 28.12.2026, openinfo.uz bilan solishtirildi” — oxirgi muvaffaqiyatli sinxronlash */
function DataStatus({ lang, d }: { lang: Locale; d: Dict }) {
  const at = readLastSync();
  if (!at) return null;
  const t = new Date(Date.parse(at) + 5 * 3600_000); // Toshkent
  const date = `${String(t.getUTCDate()).padStart(2, "0")}.${String(t.getUTCMonth() + 1).padStart(2, "0")}.${t.getUTCFullYear()}`;
  return (
    <p className="mt-10 flex items-center gap-2 border-t border-line pt-4 text-sm text-ink-2" lang={lang === "oz" ? "uz-Cyrl" : lang}>
      <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{d.sh.status.replace("{date}", date)}</span>
    </p>
  );
}

export function ShShell({ lang, d, active, children }: { lang: Locale; d: Dict; active: string; children: React.ReactNode }) {
  return (
    <section className="section !pt-8">
      <div className="container-x grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside><ShNav lang={lang} d={d} active={active} /></aside>
        <div className="min-w-0">
          {children}
          <DataStatus lang={lang} d={d} />
        </div>
      </div>
    </section>
  );
}
