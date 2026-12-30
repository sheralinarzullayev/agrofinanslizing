// openinfo.uz’dan hisobotlar, muhim faktlar va e’lonlarni avtomatik olish (ochiq API, kalitsiz).
// Har bir yozuv “Aksiyadorlar hujjatlari”ga bir marta qo‘shiladi (openinfoKey — takrorlanmaydi);
// keyin admin panelda nomini o‘zgartirish yoki yashirish mumkin — sinxronlash ularga tegmaydi.
//   Hisobotlar (choraklik/yillik, NSBU va MSFO) — PDF yuklab olinadi va “Hujjat fayllari”ga saqlanadi.
//   Muhim faktlar va e’lonlar — PDF yo‘q: ro‘yxatda 4 tilda nomi, bosilganda openinfo.uz’dagi rasmiy sahifa ochiladi.
import fs from "node:fs";
import path from "node:path";
import type { Payload } from "payload";
import { writeIndicators } from "../lib/indicators";
import { writeLastSync } from "../lib/sync-status";
import { writeQuarters, type Quarter } from "../lib/quarters";

const BASE = "https://openinfo.uz";
export const OPENINFO_ORG_ID = 609; // “AGRO FINANS LIZING” AJ
const SEARCH = "AGRO FINANS LIZING";
const UA = { "User-Agent": "Mozilla/5.0 (compatible; site-sync/1.0)", Accept: "application/json" };

type L4 = { uz: string; ru: string; en: string };

/** Muhim fakt turlari (openinfo.uz raqami bo‘yicha) — 4 tildagi nomi va saytdagi bo‘limi. ЎЗ — O‘Z dan avtomatik. */
const FACTS: Record<number, L4 & { section?: string }> = {
  1: { uz: "Emitent nomining o‘zgarishi", ru: "Изменение наименования эмитента", en: "Change of the issuer’s name" },
  2: { uz: "Emitent manzili, elektron pochtasi yoki veb-saytining o‘zgarishi", ru: "Изменение адреса, электронной почты или веб-сайта эмитента", en: "Change of the issuer’s address, e-mail or website" },
  6: { uz: "Emitentning yuqori boshqaruv organi qarorlari", ru: "Решения высшего органа управления эмитента", en: "Decisions of the issuer’s supreme governing body" },
  8: { uz: "Kuzatuv kengashi, taftish komissiyasi yoki ijroiya organi tarkibidagi o‘zgarishlar", ru: "Изменения в составе наблюдательного совета, ревизионной комиссии или исполнительного органа", en: "Changes in the supervisory board, audit commission or executive body" },
  11: { uz: "Sho‘ba xo‘jalik jamiyatlari ro‘yxatidagi o‘zgarishlar", ru: "Изменения в перечне дочерних хозяйственных обществ", en: "Changes in the list of subsidiaries" },
  12: { uz: "Qaram xo‘jalik jamiyatlari ro‘yxatidagi o‘zgarishlar", ru: "Изменения в перечне зависимых хозяйственных обществ", en: "Changes in the list of dependent companies" },
  19: { uz: "Aktivlar qiymatining 10 foizidan ortiq bitim", ru: "Сделка на сумму более 10% стоимости активов", en: "Transaction exceeding 10% of assets" },
  20: { uz: "Yirik bitim", ru: "Крупная сделка", en: "Major transaction" },
  21: { uz: "Affillangan shaxs bilan bitim tuzilishi", ru: "Заключение сделки с аффилированным лицом", en: "Transaction with an affiliated person" },
  25: { uz: "Qimmatli qog‘ozlar chiqarilishi", ru: "Выпуск ценных бумаг", en: "Issue of securities" },
  30: { uz: "Aksiyalarning 10 foiz va undan ortig‘iga egalik qilishdagi o‘zgarishlar", ru: "Изменения во владении 10% и более акций", en: "Changes in ownership of 10% or more of shares" },
  32: { uz: "Qimmatli qog‘ozlar bo‘yicha daromad hisoblanishi", ru: "Начисление доходов по ценным бумагам", en: "Accrual of income on securities", section: "dividendlar" },
  36: { uz: "Affillangan shaxslar ro‘yxatidagi o‘zgarishlar", ru: "Изменения в списке аффилированных лиц", en: "Changes in the list of affiliated persons", section: "affillangan-shaxslar" },
  41: { uz: "Kuzatuv kengashining dividend to‘lash bo‘yicha tavsiyasi", ru: "Рекомендация наблюдательного совета по выплате дивидендов", en: "Supervisory board recommendation on dividends", section: "dividendlar" },
  42: { uz: "Dividendlar to‘lanishi", ru: "Выплата дивидендов", en: "Payment of dividends", section: "dividendlar" },
  43: { uz: "Qimmatli qog‘ozlarning 35 foiziga egalik qilish", ru: "Владение 35% ценных бумаг", en: "Ownership of 35% of securities" },
  44: { uz: "Ustav kapitalining 20 foizidan ortiq aksiyalar paketini sotib olish", ru: "Приобретение пакета акций более 20% уставного капитала", en: "Acquisition of a stake over 20% of share capital" },
  45: { uz: "50 foizdan ortiq aksiyaga ega aksiyadorning aksiyalarni sotib olish taklifi", ru: "Предложение о выкупе акций акционером, владеющим более 50% акций", en: "Buyback offer by a shareholder holding over 50% of shares" },
};

type Announcement = { id: number; title: string | null; body: string | null; an_type: string; pub_date: string; meeting_date: string | null; pdf_attachment: string | null; organization: number | { id: number } };

