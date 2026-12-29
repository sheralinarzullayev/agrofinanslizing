"use client";
// Admin’ga kirgan xodim saytni ko‘rganda pastda chiqadigan “✏️ Tahrirlash” paneli.
// Oddiy mehmonda hech qanday so‘rov yuborilmaydi: admin panel ochilganda brauzerga “afl-admin” belgisi yoziladi
// (cms/components/AdminProvider.tsx), faqat shu belgi bor bo‘lsa server so‘raladi va u kirganligini tekshiradi.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Link = { label: string; href: string };
const FLAG = "afl-admin";
const HIDE = "afl-editbar-hidden";

export function EditBar() {
  const path = usePathname();
  const [links, setLinks] = useState<Link[] | null>(null);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!document.cookie.split("; ").some((c) => c === `${FLAG}=1`)) return;
    setHidden(sessionStorage.getItem(HIDE) === "1");
    let alive = true;
    fetch(`/api/edit-links/?path=${encodeURIComponent(path)}`, { credentials: "same-origin", cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401 || r.status === 403) {
          document.cookie = `${FLAG}=; path=/; max-age=0; SameSite=Lax`; // admin’dan chiqilgan
          return null;
        }
        return r.ok ? ((await r.json()) as { links: Link[] }).links : null;
      })
      .then((l) => alive && setLinks(l))
      .catch(() => {});
    return () => { alive = false; };
  }, [path]);

  if (!links?.length) return null;
  const [main, ...rest] = links;

  if (hidden)
    return (
      <button type="button" className="afl-editbar afl-editbar--mini print:hidden" onClick={() => { sessionStorage.removeItem(HIDE); setHidden(false); }} aria-label="Tahrirlash panelini ko‘rsatish" title="Tahrirlash panelini ko‘rsatish">
        ✏️
      </button>
    );

  return (
    <div className="afl-editbar print:hidden" role="region" aria-label="Admin: tahrirlash">
      <span className="afl-editbar__badge">Admin</span>
      <a className="afl-editbar__main" href={main.href} target="_blank" rel="noopener">✏️ {main.label}</a>
      {rest.length > 0 && (
        <div className="afl-editbar__more">
          <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Yana {rest.length} ▾</button>
          {open && (
            <ul>
              {rest.map((l) => (
                <li key={l.href + l.label}><a href={l.href} target="_blank" rel="noopener">{l.label}</a></li>
              ))}
            </ul>
          )}
        </div>
      )}
      <button type="button" className="afl-editbar__close" onClick={() => { sessionStorage.setItem(HIDE, "1"); setHidden(true); setOpen(false); }} aria-label="Yashirish" title="Yashirish (shu oynada)">✕</button>
    </div>
  );
}
