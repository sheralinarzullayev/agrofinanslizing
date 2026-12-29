"use client";
// Admin panelning barcha sahifalarini o‘raydi:
// 1) brauzerga “afl-admin=1” belgisini yozadi — saytda “✏️ Tahrirlash” paneli shu belgini ko‘rsa, serverdan havolalarni so‘raydi;
// 2) yangilanishdan keyin birinchi kirishda “Nima yangi” oynasini ko‘rsatadi (cms/whats-new.ts).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LATEST_ID, WHATS_NEW } from "../whats-new";

const SEEN = "afl-whats-new-seen";
export const OPEN_EVENT = "afl-open-whats-new";

export function AdminProvider({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.cookie = "afl-admin=1; path=/; max-age=2592000; SameSite=Lax";
    // Kirish sahifasida emas, kirgandan keyin ko‘rsatamiz
    const onAuthPage = /\/admin\/(login|logout|forgot|reset|verify-totp|setup-totp)/.test(location.pathname);
    if (!onAuthPage && LATEST_ID && localStorage.getItem(SEEN) !== LATEST_ID) setOpen(true);
    const onOpen = () => { setAll(true); setOpen(true); };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function close() {
    localStorage.setItem(SEEN, LATEST_ID);
    setOpen(false);
    setAll(false);
  }

  // Yangi bo‘lmagan bo‘lsa ham, oldingi ko‘rilgandan keyingi barcha yangilanishlar ko‘rsatiladi
  const seen = typeof window === "undefined" ? null : localStorage.getItem(SEEN);
  const seenIdx = WHATS_NEW.findIndex((r) => r.id === seen);
  const releases = all ? WHATS_NEW : WHATS_NEW.slice(0, seenIdx === -1 ? WHATS_NEW.length : Math.max(1, seenIdx));

  return (
    <>
      {children}
      {open && (
        <div className="afl-wn" role="presentation" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="afl-wn__box" role="dialog" aria-modal="true" aria-labelledby="afl-wn-title">
            <div className="afl-wn__head">
              <span aria-hidden="true">🎁</span>
              <h2 id="afl-wn-title">{all ? "Yangilanishlar tarixi" : "Saytga nima qo‘shildi"}</h2>
            </div>
            <div className="afl-wn__body">
              {releases.map((r) => (
                <section key={r.id}>
                  <p className="afl-wn__date">{r.date}</p>
                  <ul>
                    {r.items.map((i) => (
                      <li key={i.title}>
                        <span className="afl-wn__icon" aria-hidden="true">{i.icon}</span>
                        <div>
                          <strong>{i.title}</strong>
                          <p>{i.text}</p>
                          {i.href && <a href={i.href} onClick={close} target={i.href.startsWith("/admin") ? undefined : "_blank"} rel="noopener">Ko‘rish →</a>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="afl-wn__foot">
              <button ref={btn} type="button" className="afl-wn__ok" onClick={close}>Tushunarli</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Bosh paneldagi “Nima yangi?” havolasi */
export function WhatsNewLink() {
  return (
    <button type="button" className="afl-btn afl-btn--ghost" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      🎁 Nima yangi?
    </button>
  );
}
