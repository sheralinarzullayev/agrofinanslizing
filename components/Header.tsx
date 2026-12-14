"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { TrackLink } from "./TrackLink";
import { Logo } from "./Logo";

type Item = { label: string; href: string };
export function Header({ home, items, call, menuLabel, closeLabel }: { home: string; items: Item[]; call: Item; menuLabel: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <Link href={home} className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((it) => {
              const active = path?.startsWith(it.href) && it.href !== home;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-[15px] font-semibold hover:text-brand ${active ? "text-brand" : "text-ink"}`}
                  >
                    {it.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <TrackLink event="phone_click" params={{ place: "header" }} href={call.href} className="btn btn-accent hidden sm:inline-flex !min-h-11 !py-2">
            <Phone className="h-4 w-4" aria-hidden="true" /> {call.label}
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
      <div id="mobile-nav" hidden={!open} className="border-t border-line bg-white lg:hidden">
        <nav aria-label="Mobile">
          <ul className="container-x py-3">
            {items.map((it) => (
              <li key={it.href}>
                <Link href={it.href} className="block rounded-lg px-2 py-3 text-lg font-semibold hover:bg-bg">
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
