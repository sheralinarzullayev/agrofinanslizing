"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, Phone, ChevronDown, Search } from "lucide-react";
import { TrackLink } from "./TrackLink";
import { Logo } from "./Logo";

type Item = { label: string; href: string; children?: Item[] };
export function Header({ home, items, call, search, menuLabel, closeLabel, badge }: { home: string; items: Item[]; call: Item; search: Item; menuLabel: string; closeLabel: string; badge?: string | null }) {
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const path = usePathname();
  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    if (!open && !sub) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setSub(null); } };
    const onClick = (e: MouseEvent) => { if (sub && navRef.current && !navRef.current.contains(e.target as Node)) setSub(null); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, [open, sub]);
  const isActive = (it: Item): boolean => (!!path?.startsWith(it.href) && it.href !== home) || !!it.children?.some(isActive);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="container-x flex h-[68px] items-center justify-between gap-3 sm:gap-4">
        <div className="flex min-w-0 shrink items-center gap-2">
          <Link href={home} className="min-w-0 shrink" data-logo>
            <Logo className="h-[22px] w-auto max-w-full min-[360px]:h-[26px]" />
          </Link>
          {/* Yubiley yili: “20 yil” nishoni (admin → Kompaniya → Yubiley) */}
          {badge && <span className="jubilee-badge hidden shrink-0 whitespace-nowrap rounded-full border-2 border-[#FFD400] bg-[#FFD400]/15 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-ink sm:inline-block">{badge}</span>}
        </div>
        <nav ref={navRef} aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {items.map((it) => {
              const active = isActive(it);
              if (it.children) {
                const id = `sub-${it.href.replace(/\W/g, "")}`;
                const isOpen = sub === it.href;
                return (
                  <li key={it.href} className="relative">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={id}
                      onClick={() => setSub(isOpen ? null : it.href)}
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2 py-2 text-[14px] font-semibold hover:text-brand xl:px-3 xl:text-[15px] ${active ? "text-brand" : "text-ink"}`}
                    >
                      {it.label}<ChevronDown className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                    <ul id={id} hidden={!isOpen} className="absolute left-0 top-full mt-2 min-w-56 rounded-2xl border border-line bg-surface p-2 shadow-lg">
                      {it.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} aria-current={path === c.href ? "page" : undefined} className={`block rounded-lg px-3 py-2 font-semibold hover:bg-bg ${path?.startsWith(c.href) ? "text-brand" : "text-ink"}`}>
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap rounded-lg px-2 py-2 text-[14px] font-semibold hover:text-brand xl:px-3 xl:text-[15px] ${active ? "text-brand" : "text-ink"}`}
                  >
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href={search.href} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line hover:border-brand hover:text-brand" aria-label={search.label} title={search.label}>
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <TrackLink event="phone_click" params={{ place: "header" }} href={call.href} className="btn btn-accent hidden shrink-0 whitespace-nowrap sm:inline-flex !min-h-11 !py-2">
            <Phone className="h-4 w-4" aria-hidden="true" /> {/* 1024–1279 px: faqat belgi (menyu sig‘ishi uchun), yozuv ekran o‘quvchi uchun qoladi */}<span className="lg:max-xl:sr-only">{call.label}</span>
          </TrackLink>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            <span className="sr-only">{open ? closeLabel : menuLabel}</span>
          </button>
        </div>
      </div>
      <div id="mobile-nav" hidden={!open} className="border-t border-line bg-surface lg:hidden">
        <nav aria-label="Mobile">
          <ul className="container-x py-3">
            {items.map((it) =>
              it.children ? (
                <li key={it.href}>
                  <p className="px-2 pb-1 pt-3 text-sm font-bold uppercase tracking-wide text-ink-2">{it.label}</p>
                  <ul className="border-l-2 border-line pl-3">
                    {it.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} className="block rounded-lg px-2 py-2.5 text-lg font-semibold hover:bg-bg">{c.label}</Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={it.href}>
                  <Link href={it.href} className="block rounded-lg px-2 py-3 text-lg font-semibold hover:bg-bg">
                    {it.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