const MONTHS: [RegExp, number][] = [
  [/^(январ|yanvar)/i, 1], [/^(феврал|fevral)/i, 2], [/^(март|mart)/i, 3], [/^(апрел|aprel)/i, 4], [/^(май|мая|may)/i, 5], [/^(июн|iyun)/i, 6],
  [/^(июл|iyul)/i, 7], [/^(август|avgust)/i, 8], [/^(сентябр|sentabr|sentyabr)/i, 9], [/^(октябр|oktabr|oktyabr)/i, 10], [/^(ноябр|noyabr)/i, 11], [/^(декабр|dekabr)/i, 12],
];

/** Yig‘ilish sanasi (YYYY-MM-DD): openinfo maydonidan yoki e’lon matnidan (“2024 йил 27 июнь”, “27 июня 2024”, “27.06.2024”) */
export function meetingDate(a: Pick<Announcement, "meeting_date" | "body" | "pub_date">): string | null {
  if (a.meeting_date) return a.meeting_date.slice(0, 10);
  const t = (a.body ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
  const mon = (w: string) => MONTHS.find(([re]) => re.test(w))?.[1];
  const ok = (y: number, m: number | undefined, d: number) => {
    if (!m || d < 1 || d > 31) return null;
    const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const pub = Date.parse(a.pub_date.slice(0, 10));
    const at = Date.parse(iso);
    // yig‘ilish e’londan keyin, odatda 3 oy ichida bo‘ladi — boshqa sanalarni (masalan, ro‘yxat sanasi) chalkashtirmaslik uchun
    return at >= pub - 86_400_000 && at <= pub + 120 * 86_400_000 ? iso : null;
  };
  const W = "([А-Яа-яЎўҚқҒғҲҳA-Za-z‘']+)";
  for (const m of t.matchAll(new RegExp(`(20\\d\\d)\\s*(?:йил|yil|года?|г\\.)?\\s*(\\d{1,2})\\s*[-–]?\\s*${W}`, "gi"))) { const r = ok(+m[1], mon(m[3]), +m[2]); if (r) return r; }
  for (const m of t.matchAll(new RegExp(`(\\d{1,2})\\s*[-–]?\\s*${W}\\s*(20\\d\\d)`, "gi"))) { const r = ok(+m[3], mon(m[2]), +m[1]); if (r) return r; }
  for (const m of t.matchAll(/\b(\d{2})\.(\d{2})\.(20\d\d)\b/g)) { const r = ok(+m[3], +m[2], +m[1]); if (r) return r; }
  return null;
}

/** E’lon turi va matniga qarab 4 tildagi nom va bo‘lim (openinfo.uz’da nom bitta tilda, ba’zan bo‘sh) */
function announcementMeta(a: Announcement): L4 & { section: string; docType: "meeting-notice" | "other" } {
  const text = `${a.title ?? ""} ${(a.body ?? "").replace(/<[^>]+>/g, " ")}`.toLowerCase();
  const has = (...w: string[]) => w.some((x) => text.includes(x));
  const mdate = meetingDate(a);
  const md = mdate ? ` — ${mdate.split("-").reverse().join(".")}` : "";
  const meeting = (section: string) =>
    has("навбатдан ташқари", "внеочеред", "navbatdan tashqari")
      ? { uz: `Aksiyadorlarning navbatdan tashqari umumiy yig‘ilishi to‘g‘risida e’lon${md}`, ru: `Сообщение о проведении внеочередного общего собрания акционеров${md}`, en: `Notice of an extraordinary general meeting of shareholders${md}`, section, docType: "meeting-notice" as const }
      : has("йиллик", "годов", "yillik", "навбатдаги", "очередн", "navbatdagi")
        ? { uz: `Aksiyadorlarning yillik umumiy yig‘ilishi to‘g‘risida e’lon${md}`, ru: `Сообщение о проведении годового общего собрания акционеров${md}`, en: `Notice of the annual general meeting of shareholders${md}`, section, docType: "meeting-notice" as const }
        : { uz: `Aksiyadorlarning umumiy yig‘ilishi to‘g‘risida e’lon${md}`, ru: `Сообщение об общем собрании акционеров${md}`, en: `Notice of the general meeting of shareholders${md}`, section, docType: "meeting-notice" as const };
  if (a.an_type === "meetings") return meeting("umumiy-yigilish-elonlari");
  if (a.an_type === "tender")
    return has("аудитор", "auditor")
      ? { uz: "Auditorlik tashkilotini tanlash bo‘yicha tanlov", ru: "Конкурс по отбору аудиторской организации", en: "Tender for the selection of an audit firm", section: "tanlovlar-va-tenderlar", docType: "other" }
      : { uz: "Tanlov (tender) e’loni", ru: "Объявление о конкурсе (тендере)", en: "Tender announcement", section: "tanlovlar-va-tenderlar", docType: "other" };
  // “Boshqa” e’lonlar: odatda qo‘shimcha aksiyalar chiqarilishi (va imtiyozli huquq) to‘g‘risidagi bildirishnoma
  if (has("қўшимча акция", "дополнительн", "qo‘shimcha aksiya", "qo'shimcha aksiya", "имтиёзли", "преимуществ", "imtiyozli"))
    return { uz: "Qo‘shimcha aksiyalar chiqarilishi to‘g‘risida bildirishnoma", ru: "Уведомление о выпуске дополнительных акций", en: "Notice on the issue of additional shares", section: "boshqa-elonlar", docType: "other" };
  if (has("умумий йиғилиш", "общего собрания", "общее собрание", "umumiy yig")) return meeting("boshqa-elonlar");
  return { uz: "Jamiyat e’loni", ru: "Объявление общества", en: "Company announcement", section: "boshqa-elonlar", docType: "other" };
}

type Fact = { id: number; pub_date: string; fact_title: string | null; fact_short_title: string | null; fact_number: number; object_id: number; organization: number };
type Report = {
  id: number; object_id: number | null; pub_date: string; report_type: string; pdf_url?: string | null;
  properties?: { report_type?: string | null; org_type?: string | null } | null; organization_name?: string;
};

async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return (await r.json()) as T;
}

