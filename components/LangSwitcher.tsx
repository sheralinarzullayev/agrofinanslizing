"use client";
import { usePathname } from "next/navigation";

type L = { code: string; label: string; name: string; hreflang: string };
export function LangSwitcher({ current, langs, label }: { current: string; langs: L[]; label: string }) {
  const path = usePathname() || `/${current}/`;
  const rest = path.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-0.5">
        {langs.map((l) => (
          <li key={l.code}>
            <a
              href={`/${l.code}${rest || "/"}`}
              hrefLang={l.hreflang}
              lang={l.hreflang}
              aria-current={l.code === current ? "true" : undefined}
              title={l.name}
              className={`inline-flex min-h-8 min-w-8 items-center justify-center rounded-md px-1 text-[12px] sm:min-w-9 sm:px-1.5 sm:text-[13px] font-bold ${
                l.code === current ? "bg-white/15 text-white" : "text-white/75 hover:text-white"
              }`}
            >
              <span className="sr-only">{l.name}: </span>
              <span aria-hidden="true">{l.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
