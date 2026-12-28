import type { Metadata } from "next";
import { og } from "@/lib/og";
import { getDict, alternates, type Locale } from "@/lib/i18n";
import { yearResults, currentYear } from "@/lib/year-results";
import { YearResultsView } from "@/components/YearResultsView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: Locale }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = getDict(lang);
  const y = String(currentYear());
  const title = d.meta.resultsTitle.replace("{year}", y), desc = d.meta.resultsDesc.replace("{year}", y);
  return { title, description: desc, alternates: alternates(lang, "/yil-yakunlari/"), openGraph: og(lang, title, desc) };
}

export default async function ResultsPage({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  return <YearResultsView r={await yearResults(currentYear(), lang)} lang={lang} d={getDict(lang)} />;
}
