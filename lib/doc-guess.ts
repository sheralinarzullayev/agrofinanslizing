// Hujjatni ommaviy yuklashda (admin → Aksiyadorlar hujjatlari → “Ommaviy yuklash”) fayl nomi va PDF matnidan
// bo‘lim, tur, yil, davr va nomni taxmin qilish. Natija admin’da ko‘rib chiqiladi va tuzatiladi.
import type { DocType, SectionSlug } from "./sh-meta";

export type Period = "year" | "q1" | "q2" | "q3" | "q4" | null;
export type Guess = { section: SectionSlug; docType: DocType; year: number; period: Period; title: { uz: string; ru: string; en: string } };

type Rule = { re: RegExp; section: SectionSlug; docType: DocType; uz: string; ru: string; en: string };
// Tartib muhim: aniqroq qoidalar birinchi
const RULES: Rule[] = [
  { re: /аудитор|auditor|audit\s*xulos|аудит\s*хулос|аудиторск/i, section: "audit-xulosalari", docType: "audit", uz: "{y}-yil uchun auditorlik xulosasi", ru: "Аудиторское заключение за {y} год", en: "Independent auditor’s report for {y}" },
  { re: /bayonnoma|баённома|протокол/i, section: "umumiy-yigilish-bayonnomalari", docType: "minutes", uz: "Aksiyadorlar umumiy yig‘ilishi bayonnomasi ({y})", ru: "Протокол общего собрания акционеров ({y})", en: "Minutes of the general meeting of shareholders ({y})" },
  { re: /yig[‘'`ʻ]?ilish|йиғилиш|собрани/i, section: "umumiy-yigilish-elonlari", docType: "meeting-notice", uz: "Aksiyadorlar umumiy yig‘ilishi to‘g‘risida e’lon ({y})", ru: "Сообщение о проведении общего собрания акционеров ({y})", en: "Notice of the general meeting of shareholders ({y})" },
  { re: /ustav|устав/i, section: "nizomlar", docType: "charter", uz: "Jamiyat ustavi ({y})", ru: "Устав общества ({y})", en: "Company charter ({y})" },
  { re: /nizom|низом|положени|kodeks|кодекс/i, section: "nizomlar", docType: "charter", uz: "", ru: "", en: "" },
  { re: /muhim\s*fakt|муҳим\s*факт|существенн\w*\s*факт/i, section: "muhim-faktlar", docType: "fact", uz: "", ru: "", en: "" },
  { re: /affil|аффил/i, section: "affillangan-shaxslar", docType: "other", uz: "Affillangan shaxslar ro‘yxati ({y})", ru: "Список аффилированных лиц ({y})", en: "List of affiliated persons ({y})" },
  { re: /biznes[\s-]*reja|бизнес[\s-]*(режа|план)/i, section: "biznes-reja", docType: "other", uz: "{y}-yil biznes-rejasi", ru: "Бизнес-план на {y} год", en: "Business plan for {y}" },
  { re: /tanlov|tender|танлов|тендер|конкурс/i, section: "tanlovlar-va-tenderlar", docType: "other", uz: "", ru: "", en: "" },
  { re: /dividend|дивиденд/i, section: "dividendlar", docType: "other", uz: "", ru: "", en: "" },
  { re: /chorak|чорак|квартал|quarter/i, section: "moliyaviy-hisobotlar", docType: "quarterly", uz: "{y}-yil {q}-chorak hisoboti", ru: "Квартальный отчёт за {q} квартал {y} года", en: "Quarterly report for Q{q} {y}" },
  { re: /yillik|йиллик|годово|annual|баланс|balans|moliyaviy\s*hisobot|молиявий\s*ҳисобот|финансов/i, section: "moliyaviy-hisobotlar", docType: "annual", uz: "{y}-yil uchun yillik hisobot", ru: "Годовой отчёт за {y} год", en: "Annual report for {y}" },
];

const ROMAN: Record<string, number> = { I: 1, II: 2, III: 3, IV: 4 };

function guessYear(s: string, now: number): number | null {
  const c = new Map<number, number>();
  for (const m of s.matchAll(/(?<!\d)(20[0-4]\d)(?!\d)/g)) {
    const y = Number(m[1]);
    if (y >= 2006 && y <= now) c.set(y, (c.get(y) ?? 0) + 1);
  }
  // “2024 йил 31 декабр” / “за 2024 год” — eng ishonchli
  const strong = /(20\d\d)\s*(?:йил|yil|г\.|год)\s*31\s*(?:декабр|dekabr)|за\s*(20\d\d)\s*год|(20\d\d)\s*(?:йил|yil|год)\s*(?:якун|yakun|итог)/i.exec(s);
  if (strong) return Number(strong[1] ?? strong[2] ?? strong[3]);
  return [...c.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? null;
}

function guessQuarter(s: string): number | null {
  const m = /(?:^|\D)([1-4])\s*[-–]?\s*(?:chorak|чорак|квартал|кв\.)|(?:^|\s)(IV|III|II|I)\s*(?:chorak|чорак|квартал)|q([1-4])(?!\d)/i.exec(s);
  if (!m) return null;
  return m[1] ? Number(m[1]) : m[2] ? ROMAN[m[2].toUpperCase()] : Number(m[3]);
}

/** Fayl nomidan o‘qiladigan nom: “Ustav_AO_2024.pdf” → “Ustav AO 2024” */
const niceName = (f: string) => f.replace(/\.[a-z0-9]+$/i, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();

export function guessDoc(filename: string, text: string): Guess {
  const now = new Date().getFullYear();
  const head = text.slice(0, 4000);
  const hay = `${filename.replace(/_/g, " ")}\n${head}`;
  const rule = RULES.find((r) => r.re.test(filename.replace(/_/g, " "))) ?? RULES.find((r) => r.re.test(head));
  const year = guessYear(hay, now) ?? now;
  const q = rule?.docType === "quarterly" ? guessQuarter(hay) : null;
  const period: Period = rule?.docType === "annual" || rule?.docType === "audit" ? "year" : q ? (`q${q}` as Period) : null;
  const fill = (t: string) => t.replace("{y}", String(year)).replace("{q}", String(q ?? "?"));
  const name = niceName(filename);
  return {
    section: rule?.section ?? "boshqa-elonlar",
    docType: rule?.docType ?? "other",
    year,
    period,
    title: rule?.uz ? { uz: fill(rule.uz), ru: fill(rule.ru), en: fill(rule.en) } : { uz: name, ru: "", en: "" },
  };
}
