import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { og } from "@/lib/og";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { yearResults, currentYear, FIRST_YEAR } from "@/lib/year-results";
import { YearResultsView } from "@/components/YearResultsView";

export const dynamic = "force-dynamic";

const parse = (s: string) => (/^\d{4}$/.test(s) ? Number(s) : NaN);

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale; year: string }> }): Promise<Metadata> {
  const { lang, year } = await params;
  const d = getDict(lang);
  const title = d.meta.resultsTitle.replace("{year}", year), desc = d.meta.resultsDesc.replace("{year}", year);
  return { title, description: desc, alternates: alternates(lang, `/yil-yakunlari/${year}/`), openGraph: og(lang, title, desc) };
}

export default async function ResultsYearPage({ params }: { params: Promise<{ lang: Locale; year: string }> }) {
  const { lang, year } = await params;
  const y = parse(year);
  if (!(y >= FIRST_YEAR && y <= currentYear())) notFound();
  if (y === currentYear()) redirect(`/${lang}/yil-yakunlari/`);
  const r = await yearResults(y, lang);
  if (!r.years.includes(y)) notFound();
  return <YearResultsView r={r} lang={lang} d={getDict(lang)} />;
}
