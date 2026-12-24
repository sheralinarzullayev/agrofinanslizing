"use client";
// Admin → Sozlamalar → “Sayt holati”: to‘ldirilmagan joylar (tekshirish tugmasi bilan) va zaxira nusxalar ro‘yxati.
import { useEffect, useState } from "react";
import type { TodoResult } from "../todo-scan";
import type { BackupInfo } from "../backup";

export const NoSave = () => null;

const box: React.CSSProperties = { border: "1px solid var(--theme-elevation-150)", borderRadius: 8, padding: "20px 24px", marginBottom: 24, background: "var(--theme-elevation-0)" };
const btn: React.CSSProperties = { padding: "8px 16px", borderRadius: 6, border: "1px solid var(--theme-elevation-800)", background: "var(--theme-elevation-800)", color: "var(--theme-elevation-0)", cursor: "pointer", fontWeight: 600 };
const muted: React.CSSProperties = { color: "var(--theme-elevation-500)", fontSize: 13 };
const LANGS = [["uz", "O‘Z"], ["oz", "ЎЗ"], ["ru", "РУ"], ["en", "EN"]] as const;
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(1)} MB`;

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
