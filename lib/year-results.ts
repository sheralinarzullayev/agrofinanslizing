// “Yil yakunlari”: yil raqamlarda — sayt ma’lumotlaridan avtomatik (hujjatlar, yangiliklar, aksiyalar, openinfo ko‘rsatkichlari).
import { getData, getContent, getShData } from "@/lib/cms";
import { readIndicators } from "@/lib/indicators";
import { readQuarters } from "@/lib/quarters";
import { docTitleOf } from "@/lib/sh-view";
import type { Locale } from "@/lib/i18n";

export const FIRST_YEAR = 2015;
/** Toshkent bo‘yicha joriy yil */
export const currentYear = () => new Date(Date.now() + 5 * 3600_000).getUTCFullYear();

export type YearResults = {
  year: number; finished: boolean; years: number[];
  docs: number; facts: number; reports: number; meetings: number; news: number; promos: number; models: number;
  months: number[]; // oy bo‘yicha e’lonlar (hujjat + yangilik)
  topFact: { title: string; count: number } | null;
  assets: { value: number; prev: number | null; label: "year" | "q"; q?: number } | null;
  netProfit: { value: number; prev: number | null; label: "year" | "q"; q?: number } | null;
  dividend: { value: number; year: number } | null;
};

export async function yearResults(year: number, lang: Locale): Promise<YearResults> {
  const [{ models }, { news, promotions }, { docs }] = await Promise.all([getData(), getContent(), getShData()]);
  const inYear = (iso: string | null | undefined) => !!iso && iso.startsWith(String(year));
  const yd = docs.filter((x) => inYear(x.publishedAt));
  const yn = news.filter((x) => inYear(x.publishedAt));
  const months = Array.from({ length: 12 }, () => 0);
  for (const x of [...yd, ...yn]) months[Number(x.publishedAt.slice(5, 7)) - 1]++;
  const byTitle = new Map<string, number>();
  for (const x of yd.filter((x) => x.docType === "fact")) { const t = docTitleOf(x, lang); byTitle.set(t, (byTitle.get(t) ?? 0) + 1); }
  const top = [...byTitle.entries()].sort((a, b) => b[1] - a[1])[0];

  const ind = readIndicators(), qs = readQuarters();
  const annual = ind.find((x) => x.year === year), annualPrev = ind.find((x) => x.year === year - 1);
  const lastQ = [...qs].filter((x) => x.year === year).sort((a, b) => b.q - a.q)[0];
  const qPrev = lastQ ? qs.find((x) => x.year === year - 1 && x.q === lastQ.q) : undefined;
  const assets = annual ? { value: annual.assets, prev: annualPrev?.assets ?? null, label: "year" as const }
    : lastQ ? { value: lastQ.assets, prev: qPrev?.assets ?? null, label: "q" as const, q: lastQ.q } : null;
  const netProfit = annual ? { value: annual.netProfit, prev: annualPrev?.netProfit ?? null, label: "year" as const }
    : lastQ ? { value: lastQ.netProfit, prev: qPrev?.netProfit ?? lastQ.netProfitPrev, label: "q" as const, q: lastQ.q } : null;
  const div = [...ind].filter((x) => x.year <= year && x.dividend != null).sort((a, b) => b.year - a.year)[0];

  const cy = currentYear();
  const years: number[] = [];
  for (let y = cy; y >= FIRST_YEAR; y--) if (y === cy || docs.some((x) => x.publishedAt.startsWith(String(y))) || news.some((x) => x.publishedAt.startsWith(String(y)))) years.push(y);
  return {
    year, finished: year < cy, years,
    docs: yd.length, facts: yd.filter((x) => x.docType === "fact").length,
    reports: yd.filter((x) => x.docType === "annual" || x.docType === "quarterly" || x.docType === "audit").length,
    meetings: yd.filter((x) => x.docType === "meeting-notice" || x.docType === "minutes").length,
    news: yn.length,
    promos: promotions.filter((p) => inYear(p.startDate)).length,
    models: models.filter((m) => m.published).length,
    months, topFact: top ? { title: top[0], count: top[1] } : null,
    assets, netProfit, dividend: div ? { value: div.dividend!, year: div.year } : null,
  };
}
