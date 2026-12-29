"use client";
// Admin → Aksiyadorlar hujjatlari → “Ommaviy yuklash”: bir nechta PDF’ni birdan tashlash.
// Har bir fayl serverga yuklanadi (/api/documents-bulk/upload), bo‘lim, tur, yil, davr va nom fayl nomi va PDF matnidan
// taxmin qilinadi (lib/doc-guess.ts). Jadvalda tekshirib, tuzatib, “Saqlash” bosiladi — hujjatlar yaratiladi.
import { useRef, useState } from "react";
import { DOC_TYPES, PERIODS, SECTIONS } from "../../lib/sh-meta";

const box: React.CSSProperties = { border: "1px solid var(--theme-elevation-150)", borderRadius: 8, padding: "16px 20px", margin: "0 0 20px", background: "var(--theme-elevation-0)" };
const btn: React.CSSProperties = { padding: "7px 14px", borderRadius: 6, border: "1px solid var(--theme-elevation-800)", background: "var(--theme-elevation-800)", color: "var(--theme-elevation-0)", cursor: "pointer", fontWeight: 600 };
const btn2: React.CSSProperties = { ...btn, background: "transparent", color: "var(--theme-elevation-800)" };
const inp: React.CSSProperties = { width: "100%", padding: "5px 6px", border: "1px solid var(--theme-elevation-200)", borderRadius: 4, background: "var(--theme-input-bg, var(--theme-elevation-0))", color: "inherit", font: "inherit", fontSize: 13 };
const muted: React.CSSProperties = { color: "var(--theme-elevation-600)", fontSize: 13, margin: 0 };

type Row = {
  key: string; name: string; state: "uploading" | "ready" | "error" | "saved";
  error?: string; fileId?: string | number; hasText?: boolean;
  title: string; titleRu: string; titleEn: string; section: string; docType: string; year: number; period: string; publishedAt: string;
};

const today = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10);

