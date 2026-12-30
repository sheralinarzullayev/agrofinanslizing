"use client";
// Admin → Ochiq ma’lumotlar → Aksiyadorlar hujjatlari (ro‘yxat tepasida): openinfo.uz bilan solishtirish.
import { useState } from "react";
import type { CompareResult, CmpItem } from "../openinfo";

const box: React.CSSProperties = { border: "1px solid var(--theme-elevation-150)", borderRadius: 8, padding: "16px 20px", margin: "0 0 20px", background: "var(--theme-elevation-0)" };
const btn: React.CSSProperties = { padding: "7px 14px", borderRadius: 6, border: "1px solid var(--theme-elevation-800)", background: "var(--theme-elevation-800)", color: "var(--theme-elevation-0)", cursor: "pointer", fontWeight: 600 };
const btn2: React.CSSProperties = { ...btn, background: "transparent", color: "var(--theme-elevation-800)" };
const muted: React.CSSProperties = { color: "var(--theme-elevation-500)", fontSize: 13 };
const dmy = (s: string) => (s ? s.split("-").reverse().join(".") : "");

function List({ title, hint, items, color, render }: { title: string; hint: string; items: CmpItem[]; color: string; render?: (x: CmpItem) => React.ReactNode }) {
  return (
    <details open={items.length > 0 && items.length <= 15} style={{ borderTop: "1px solid var(--theme-elevation-100)", padding: "10px 0" }}>
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>
        <span style={{ color: items.length ? color : "var(--theme-success-500)" }}>{items.length ? items.length : "✓"}</span> {title}
      </summary>
      <p style={{ ...muted, margin: "4px 0 8px" }}>{hint}</p>
      {items.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
          {items.map((x, i) => (
            <li key={x.key ?? x.id ?? i} style={{ margin: "3px 0" }}>
              <span style={muted}>{dmy(x.date)}</span>{" "}
              {x.id ? <a href={`/admin/collections/documents/${x.id}`}>{x.title}</a> : x.url ? <a href={x.url} target="_blank" rel="noreferrer">{x.title}</a> : x.title}
              {x.note && <span style={muted}> — {x.note}</span>}
              {render?.(x)}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

export function OpeninfoCompare() {
  const [busy, setBusy] = useState<"" | "cmp" | "sync">("");
  const [res, setRes] = useState<CompareResult | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const compare = async () => {
    setBusy("cmp"); setErr(null);
    try {
      const r = await fetch("/api/openinfo/compare", { credentials: "include" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? r.status);
      setRes(j);
    } catch (e) { setErr((e as Error).message); } finally { setBusy(""); }
  };
  const sync = async () => {
    setBusy("sync"); setErr(null); setMsg(null);
    try {
      const r = await fetch("/api/openinfo/sync", { method: "POST", credentials: "include" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? r.status);
      setMsg(j.busy ? "Sinxronlash hozir boshqa jarayonda ketyapti — bir necha daqiqadan keyin qayta tekshiring." :
        `Qo‘shildi: ${j.facts} fakt, ${j.announcements} e’lon, ${j.meetingPdfs ?? 0} yig‘ilish PDF, ${j.reports} hisobot, ${j.audits ?? 0} audit xulosasi, ${j.charters ?? 0} ustav${j.errors?.length ? `. Xatolar (${j.errors.length}): ${j.errors.slice(0, 3).join("; ")}` : ""}.`);
      setBusy(""); await compare();
    } catch (e) { setErr((e as Error).message); setBusy(""); }
  };
  const manualDup = res?.manual.filter((x) => x.match) ?? [];
  const manualOnly = res?.manual.filter((x) => !x.match) ?? [];
  return (
    <div className="afl-before" style={box}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <strong>openinfo.uz bilan solishtirish</strong>
        <button type="button" style={btn} onClick={compare} disabled={!!busy}>{busy === "cmp" ? "Tekshirilmoqda…" : res ? "Qayta tekshirish" : "Tekshirish"}</button>
        {res && <button type="button" style={btn2} onClick={sync} disabled={!!busy}>{busy === "sync" ? "Sinxronlanmoqda… (1–3 daqiqa)" : "Hozir sinxronlash"}</button>}
      </div>
      <p style={{ ...muted, margin: "6px 0 0" }}>openinfo.uz’dagi barcha hujjatlar saytdagilar bilan solishtiriladi: nimasi tushib qolgani, yashirilgani va qaysi qo‘lda yuklangan hujjat takror bo‘lishi mumkinligi ko‘rinadi. Hech narsa o‘zgartirilmaydi.</p>
      {err && <p style={{ color: "var(--theme-error-500)" }}>Xato: {err}</p>}
      {msg && <p style={{ color: "var(--theme-success-500)" }}>{msg}</p>}
      {res && (
        <div style={{ marginTop: 12 }}>
          <p style={muted}>
            openinfo.uz’da: <b>{res.counts.openinfo}</b> · saytda: <b>{res.counts.site}</b> (openinfo.uz’dan {res.counts.siteOpeninfo}, qo‘lda {res.counts.manual}; yashirilgan {res.counts.hidden}) · tekshirildi {new Date(res.checkedAt).toLocaleString("uz-UZ")}
          </p>
          <List title="openinfo.uz’da bor, saytda yo‘q" hint="Saytga hali qo‘shilmagan yoki o‘chirilgan yozuvlar. Nomi bosilsa openinfo.uz’dagi sahifa ochiladi." items={res.missing} color="var(--theme-error-500)" />
          <List title="Saytda yashirilgan (openinfo.uz’dan olingan)" hint="“Saytda ko‘rsatilmasin” belgilangan. Odatda shu sanada qo‘lda yuklangan hujjat bor bo‘lgani uchun — takrorlanmasligi uchun avtomatik yashirilgan." items={res.hidden} color="#b07800" />
          <List title="openinfo.uz’da endi topilmadi" hint="Saytda bor, lekin openinfo.uz’dan olib tashlangan ko‘rinadi. Tekshirib, kerak bo‘lmasa yashiring." items={res.gone} color="#b07800" />
          <List title="Qo‘lda yuklangan — openinfo.uz’da o‘xshashi bor" hint="Shu bo‘lim va sanada (hisobotlarda — shu yil va davrda) openinfo.uz’da ham yozuv bor. Takror bo‘lsa, bittasini yashiring." items={manualDup} color="#b07800"
            render={(x) => { const m = (x as CmpItem & { match: CmpItem | null }).match; return m ? <span style={muted}> ↔ <a href={m.url} target="_blank" rel="noreferrer">{m.title}</a></span> : null; }} />
          <List title="Faqat saytda (qo‘lda yuklangan, openinfo.uz’da yo‘q)" hint="Bu normal holat: nizomlar, bayonnomalar va eski saytdan ko‘chirilgan hujjatlar openinfo.uz’da bo‘lmasligi mumkin." items={manualOnly} color="var(--theme-elevation-600)" />
        </div>
      )}
    </div>
  );
}