async function all<T>(endpoint: string): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= 50; page++) {
    const d = await getJson<{ results: T[]; total_pages?: number; next?: string | null }>(
      `${BASE}${endpoint}?page=${page}&page_size=100&search=${encodeURIComponent(SEARCH)}`,
    );
    out.push(...d.results);
    if (!d.next || (d.total_pages && page >= d.total_pages)) break;
  }
  return out;
}

const isOurs = (name?: string) => !!name && /AGRO\s+FINANS\s+LIZING/i.test(name);

/** Hisobot davri: openinfo.uz faqat e’lon sanasini beradi. Choraklik — yil ichidagi tartibi bo‘yicha (1–3-chorak),
 *  yillik — o‘tgan yil uchun (yanvar–fevralda e’lon qilingani — undan oldingi yil uchun). */
function periods(reports: Report[]) {
  const res = new Map<number, { year: number; period: "year" | "q1" | "q2" | "q3" | "q4" }>();
  const quarters = reports.filter((r) => r.properties?.report_type === "quarter").sort((a, b) => a.pub_date.localeCompare(b.pub_date));
  const byYear = new Map<number, Report[]>();
  for (const r of quarters) {
    const y = Number(r.pub_date.slice(0, 4));
    byYear.set(y, [...(byYear.get(y) ?? []), r]);
  }
  for (const [y, list] of byYear) {
    list.forEach((r, i) => {
      const m = Number(r.pub_date.slice(5, 7));
      const q = list.length <= 3 ? i + 1 : m <= 3 ? 4 : Math.min(3, Math.floor((m - 1) / 3));
      res.set(r.id, q === 4 ? { year: y - 1, period: "q4" } : { year: y, period: `q${q}` as "q1" | "q2" | "q3" });
    });
  }
  for (const r of reports.filter((x) => x.properties?.report_type === "annual")) {
    const y = Number(r.pub_date.slice(0, 4)), m = Number(r.pub_date.slice(5, 7));
    res.set(r.id, { year: m <= 2 ? y - 2 : y - 1, period: "year" });
  }
  return res;
}

function reportTitle(r: Report, year: number, period: string): L4 {
  const msfo = r.report_type === "MSFO";
  if (period === "year")
    return msfo
      ? { uz: `${year}-yil uchun MHXS bo‘yicha yillik moliyaviy hisobot`, ru: `Годовая финансовая отчётность по МСФО за ${year} год`, en: `IFRS annual financial statements for ${year}` }
      : { uz: `${year}-yil uchun yillik hisobot`, ru: `Годовой отчёт за ${year} год`, en: `Annual report for ${year}` };
  const q = period.slice(1);
  return { uz: `${year}-yil ${q}-chorak hisoboti`, ru: `Квартальный отчёт за ${q} квартал ${year} года`, en: `Quarterly report for Q${q} ${year}` };
}

const day = (s: string) => s.slice(0, 10);

/** Bitta jarayon ishlashi uchun qulf (cPanel’da bir nechta Node jarayoni bo‘lishi mumkin).
 *  Qulf ichida egasining PID’i bor va ish davomida har daqiqada yangilanadi. Egasi o‘lgan (Stop/qayta ishga tushirish)
 *  yoki 5 daqiqadan beri yangilanmagan qulf eskirgan hisoblanadi va olib tashlanadi. */
let running = false;
function lock(): (() => void) | null {
  if (running) return null;
  const db = (process.env.DATABASE_URI || "file:./data/cms.db").replace(/^file:/, "");
  const dir = path.join(path.dirname(db), ".openinfo-sync.lock");
  const owner = path.join(dir, "owner");
  const stale = () => {
    try {
      if (Date.now() - fs.statSync(dir).mtimeMs > 5 * 60 * 1000) return true;
      const pid = Number(fs.readFileSync(owner, "utf8"));
      if (!pid) return Date.now() - fs.statSync(dir).mtimeMs > 60 * 1000; // eski formatdagi qulf
      if (pid === process.pid) return true; // shu jarayon, lekin sinxronlash ketmayapti (running=false)
      try { process.kill(pid, 0); return false; } catch (e) { return (e as NodeJS.ErrnoException).code === "ESRCH"; }
    } catch {
      return true;
    }
  };
  try {
    fs.mkdirSync(dir, { recursive: false });
  } catch {
    if (!stale()) return null;
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir);
    } catch {
      return null;
    }
  }
  try { fs.writeFileSync(owner, String(process.pid)); } catch { /* */ }
  running = true;
  const beat = setInterval(() => { try { const t = new Date(); fs.utimesSync(dir, t, t); } catch { /* */ } }, 60_000);
  beat.unref();
  return () => {
    clearInterval(beat);
    running = false;
    fs.rmSync(dir, { recursive: true, force: true });
  };
}

/** Yillik hisobot (BHMS/NSBU) asosiy ko‘rsatkichlari, ming so‘mda. Aksiyadorlar sahifasidagi grafik uchun. */
export type Indicator = { year: number; assets: number; equity: number; netProfit: number; dividend: number | null; reportId: number };

