"use client";
// Admin → Sozlamalar → “Sayt holati”: to‘ldirilmagan joylar (tekshirish tugmasi bilan) va zaxira nusxalar ro‘yxati.
import { useEffect, useState } from "react";
import type { TodoResult } from "../todo-scan";
import type { AuditResult, AuditCat } from "../site-audit";
import type { BackupInfo } from "../backup";

export const NoSave = () => null;

const box: React.CSSProperties = { border: "1px solid var(--theme-elevation-150)", borderRadius: 8, padding: "20px 24px", marginBottom: 24, background: "var(--theme-elevation-0)" };
const btn: React.CSSProperties = { padding: "8px 16px", borderRadius: 6, border: "1px solid var(--theme-elevation-800)", background: "var(--theme-elevation-800)", color: "var(--theme-elevation-0)", cursor: "pointer", fontWeight: 600 };
const muted: React.CSSProperties = { color: "var(--theme-elevation-500)", fontSize: 13 };
const LANGS = [["uz", "O‘Z"], ["oz", "ЎЗ"], ["ru", "РУ"], ["en", "EN"]] as const;
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

const CATS: Record<AuditCat, string> = { links: "Havolalar", a11y: "Maxsus imkoniyatlar", seo: "SEO", speed: "Tezlik", images: "Rasmlar" };

