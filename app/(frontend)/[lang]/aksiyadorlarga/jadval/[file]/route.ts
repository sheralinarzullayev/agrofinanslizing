// Ko‘rsatkichlarni Excel’da ochish uchun CSV: /{til}/aksiyadorlarga/jadval/yillik.csv va choraklik.csv.
// UTF-8 BOM + “;” ajratuvchi (O‘Z/ЎЗ/РУ — Excel o‘nlik vergulni kutadi), EN — “,” va nuqta. Qiymatlar — ming so‘m.
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { readIndicators } from "@/lib/indicators";
import { readQuarters } from "@/lib/quarters";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string; file: string }> }) {
  const { lang, file } = await params;
  if (!isLocale(lang) || !/^(yillik|choraklik)\.csv$/.test(file)) return new Response("Not found", { status: 404 });
  const d = getDict(lang as Locale);
  const t = d.sh.export;
  const en = lang === "en";
  const sep = en ? "," : ";";
  const n = (v: number | null | undefined) => (v == null ? "" : en ? String(v) : String(v).replace(".", ","));
  const cell = (s: string) => (s.includes(sep) || /["\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const unit = ` (${t.unit})`;
  let rows: string[][];
  if (file === "yillik.csv") {
    rows = [[d.sh.ind.year, d.sh.ind.assets + unit, d.sh.ind.equity + unit, d.sh.ind.netProfit + unit, d.sh.ind.dividend]];
    for (const x of readIndicators()) rows.push([String(x.year), n(x.assets), n(x.equity), n(x.netProfit), n(x.dividend)]);
  } else {
    const q = d.sh.quarters;
    rows = [[t.year, t.quarter, q.assets + unit, q.revenue + unit, q.netProfit + unit]];
    for (const x of readQuarters()) rows.push([String(x.year), String(x.q), n(x.assets), n(x.revenue), n(x.netProfit)]);
  }
  const csv = "\uFEFF" + rows.map((r) => r.map(cell).join(sep)).join("\r\n") + "\r\n";
  const name = `agro-finans-lizing-${file === "yillik.csv" ? t.fileYearly : t.fileQuarterly}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