export function BulkUpload() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [drag, setDrag] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const set = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const add = async (files: FileList | File[]) => {
    setMsg(null);
    const list = [...files].filter((f) => /\.pdf$/i.test(f.name) || f.type === "application/pdf");
    const fresh: Row[] = list.map((f, i) => ({
      key: `${Date.now()}-${i}-${f.name}`, name: f.name, state: "uploading",
      title: "", titleRu: "", titleEn: "", section: "boshqa-elonlar", docType: "other", year: new Date().getFullYear(), period: "", publishedAt: today(),
    }));
    setRows((rs) => [...rs, ...fresh]);
    // Ketma-ket (hostingni ortiqcha yuklamaslik uchun)
    for (let i = 0; i < list.length; i++) {
      const fd = new FormData();
      fd.append("file", list[i]);
      try {
        const r = await fetch("/api/documents-bulk/upload/", { method: "POST", body: fd, credentials: "include" });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || r.statusText);
        const g = j.guess;
        set(fresh[i].key, { state: "ready", fileId: j.fileId, hasText: j.hasText, title: g.title.uz, titleRu: g.title.ru, titleEn: g.title.en, section: g.section, docType: g.docType, year: g.year, period: g.period ?? "" });
      } catch (e) {
        set(fresh[i].key, { state: "error", error: (e as Error).message });
      }
    }
  };

  const remove = async (r: Row) => {
    setRows((rs) => rs.filter((x) => x.key !== r.key));
    if (r.fileId && r.state !== "saved") await fetch(`/api/documents-bulk/file/${r.fileId}/`, { method: "DELETE", credentials: "include" }).catch(() => {});
  };

  const save = async () => {
    setSaving(true); setMsg(null);
    let ok = 0, bad = 0;
    for (const r of rows.filter((x) => x.state === "ready")) {
      if (!r.title.trim()) { set(r.key, { error: "Nomi bo‘sh" }); bad++; continue; }
      try {
        const res = await fetch("/api/documents/", {
          method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: { uz: r.title.trim(), ru: r.titleRu.trim() || null, en: r.titleEn.trim() || null },
            section: r.section, docType: r.docType, year: Number(r.year), period: r.period || null,
            publishedAt: `${r.publishedAt}T00:00:00.000Z`, file: r.fileId,
          }),
        });
        const j = await res.json();
        if (!res.ok) throw new Error(j.errors?.[0]?.data?.errors?.[0]?.message || j.errors?.[0]?.message || res.statusText);
        set(r.key, { state: "saved", error: undefined }); ok++;
      } catch (e) {
        set(r.key, { error: (e as Error).message }); bad++;
      }
    }
    setSaving(false);
    setMsg(`Saqlandi: ${ok} ta${bad ? `, xato: ${bad} ta` : ""}.${ok ? " Ro‘yxatni ko‘rish uchun sahifani yangilang." : ""}`);
  };

  const ready = rows.filter((r) => r.state === "ready").length;
  const uploading = rows.some((r) => r.state === "uploading");

  if (!open) return (
    <div className="afl-before" style={{ margin: "0 0 16px" }}>
      <button type="button" style={btn2} onClick={() => setOpen(true)}>⇪ Ommaviy yuklash (bir nechta PDF)</button>
    </div>
  );

  return (
    <div className="afl-before" style={box}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
        <h3 style={{ margin: "0 0 6px" }}>Hujjatlarni ommaviy yuklash</h3>
        <button type="button" style={btn2} onClick={async () => { for (const r of rows) if (r.state !== "saved") await remove(r); setRows([]); setOpen(false); }}>Yopish</button>
      </div>
      <p style={muted}>PDF fayllarni shu yerga tashlang. Bo‘lim, tur, yil va nom fayl nomi va PDF ichidagi matndan taxmin qilinadi — tekshirib, kerak bo‘lsa tuzating va “Saqlash”ni bosing. ЎЗ (kirill) nom avtomatik yoziladi.</p>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
        style={{ margin: "12px 0", padding: "22px 16px", border: `2px dashed ${drag ? "var(--theme-success-500)" : "var(--theme-elevation-300)"}`, borderRadius: 8, textAlign: "center", cursor: "pointer" }}
      >
        <strong>PDF’larni shu yerga tashlang</strong> yoki bosib tanlang
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" multiple hidden onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = ""; }} />
      </div>

      {rows.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 960 }}>
            <thead>
              <tr style={{ textAlign: "left" }}>
                <th style={{ padding: 4 }}>Fayl</th><th style={{ padding: 4, minWidth: 260 }}>Nomi (O‘Z / РУ / EN)</th><th style={{ padding: 4 }}>Bo‘lim</th>
                <th style={{ padding: 4 }}>Turi</th><th style={{ padding: 4, width: 70 }}>Yil</th><th style={{ padding: 4, width: 70 }}>Davr</th><th style={{ padding: 4 }}>Nashr sanasi</th><th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const dis = r.state !== "ready";
                return (
                  <tr key={r.key} style={{ borderTop: "1px solid var(--theme-elevation-150)", verticalAlign: "top", opacity: r.state === "saved" ? 0.6 : 1 }}>
                    <td style={{ padding: 4, wordBreak: "break-all", maxWidth: 180 }}>
                      {r.name}
                      <div style={{ ...muted, fontSize: 12 }}>
                        {r.state === "uploading" ? "Yuklanmoqda…" : r.state === "saved" ? "✓ Saqlandi" : r.state === "error" ? "" : r.hasText ? "Matndan aniqlandi" : "Skaner — faqat fayl nomidan"}
                      </div>
                      {r.error && <div style={{ color: "var(--theme-error-500)", fontSize: 12 }}>{r.error}</div>}
                    </td>
                    <td style={{ padding: 4 }}>
                      <input style={inp} value={r.title} disabled={dis} onChange={(e) => set(r.key, { title: e.target.value })} placeholder="O‘Z" aria-label="Nomi (O‘Z)" />
                      <input style={{ ...inp, marginTop: 3 }} value={r.titleRu} disabled={dis} onChange={(e) => set(r.key, { titleRu: e.target.value })} placeholder="РУ (ixtiyoriy)" aria-label="Nomi (РУ)" />
                      <input style={{ ...inp, marginTop: 3 }} value={r.titleEn} disabled={dis} onChange={(e) => set(r.key, { titleEn: e.target.value })} placeholder="EN (ixtiyoriy)" aria-label="Nomi (EN)" />
                    </td>
                    <td style={{ padding: 4 }}>
                      <select style={inp} value={r.section} disabled={dis} onChange={(e) => set(r.key, { section: e.target.value })} aria-label="Bo‘lim">
                        {SECTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: 4 }}>
                      <select style={inp} value={r.docType} disabled={dis} onChange={(e) => set(r.key, { docType: e.target.value })} aria-label="Turi">
                        {DOC_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: 4 }}><input style={inp} type="number" min={2006} max={2100} value={r.year} disabled={dis} onChange={(e) => set(r.key, { year: Number(e.target.value) })} aria-label="Yil" /></td>
                    <td style={{ padding: 4 }}>
                      <select style={inp} value={r.period} disabled={dis} onChange={(e) => set(r.key, { period: e.target.value })} aria-label="Davr">
                        <option value="">—</option>
                        {PERIODS.map((v) => <option key={v} value={v}>{v === "year" ? "Yil" : v.toUpperCase()}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: 4 }}><input style={inp} type="date" value={r.publishedAt} disabled={dis} onChange={(e) => set(r.key, { publishedAt: e.target.value })} aria-label="Nashr sanasi" /></td>
                    <td style={{ padding: 4 }}>{r.state !== "saved" && <button type="button" style={{ ...btn2, padding: "3px 8px" }} onClick={() => remove(r)} aria-label={`${r.name} — olib tashlash`}>✕</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 0 && (
        <div style={{ marginTop: 12, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" style={btn} onClick={save} disabled={saving || uploading || !ready}>{saving ? "Saqlanmoqda…" : `Saqlash (${ready} ta)`}</button>
          {msg && <span style={{ fontWeight: 600 }}>{msg}</span>}
        </div>
      )}
    </div>
  );
}