/** Saytni bir bosishda tekshirish: tezlik, SEO, maxsus imkoniyatlar, buzilgan havolalar, og‘ir rasmlar (cms/site-audit.ts) */
export function AuditPanel() {
  const [lang, setLang] = useState<string>("uz");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<AuditResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    setBusy(true); setErr(null);
    try {
      const r = await fetch(`/api/site-health/audit?lang=${lang}`, { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      setRes(await r.json());
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  const count = (c: AuditCat) => res?.issues.filter((i) => i.cat === c) ?? [];
  return (
    <div style={box}>
      <h3 style={{ margin: "0 0 6px" }}>Saytni tekshirish</h3>
      <p style={muted}>Barcha sahifalar ochilib tekshiriladi: ochilish tezligi, SEO (sarlavha, tavsif, H1), maxsus imkoniyatlar (rasm tavsifi, bo‘sh havola va tugmalar), buzilgan ichki havolalar va og‘ir rasmlar. 20–90 soniya davom etadi.</p>
      <div style={{ display: "flex", gap: 8, alignItems: "center", margin: "12px 0", flexWrap: "wrap" }}>
        {LANGS.map(([v, l]) => (
          <label key={v} style={{ display: "inline-flex", gap: 4, alignItems: "center", marginRight: 8 }}>
            <input type="radio" name="audit-lang" value={v} checked={lang === v} onChange={() => setLang(v)} /> {l}
          </label>
        ))}
        <button type="button" style={btn} onClick={run} disabled={busy}>{busy ? "Tekshirilmoqda…" : "Saytni tekshirish"}</button>
      </div>
      {err && <p style={{ color: "var(--theme-error-500)" }}>Xato: {err}</p>}
      {res && (
        <div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "8px 0 14px" }}>
            {(Object.keys(CATS) as AuditCat[]).map((c) => {
              const list = count(c), e = list.filter((i) => i.level === "error").length;
              const color = e ? "var(--theme-error-500)" : list.length ? "#b07800" : "var(--theme-success-500)";
              return (
                <div key={c} style={{ border: "1px solid var(--theme-elevation-150)", borderRadius: 8, padding: "8px 14px", minWidth: 130 }}>
                  <div style={muted}>{CATS[c]}</div>
                  <div style={{ fontWeight: 700, color }}>{list.length ? `${e ? `${e} xato` : ""}${e && list.length > e ? ", " : ""}${list.length > e ? `${list.length - e} ogohlantirish` : ""}` : "✓ Muammo yo‘q"}</div>
                </div>
              );
            })}
          </div>
          <p style={muted}>
            {res.scanned} ta sahifa, {res.linksChecked} ta havola, {res.imagesChecked} ta rasm tekshirildi · o‘rtacha ochilish: {(res.avgMs / 1000).toFixed(2)} s · tekshiruv {(res.tookMs / 1000).toFixed(0)} s
            {res.failed.length ? ` · ${res.failed.length} ta sahifa ochilmadi: ${res.failed.join(", ")}` : ""}
          </p>
          {res.slowest.length > 0 && (
            <p style={muted}>Eng sekin sahifalar: {res.slowest.map((x, i) => <span key={x.path}>{i ? ", " : ""}<a href={x.path} target="_blank" rel="noopener">{x.path}</a> ({(x.ms / 1000).toFixed(2)} s)</span>)}</p>
          )}
          {res.issues.length === 0 ? <p><b>Hammasi joyida — muammo topilmadi.</b></p> : (
            <ol style={{ paddingLeft: 20, margin: 0 }}>
              {res.issues.map((it) => (
                <li key={it.cat + it.text} style={{ padding: "10px 0", borderTop: "1px solid var(--theme-elevation-100)" }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "1px 6px", borderRadius: 4, marginRight: 6, color: "#fff", background: it.level === "error" ? "var(--theme-error-500)" : "#b07800" }}>{it.level === "error" ? "XATO" : "OGOHLANTIRISH"}</span>
                    <span style={muted}>{CATS[it.cat]}</span> · <b>{it.text}</b>
                  </div>
                  <div style={{ marginTop: 4 }}><b>Nima qilish kerak:</b> {it.fix}</div>
                  <div style={{ ...muted, marginTop: 4 }}>
                    {it.pages.length} ta sahifada:{" "}
                    {it.pages.slice(0, 8).map((p, i) => <span key={p}>{i ? ", " : ""}<a href={p} target="_blank" rel="noopener">{p}</a></span>)}
                    {it.pages.length > 8 ? ` va yana ${it.pages.length - 8} ta` : ""}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

export function TodoPanel() {
  const [lang, setLang] = useState<string>("uz");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<TodoResult | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const scan = async () => {
    setBusy(true); setErr(null);
    try {
      const r = await fetch(`/api/site-health/todo?lang=${lang}`, { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      setRes(await r.json());
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div style={box}>
      <h3 style={{ margin: "0 0 6px" }}>To‘ldirilmagan joylar</h3>
      <p style={muted}>Saytning barcha sahifalari ochilib, sariq belgilar ([TO‘LDIRING], [TASDIQLANG], [FOTO YUKLANG]…) yig‘iladi. Har bir belgi uchun — qaysi sahifalarda turgani va admin panelning qayerida tuzatilishi. Tekshirish 10–60 soniya davom etadi.</p>
      <div style={{ display: "flex", gap: 8, alignItems: "center", margin: "12px 0", flexWrap: "wrap" }}>
        {LANGS.map(([v, l]) => (
          <label key={v} style={{ display: "inline-flex", gap: 4, alignItems: "center", marginRight: 8 }}>
            <input type="radio" name="todo-lang" value={v} checked={lang === v} onChange={() => setLang(v)} /> {l}
          </label>
        ))}
        <button type="button" style={btn} onClick={scan} disabled={busy}>{busy ? "Tekshirilmoqda…" : "Tekshirish"}</button>
      </div>
      {err && <p style={{ color: "var(--theme-error-500)" }}>Xato: {err}</p>}
      {res && (
        <div>
          <p><b>{res.items.length ? `${res.items.length} ta belgi` : "Hammasi to‘ldirilgan — belgi topilmadi"}</b> <span style={muted}>({res.scanned} ta sahifa tekshirildi{res.failed.length ? `, ${res.failed.length} tasi ochilmadi` : ""})</span></p>
          <ol style={{ paddingLeft: 20, margin: 0 }}>
            {res.items.map((it) => (
              <li key={it.text} style={{ padding: "10px 0", borderTop: "1px solid var(--theme-elevation-100)" }}>
                <div><mark style={{ background: "#fff3c4", color: "#5c4300", padding: "1px 4px", borderRadius: 3 }}>{it.text}</mark></div>
                <div style={{ marginTop: 4 }}><b>Qayerda tuzatiladi:</b> {it.hint}</div>
                <div style={{ ...muted, marginTop: 4 }}>
                  {it.pages.length} ta sahifada:{" "}
                  {it.pages.slice(0, 8).map((p, i) => (
                    <span key={p.path}>{i ? ", " : ""}<a href={p.path} target="_blank" rel="noopener">{p.title}</a></span>
                  ))}
                  {it.pages.length > 8 ? ` va yana ${it.pages.length - 8} ta` : ""}
                </div>
              </li>
            ))}
          </ol>
          {res.failed.length > 0 && <p style={muted}>Ochilmagan sahifalar: {res.failed.join(", ")}</p>}
        </div>
      )}
    </div>
  );
}

export function BackupsPanel() {
  const [list, setList] = useState<{ keep: number; items: BackupInfo[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const load = async (method: "GET" | "POST" = "GET") => {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/site-health/backups", { method, credentials: "include" });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      setList(await r.json());
      if (method === "POST") setMsg("Nusxa olindi.");
    } catch (e) { setMsg(`Xato: ${(e as Error).message}`); } finally { setBusy(false); }
  };
  useEffect(() => { load(); }, []);
  return (
    <div style={box}>
      <h3 style={{ margin: "0 0 6px" }}>Zaxira nusxalar</h3>
      <p style={muted}>
        Har kuni avtomatik: ma’lumotlar bazasi va sayt matnlari serverdagi <code>agrofinanslizing/data/backups/</code> papkasiga saqlanadi
        (cms-SANA.db va site-texts-SANA.json), oxirgi {list?.keep ?? 14} kuni turadi. Kerak bo‘lsa, cPanel → File Manager orqali yuklab oling.
        Rasm va PDF fayllar (media/, files/ papkalari) bu nusxaga kirmaydi.
      </p>
      <div style={{ margin: "12px 0" }}>
        <button type="button" style={btn} onClick={() => load("POST")} disabled={busy}>{busy ? "Kuting…" : "Hozir nusxa olish"}</button>
        {msg && <span style={{ marginLeft: 12 }}>{msg}</span>}
      </div>
      {list && (list.items.length ? (
        <table style={{ borderCollapse: "collapse", minWidth: 360 }}>
          <thead><tr><th style={{ textAlign: "left", padding: "4px 16px 4px 0" }}>Sana</th><th style={{ textAlign: "right", padding: "4px 16px 4px 0" }}>Baza</th><th style={{ textAlign: "right", padding: 4 }}>Matnlar</th></tr></thead>
          <tbody>
            {list.items.map((b) => (
              <tr key={b.date} style={{ borderTop: "1px solid var(--theme-elevation-100)" }}>
                <td style={{ padding: "4px 16px 4px 0" }}>{b.date.split("-").reverse().join(".")}</td>
                <td style={{ textAlign: "right", padding: "4px 16px 4px 0" }}>{mb(b.dbSize)}</td>
                <td style={{ textAlign: "right", padding: 4 }}>{b.textsSize == null ? "—" : mb(b.textsSize)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p style={muted}>Hali nusxa yo‘q. Birinchi nusxa sayt ishga tushganidan bir necha daqiqa o‘tib olinadi.</p>)}
    </div>
  );
}

/** Rasmlar tekshiruvi: past sifat, tavsifsiz yoki tavsifi fayl nomidan olingan, og‘ir rasmlar (cms/media-check.ts) */
export function ImagesPanel() {
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ total: number; items: { id: string; filename: string; issues: string[] }[]; models?: { id: string; name: string; count: number }[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const run = async () => {
    setBusy(true); setErr(null);
    try {
      const r = await fetch("/api/site-health/images", { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      setRes(await r.json());
    } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <div style={box}>
      <h3 style={{ margin: "0 0 6px" }}>Rasmlar tekshiruvi</h3>
      <p style={muted}>Barcha yuklangan rasmlar tekshiriladi: past sifat (kengligi 800 px dan kichik), tavsif (alt-matn) yo‘q yoki fayl nomidan avtomatik olingan, 1 MB dan og‘ir. Juda katta rasmlar yuklashda o‘zi kichraytiriladi (2560 px gacha).</p>
      <div style={{ margin: "12px 0" }}><button type="button" style={btn} onClick={run} disabled={busy}>{busy ? "Tekshirilmoqda…" : "Rasmlarni tekshirish"}</button></div>
      {err && <p style={{ color: "var(--theme-error-500)" }}>Xato: {err}</p>}
      {res?.models && res.models.length > 0 && (
        <div style={{ margin: "0 0 12px" }}>
          <p style={{ fontWeight: 600, margin: "0 0 4px" }}>Galereyasida 5 tadan kam foto bor modellar:</p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
            {res.models.map((m) => <li key={m.id}><a href={`/admin/collections/car-models/${m.id}`}>{m.name || m.id}</a> — {m.count} ta foto</li>)}
          </ul>
        </div>
      )}
      {res && (res.items.length === 0
        ? <p style={{ color: "var(--theme-success-500)", fontWeight: 600 }}>✓ {res.total} ta rasmning hammasi joyida.</p>
        : (
          <>
            <p style={{ fontWeight: 600 }}>{res.total} ta rasmdan {res.items.length} tasida ogohlantirish bor:</p>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
              {res.items.map((x) => (
                <li key={x.id} style={{ margin: "6px 0" }}>
                  <a href={`/admin/collections/media/${x.id}`}>{x.filename}</a>
                  <ul style={{ margin: "2px 0 0", paddingLeft: 18, color: "var(--theme-elevation-600)" }}>{x.issues.map((t) => <li key={t}>{t}</li>)}</ul>
                </li>
              ))}
            </ul>
          </>
        ))}
    </div>
  );
}

/** Xavfsizlik xabarlari: brauzerlar sayt himoyasi (CSP) to‘sib qolgan narsalar haqida yuborgan xabarlar */
export function CspPanel() {
  const [items, setItems] = useState<{ directive: string; blocked: string; page: string; sample?: string; count: number; first: string; last: string }[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = async () => {
    setErr(null);
    try {
      const r = await fetch("/api/site-health/csp", { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
      setItems((await r.json()).items);
    } catch (e) { setErr((e as Error).message); }
  };
  const clear = async () => { await fetch("/api/site-health/csp", { method: "DELETE", credentials: "include" }); setItems([]); };
  useEffect(() => { load(); }, []);
  const dt = (s: string) => new Date(s).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" });
  return (
    <div style={box}>
      <h3 style={{ margin: "0 0 6px" }}>Xavfsizlik xabarlari (CSP)</h3>
      <p style={muted}>Sayt faqat ruxsat etilgan manbalardan skript, rasm va freym yuklaydi. Brauzer begona narsani to‘sib qolsa, shu yerga xabar keladi. Ko‘pincha sabab — mehmonning brauzer kengaytmasi yoki yangi qo‘shilgan xizmat (masalan, chat vidjeti). Bir xil manzildan ko‘p marta kelsa, dasturchiga ko‘rsating.</p>
      <div style={{ margin: "12px 0", display: "flex", gap: 8 }}>
        <button type="button" style={btn} onClick={load}>Yangilash</button>
        {items && items.length > 0 && <button type="button" style={btn} onClick={clear}>Tozalash</button>}
      </div>
      {err && <p style={{ color: "var(--theme-error-500)" }}>Xato: {err}</p>}
      {items && (items.length === 0
        ? <p style={{ color: "var(--theme-success-500)", fontWeight: 600 }}>✓ Xabar yo‘q.</p>
        : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ textAlign: "left" }}><th>Oxirgi marta</th><th>Nima to‘sildi</th><th>Qoida</th><th>Sahifa</th><th>Soni</th></tr></thead>
            <tbody>
              {items.map((x, i) => (
                <tr key={i} style={{ borderTop: "1px solid var(--theme-elevation-150)" }}>
                  <td style={{ padding: "6px 8px 6px 0", whiteSpace: "nowrap" }}>{dt(x.last)}</td>
                  <td style={{ padding: "6px 8px", wordBreak: "break-all" }}>{x.blocked}{x.sample && <div style={muted}>{x.sample}</div>}</td>
                  <td style={{ padding: "6px 8px" }}>{x.directive}</td>
                  <td style={{ padding: "6px 8px" }}><a href={x.page} target="_blank" rel="noreferrer">{x.page}</a></td>
                  <td style={{ padding: "6px 0 6px 8px" }}>{x.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
    </div>
  );
}