const num = (s: unknown) => {
  const n = Number(String(s ?? "").replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

type Row = { tnum?: string; title?: string; value?: string; value1?: string; value2?: string; value3?: string; value4?: string };

/** openinfo.uz’dagi har bir yillik hisobotning tuzilgan ma’lumotlari (balans 400/480, moliyaviy natija 270, dividend) */
export async function fetchIndicators(): Promise<Indicator[]> {
  const list = (await all<Report & { content_type?: number }>("/api/v2/reports/main/")).filter(
    (r) => isOurs(r.organization_name) && r.report_type === "NSBU" && r.properties?.report_type === "annual" && r.object_id,
  );
  const byYear = new Map<number, Indicator & { pub: string }>();
  for (const r of list) {
    const d = await getJson<{
      reporting_year?: string | null; pub_date: string;
      balance_sheet_report?: Row[]; financial_results_report?: Row[]; accrued_income_report?: Row[];
    }>(`${BASE}/api/v2/reports/jsc/annual/${r.object_id}/`);
    const B = new Map((d.balance_sheet_report ?? []).map((x) => [x.tnum, x]));
    const F = new Map((d.financial_results_report ?? []).map((x) => [x.tnum, x]));
    if (!B.get("400") || !F.get("270")) continue;
    const year = d.reporting_year ? Number(d.reporting_year.slice(0, 4)) : Number(d.pub_date.slice(0, 4)) - 1;
    const div = (d.accrued_income_report ?? []).find((x) => /прост/i.test(x.title ?? "") && /одну акцию/i.test(x.title ?? ""));
    const it = {
      year, reportId: r.id, pub: d.pub_date,
      assets: num(B.get("400")!.value2), equity: num(B.get("480")?.value2),
      netProfit: num(F.get("270")!.value3) - num(F.get("270")!.value4),
      dividend: div ? num(div.value) : null,
    };
    const prev = byYear.get(year);
    if (!prev || prev.pub < it.pub) byYear.set(year, it);
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year).map(({ pub: _p, ...x }) => x);
}

/** Choraklik hisobotlar (BHMS): davr oxiridagi aktivlar, yil boshidan sof tushum va sof foyda (o‘tgan yilning shu davri bilan) */
export async function fetchQuarters(): Promise<Quarter[]> {
  const list = (await all<Report>("/api/v2/reports/main/")).filter(
    (r) => isOurs(r.organization_name) && r.report_type === "NSBU" && r.properties?.report_type === "quarter" && r.object_id,
  );
  const byKey = new Map<string, Quarter & { pub: string }>();
  for (const r of list) {
    const d = await getJson<{ reporting_year?: string | null; pub_date: string; quarter_balance_sheet_report?: Row[]; quarter_financial_results_report?: Row[] }>(
      `${BASE}/api/v2/reports/jsc/quarter/${r.object_id}/`,
    );
    const end = d.reporting_year; // davr oxiri, masalan 2026-09-30
    if (!end) continue;
    const q = Math.ceil(Number(end.slice(5, 7)) / 3);
    if (q < 1 || q > 3) continue; // 4-chorak — yillik hisobotda
    const B = new Map((d.quarter_balance_sheet_report ?? []).map((x) => [x.tnum, x]));
    const F = new Map((d.quarter_financial_results_report ?? []).map((x) => [x.tnum, x]));
    if (!B.get("400") || !F.get("270")) continue;
    const rev = F.get("010"), np = F.get("270")!;
    const prevKnown = (x?: Row) => !!x && (num(x.value3) !== 0 || num(x.value4) !== 0);
    const it = {
      year: Number(end.slice(0, 4)), q, reportId: r.id, pub: d.pub_date,
      assets: num(B.get("400")!.value2),
      revenue: num(rev?.value1), revenuePrev: prevKnown(rev) ? num(rev!.value3) : null,
      netProfit: num(np.value1) - num(np.value2), netProfitPrev: prevKnown(np) ? num(np.value3) - num(np.value4) : null,
    };
    const k = `${it.year}-${q}`, prev = byKey.get(k);
    if (!prev || prev.pub < it.pub) byKey.set(k, it);
  }
  return [...byKey.values()].sort((a, b) => a.year - b.year || a.q - b.q).map(({ pub: _p, ...x }) => x);
}

export type SyncResult = { facts: number; announcements: number; meetingPdfs: number; reports: number; audits: number; charters: number; skipped: number; errors: string[] };

export async function syncOpeninfo(payload: Payload): Promise<SyncResult | null> {
  const release = lock();
  if (!release) return null;
  const res: SyncResult = { facts: 0, announcements: 0, meetingPdfs: 0, reports: 0, audits: 0, charters: 0, skipped: 0, errors: [] };
  try {
    const existing = await payload.find({
      collection: "documents", where: { openinfoKey: { exists: true } }, limit: 10_000, pagination: false, depth: 0, select: { openinfoKey: true },
    });
    const have = new Set((existing.docs as { openinfoKey?: string | null }[]).map((d) => d.openinfoKey).filter(Boolean));
    const ctx = { context: { openinfoSync: true } };

    // 1. Muhim faktlar
    const facts = (await all<Fact>("/api/v2/disclosure/facts/")).filter((f) => f.organization === OPENINFO_ORG_ID);
    for (const f of facts) {
      const key = `fact:${f.fact_number}:${f.object_id}`;
      if (have.has(key)) { res.skipped++; continue; }
      const meta = FACTS[f.fact_number];
      const title = meta
        ? { uz: meta.uz, ru: meta.ru, en: meta.en }
        : { uz: `Muhim fakt №${f.fact_number}`, ru: f.fact_title || `Существенный факт №${f.fact_number}`, en: `Material fact No. ${f.fact_number}` };
      try {
        await payload.create({
          collection: "documents", ...ctx,
          data: {
            title, section: (meta?.section ?? "muhim-faktlar") as never, docType: "fact", year: Number(f.pub_date.slice(0, 4)), publishedAt: day(f.pub_date),
            externalUrl: `${BASE}/uz/facts/${f.fact_number}/${f.object_id}`, source: "openinfo", openinfoKey: key,
          } as never,
        });
        have.add(key);
        res.facts++;
      } catch (e) {
        res.errors.push(`${key}: ${(e as Error).message}`);
      }
    }

    // 2. E’lonlar (umumiy yig‘ilish, tanlovlar, boshqa) — openinfo.uz’dagi sahifaga havola.
    //    Shu bo‘limda shu sanada qo‘lda yuklangan hujjat bo‘lsa — takrorlanmasligi uchun saytda yashiriladi.
    const anns = (await all<Announcement>("/api/v2/announcement/main/")).filter(
      (a) => (typeof a.organization === "object" ? a.organization?.id : a.organization) === OPENINFO_ORG_ID,
    );
    for (const a of anns) {
      const key = `announce:${a.id}`;
      if (have.has(key)) { res.skipped++; continue; }
      const m = announcementMeta(a);
      const date = day(a.pub_date);
      try {
        await payload.create({
          collection: "documents", ...ctx,
          data: {
            title: { uz: m.uz, ru: m.ru, en: m.en }, section: m.section as never, docType: m.docType, year: Number(date.slice(0, 4)), publishedAt: date,
            externalUrl: `${BASE}/uz/announce/${a.id}`, source: "openinfo", openinfoKey: key,
          } as never,
        });
        const next = new Date(Date.parse(date) + 86_400_000).toISOString().slice(0, 10);
        await payload.update({
          collection: "documents", ...ctx,
          where: { and: [{ source: { equals: "manual" } }, { section: { equals: m.section } }, { hidden: { not_equals: true } }, { publishedAt: { greater_than_equal: date } }, { publishedAt: { less_than: next } }] },
          data: { hidden: true },
        });
        have.add(key);
        res.announcements++;
      } catch (e) {
        res.errors.push(`${key}: ${(e as Error).message}`);
      }
    }

    // 2b. Umumiy yig‘ilish e’lonlari — openinfo’ning elektron imzoli PDF’i saytga yuklanadi (havola o‘rniga)
    try { res.meetingPdfs = await attachMeetingPdfs(payload, anns, ctx, res.errors); }
    catch (e) { res.errors.push(`yig‘ilish PDF: ${(e as Error).message}`); }

    // 3. Hisobotlar (PDF)
    const reports = (await all<Report>("/api/v2/reports/main/")).filter((r) => isOurs(r.organization_name) && r.properties?.report_type);
    const per = periods(reports);
    for (const r of reports) {
      const key = `report:${r.report_type}:${r.id}`;
      if (have.has(key)) { res.skipped++; continue; }
      const p = per.get(r.id);
      if (!p) continue;
      try {
        const pdfUrl = r.pdf_url || `${BASE}/ru/reports/to_pdf${r.id}/`;
        const pdf = await fetch(pdfUrl, { headers: { "User-Agent": UA["User-Agent"] }, signal: AbortSignal.timeout(120_000) });
        const buf = Buffer.from(await pdf.arrayBuffer());
        if (!pdf.ok || buf.subarray(0, 4).toString() !== "%PDF") throw new Error(`PDF olinmadi (${pdf.status})`);
        const type = p.period === "year" ? "annual" : "quarterly";
        const name = `${p.year}-${type}-${p.period === "year" ? (r.report_type === "MSFO" ? "msfo" : "nsbu") : p.period}.pdf`;
        const file = await payload.create({ collection: "files", data: {}, file: { data: buf, mimetype: "application/pdf", name, size: buf.length } });
        await payload.create({
          collection: "documents", ...ctx,
          data: {
            title: reportTitle(r, p.year, p.period), section: "moliyaviy-hisobotlar", docType: type, year: p.year, period: p.period,
            publishedAt: day(r.pub_date), file: file.id, source: "openinfo", openinfoKey: key,
          } as never,
        });
        have.add(key);
        res.reports++;
      } catch (e) {
        res.errors.push(`${key}: ${(e as Error).message}`);
      }
    }
    // 3b. Auditorlik xulosalari (openinfo.uz → tashkilot → Moliyaviy hisobotlar → “Auditorlik xulosasi”)
    try {
      res.audits = await syncAudits(payload, have, ctx, res.errors);
    } catch (e) {
      res.errors.push(`audits: ${(e as Error).message}`);
    }
    // 3c. Ustav (openinfo.uz → tashkilot → “Nizom”)
    try {
      res.charters = await syncCharters(payload, have, ctx, res.errors);
    } catch (e) {
      res.errors.push(`charters: ${(e as Error).message}`);
    }
    // 4. Asosiy ko‘rsatkichlar (aksiyadorlar sahifasidagi grafik) — data/openinfo-indicators.json
    try {
      const ind = await fetchIndicators();
      if (ind.length) writeIndicators(ind);
    } catch (e) {
      res.errors.push(`indicators: ${(e as Error).message}`);
    }
    // 5. Choraklik ko‘rsatkichlar — data/openinfo-quarters.json
    try {
      const qs = await fetchQuarters();
      if (qs.length) writeQuarters(qs);
    } catch (e) {
      res.errors.push(`quarters: ${(e as Error).message}`);
    }
    writeLastSync(); // aksiyadorlar sahifalaridagi “Ma’lumotlar holati” sanasi
    return res;
  } finally {
    release();
  }
}

type Audit = { id: number; pub_date: string; organization_id: number; report_type: string; pdf_file?: string; pdf_url?: string | null };

/** Audit qaysi yil uchun: PDF matnidan (“2024 йил 31 декабр”, “за 2020 год”), fayl nomidan, bo‘lmasa — e’lon yilidan bitta oldingi */
async function auditYear(a: Audit, buf: Buffer): Promise<number> {
  const pats = [/(20\d\d)\s*(?:йил|yil)\s*31\s*(?:декабр|dekabr)/i, /за\s*(20\d\d)\s*год/i, /31\s*декабря\s*(20\d\d)/i, /(20\d\d)[\s_-]*(?:йил|yil)\s+(?:якун|yakun)/i];
  const pub = Number(a.pub_date.slice(0, 4));
  const ok = (y: number) => y >= 2006 && y < pub + 1;
  try {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await extractText(pdf, { mergePages: true });
    pdf.cleanup?.();
    for (const re of pats) { const m = re.exec(String(text)); if (m && ok(+m[1])) return +m[1]; }
  } catch { /* skaner qilingan PDF — matn yo‘q */ }
  const name = decodeURIComponent(a.pdf_file ?? "").replace(/_/g, " ");
  for (const re of [/за\s*(20\d\d)/i, /(20\d\d)\s*(?:йил|й\.|год|yil)/i]) { const m = re.exec(name); if (m && ok(+m[1])) return +m[1]; }
  return pub - 1;
}

async function syncAudits(payload: Payload, have: Set<unknown>, ctx: { context: Record<string, unknown> }, errors: string[]) {
  const list: Audit[] = [];
  for (let page = 1; page <= 20; page++) {
    const d = await getJson<{ results: Audit[]; total_pages?: number }>(`${BASE}/api/v2/reports/unified-financial-reports/?organization=${OPENINFO_ORG_ID}&page=${page}`);
    list.push(...(d.results ?? []));
    if (!d.total_pages || page >= d.total_pages) break;
  }
  const audits = list.filter((a) => a.report_type === "Audition" && a.organization_id === OPENINFO_ORG_ID && a.pdf_url).sort((a, b) => a.pub_date.localeCompare(b.pub_date));
  const own = await payload.find({ collection: "documents", where: { and: [{ source: { equals: "openinfo" } }, { section: { equals: "audit-xulosalari" } }] }, limit: 500, depth: 0, pagination: false });
  const years = new Set((own.docs as { year?: number }[]).map((d) => d.year));
  let added = 0;
  for (const a of audits) {
    const key = `audit:${a.id}`;
    if (have.has(key)) continue;
    try {
      const u = new URL(a.pdf_url!);
      u.pathname = u.pathname.split("/").map((x) => encodeURIComponent(decodeURIComponent(x))).join("/");
      const r = await fetch(u, { headers: { "User-Agent": UA["User-Agent"] }, signal: AbortSignal.timeout(120_000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (!r.ok || buf.subarray(0, 4).toString() !== "%PDF") throw new Error(`PDF olinmadi (${r.status})`);
      const year = await auditYear(a, buf);
      if (years.has(year)) continue; // o‘sha yil uchun xulosa bor (openinfo’da bir xil fayl ikki marta joylangan)
      const file = await payload.create({ collection: "files", data: {}, file: { data: buf, mimetype: "application/pdf", name: `${year}-audit-xulosasi.pdf`, size: buf.length } });
      await payload.create({
        collection: "documents", ...ctx,
        data: {
          title: { uz: `${year}-yil uchun auditorlik xulosasi`, ru: `Аудиторское заключение за ${year} год`, en: `Independent auditor’s report for ${year}` },
          section: "audit-xulosalari", docType: "audit", year, period: "year",
          publishedAt: day(a.pub_date), file: file.id, source: "openinfo", openinfoKey: key,
        } as never,
      });
      have.add(key); years.add(year); added++;
    } catch (e) {
      errors.push(`${key}: ${(e as Error).message}`);
    }
  }
  // openinfo’dan olingan xulosalar bor bo‘lsa — qo‘lda yuklangan eski audit fayllari saytdan yashiriladi (o‘chirilmaydi)
  if (years.size)
    await payload.update({
      collection: "documents", ...ctx,
      where: { and: [{ source: { equals: "manual" } }, { section: { equals: "audit-xulosalari" } }, { docType: { equals: "audit" } }, { hidden: { not_equals: true } }] },
      data: { hidden: true },
    });
  return added;
}

/** Umumiy yig‘ilish e’lonlariga PDF biriktirish: faylsiz openinfo hujjatlari uchun /ru/announce/to_pdf/{id}/ yuklab olinadi.
 *  Yuklab bo‘lmasa — hujjat openinfo sahifasiga havola bo‘lib qoladi va keyingi sinxronlashda qayta uriniladi. */
async function attachMeetingPdfs(payload: Payload, anns: Announcement[], ctx: { context: Record<string, unknown> }, errors: string[]) {
  const byId = new Map(anns.map((a) => [`announce:${a.id}`, a]));
  const docs = await payload.find({
    collection: "documents", depth: 0, limit: 200, pagination: false,
    where: { and: [{ source: { equals: "openinfo" } }, { section: { equals: "umumiy-yigilish-elonlari" } }, { openinfoKey: { like: "announce:" } }, { file: { exists: false } }] },
  });
  let added = 0;
  for (const d of docs.docs as { id: number | string; openinfoKey?: string | null }[]) {
    const a = d.openinfoKey ? byId.get(d.openinfoKey) : undefined;
    if (!a) continue;
    try {
      const r = await fetch(`${BASE}/ru/announce/to_pdf/${a.id}/`, { headers: { "User-Agent": UA["User-Agent"] }, signal: AbortSignal.timeout(120_000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (!r.ok || buf.subarray(0, 4).toString() !== "%PDF") throw new Error(`PDF olinmadi (${r.status})`);
      const date = day(a.pub_date);
      const file = await payload.create({ collection: "files", data: {}, file: { data: buf, mimetype: "application/pdf", name: `${date}-yigilish-elon-${a.id}.pdf`, size: buf.length } });
      const m = announcementMeta(a);
      await payload.update({ collection: "documents", id: d.id, ...ctx, data: { file: file.id, title: { uz: m.uz, ru: m.ru, en: m.en } } as never });
      added++;
    } catch (e) {
      errors.push(`${d.openinfoKey} PDF: ${(e as Error).message}`);
    }
  }
  return added;
}

type Charter = { id: number; organization: number; pdf_file?: string; pub_date: string; status?: string };

async function syncCharters(payload: Payload, have: Set<unknown>, ctx: { context: Record<string, unknown> }, errors: string[]) {
  const list: Charter[] = [];
  for (let page = 1; page <= 20; page++) {
    const d = await getJson<{ results: Charter[]; total_pages?: number }>(`${BASE}/api/v2/announcement/charts/?organization_id=${OPENINFO_ORG_ID}&page=${page}&page_size=50`);
    list.push(...(d.results ?? []));
    if (!d.total_pages || page >= d.total_pages) break;
  }
  const charters = list.filter((c) => c.organization === OPENINFO_ORG_ID && c.pdf_file && (!c.status || c.status === "approved"));
  let added = 0;
  for (const c of charters) {
    const key = `charter:${c.id}`;
    if (have.has(key)) continue;
    try {
      const url = `${BASE}/media/${c.pdf_file!.split("/").map((x) => encodeURIComponent(x)).join("/")}`;
      const r = await fetch(url, { headers: { "User-Agent": UA["User-Agent"] }, signal: AbortSignal.timeout(120_000) });
      const buf = Buffer.from(await r.arrayBuffer());
      if (!r.ok || buf.subarray(0, 4).toString() !== "%PDF") throw new Error(`PDF olinmadi (${r.status})`);
      const date = day(c.pub_date), [y, m, dd] = date.split("-");
      const dmy = `${dd}.${m}.${y}`;
      const file = await payload.create({ collection: "files", data: {}, file: { data: buf, mimetype: "application/pdf", name: `${date}-ustav.pdf`, size: buf.length } });
      await payload.create({
        collection: "documents", ...ctx,
        data: {
          title: { uz: `Jamiyat ustavi (yangi tahrir, ${dmy})`, ru: `Устав общества (новая редакция, ${dmy})`, en: `Company charter (new edition, ${dmy})` },
          section: "nizomlar", docType: "charter", year: Number(y),
          publishedAt: date, file: file.id, source: "openinfo", openinfoKey: key,
        } as never,
      });
      have.add(key); added++;
    } catch (e) {
      errors.push(`${key}: ${(e as Error).message}`);
    }
  }
  // openinfo’dan ustavlar olingan bo‘lsa — qo‘lda yuklangan eski ustav fayllari yashiriladi (ichki nizomlarga tegilmaydi)
  const own = await payload.count({ collection: "documents", where: { and: [{ source: { equals: "openinfo" } }, { section: { equals: "nizomlar" } }] } });
  if (own.totalDocs) {
    const manual = await payload.find({ collection: "documents", where: { and: [{ source: { equals: "manual" } }, { section: { equals: "nizomlar" } }, { hidden: { not_equals: true } }] }, locale: "all" as never, limit: 500, depth: 0, pagination: false });
    for (const d of manual.docs as { id: number | string; title?: unknown }[])
      if (/ustav|устав|charter/i.test(JSON.stringify(d.title ?? "")))
        await payload.update({ collection: "documents", id: d.id, ...ctx, data: { hidden: true } as never });
  }
  return added;
}

/** Server ishga tushganda (1 daqiqadan keyin) va har 6 soatda. OPENINFO_SYNC=off — o‘chirish. */
export function scheduleOpeninfoSync(payload: Payload) {
  if (process.env.OPENINFO_SYNC === "off" || process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production") return;
  const run = async () => {
    try {
      const r = await syncOpeninfo(payload);
      if (!r) { setTimeout(run, 5 * 60 * 1000).unref(); return; } // boshqa jarayon band — 5 daqiqadan keyin
      if (r && (r.facts || r.announcements || r.meetingPdfs || r.reports || r.audits || r.charters || r.errors.length))
        payload.logger.info(`openinfo.uz: +${r.facts} fakt, +${r.announcements} e’lon, +${r.meetingPdfs} yig‘ilish PDF, +${r.reports} hisobot, +${r.audits} audit xulosasi, +${r.charters} ustav${r.errors.length ? `, ${r.errors.length} xato: ${r.errors.slice(0, 3).join("; ")}` : ""}`);
    } catch (e) {
      payload.logger.warn(`openinfo.uz sinxronlash xatosi: ${(e as Error).message} — 30 daqiqadan keyin qayta urinadi`);
      setTimeout(run, 30 * 60 * 1000).unref();
    }
  };
  setTimeout(run, 60_000).unref();
  setInterval(run, 6 * 60 * 60 * 1000).unref();
}

/* ---------- Admin: openinfo.uz va sayt hujjatlarini solishtirish ---------- */

export type CmpItem = { key?: string; id?: string; title: string; date: string; section?: string; url?: string; note?: string };
export type CompareResult = {
  checkedAt: string;
  counts: { openinfo: number; site: number; siteOpeninfo: number; manual: number; hidden: number };
  /** openinfo.uz’da bor, saytda yo‘q */
  missing: CmpItem[];
  /** openinfo.uz’dan olingan, lekin saytda yashirilgan */
  hidden: CmpItem[];
  /** openinfo.uz’dan olingan, endi u yerda topilmadi (o‘chirilgan bo‘lishi mumkin) */
  gone: CmpItem[];
  /** qo‘lda yuklangan: openinfo.uz’da o‘xshashi bor (takror bo‘lishi mumkin) yoki yo‘q (faqat saytda) */
  manual: (CmpItem & { match: CmpItem | null })[];
};

/** openinfo.uz’dagi barcha yozuvlarni sayt hujjatlari bilan solishtiradi (hech narsa yozmaydi) */
export async function compareOpeninfo(payload: Payload): Promise<CompareResult> {
  const [facts, anns, reports, site] = await Promise.all([
    all<Fact>("/api/v2/disclosure/facts/").then((x) => x.filter((f) => f.organization === OPENINFO_ORG_ID)),
    all<Announcement>("/api/v2/announcement/main/").then((x) => x.filter((a) => (typeof a.organization === "object" ? a.organization?.id : a.organization) === OPENINFO_ORG_ID)),
    all<Report>("/api/v2/reports/main/").then((x) => x.filter((r) => isOurs(r.organization_name) && r.properties?.report_type)),
    payload.find({ collection: "documents", depth: 0, limit: 10_000, pagination: false, sort: "-publishedAt", overrideAccess: true }),
  ]);
  type OI = CmpItem & { key: string; year?: number; period?: string };
  const oi: OI[] = [];
  for (const f of facts) {
    const meta = FACTS[f.fact_number];
    oi.push({
      key: `fact:${f.fact_number}:${f.object_id}`, title: meta?.uz ?? `Muhim fakt №${f.fact_number}${f.fact_title ? ` — ${f.fact_title}` : ""}`,
      date: day(f.pub_date), section: meta?.section ?? "muhim-faktlar", url: `${BASE}/uz/facts/${f.fact_number}/${f.object_id}`,
    });
  }
  for (const a of anns) {
    const m = announcementMeta(a);
    oi.push({ key: `announce:${a.id}`, title: m.uz, date: day(a.pub_date), section: m.section, url: `${BASE}/uz/announce/${a.id}` });
  }
  const per = periods(reports);
  for (const r of reports) {
    const p = per.get(r.id);
    oi.push({
      key: `report:${r.report_type}:${r.id}`, title: p ? reportTitle(r, p.year, p.period).uz : `Hisobot (${r.report_type}), ${day(r.pub_date)}`,
      date: day(r.pub_date), section: "moliyaviy-hisobotlar", url: r.pdf_url || `${BASE}/ru/reports/to_pdf${r.id}/`,
      year: p?.year, period: p?.period, note: p ? undefined : "Hisobot davri aniqlanmadi — avtomatik qo‘shilmaydi, kerak bo‘lsa qo‘lda yuklang",
    });
  }
  const docs = site.docs as any[];
  const title = (d: any) => d.titleAdmin || d.title?.uz || "—";
  const item = (d: any): CmpItem => ({ id: String(d.id), title: title(d), date: day(String(d.publishedAt ?? "")), section: d.section });
  const byKey = new Map(docs.filter((d) => d.openinfoKey).map((d) => [d.openinfoKey as string, d]));
  const oiKeys = new Set(oi.map((x) => x.key));
  const missing = oi.filter((x) => !byKey.has(x.key)).map(({ year: _y, period: _p, ...x }) => ({ ...x, note: x.note ?? "Keyingi sinxronlashda (har 6 soatda) qo‘shiladi — yoki “Hozir sinxronlash”ni bosing" }));
  const hidden = docs.filter((d) => d.openinfoKey && d.hidden && oiKeys.has(d.openinfoKey)).map(item);
  const gone = docs.filter((d) => d.source === "openinfo" && d.openinfoKey && !oiKeys.has(d.openinfoKey)).map(item);
  const manual = docs
    .filter((d) => d.source !== "openinfo")
    .map((d) => {
      const date = day(String(d.publishedAt ?? ""));
      const m = oi.find((x) =>
        d.docType === "annual" || d.docType === "quarterly"
          ? x.year === d.year && x.period === (d.period || (d.docType === "annual" ? "year" : undefined))
          : x.section === d.section && x.date === date,
      );
      return { ...item(d), note: d.hidden ? "saytda yashirilgan" : undefined, match: m ? { key: m.key, title: m.title, date: m.date, url: m.url } : null };
    });
  return {
    checkedAt: new Date().toISOString(),
    counts: { openinfo: oi.length, site: docs.length, siteOpeninfo: docs.filter((d) => d.source === "openinfo").length, manual: manual.length, hidden: docs.filter((d) => d.hidden).length },
    missing, hidden, gone, manual,
  };
}
