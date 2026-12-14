import Link from "next/link";
import { BadgeCheck, ArrowRight, Timer } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import { promoState, type Site } from "@/lib/settings";
import { href } from "@/lib/routes";
import { fill } from "@/lib/t";
import { Rich } from "./Rich";

export function formatDate(iso: string, l: Locale) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

export function PromoDeadline({ lang, site, className = "" }: { lang: Locale; site: Site; className?: string }) {
  const d = getDict(lang);
  const p = promoState(site);
  if (p.state === "active") return <p className={className}><Timer className="mr-1.5 inline h-4 w-4" aria-hidden="true" />{fill(d.promo.until, { date: formatDate(p.endDate!, lang) })} · <strong>{fill(d.promo.daysLeft, { n: p.daysLeft! })}</strong></p>;
  if (p.state === "nodate") return <p className={className}><Rich text={d.promo.deadlineTodo} /></p>;
  if (p.state === "ended") return <p className={className}><strong>{d.promo.ended}</strong></p>;
  return null;
}

export function PromoBanner({ lang, site }: { lang: Locale; site: Site }) {
  const d = getDict(lang);
  return (
    <div className="flex flex-col gap-5 rounded-[28px] border-2 border-accent bg-[#fff8ea] p-6 md:flex-row md:items-center md:justify-between md:p-8">
      <div className="flex gap-4">
        <BadgeCheck className="h-10 w-10 shrink-0 text-accent-dark" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-[#8a5300]">{d.promo.badge}</p>
          <h2 className="mt-1 text-2xl font-extrabold">{d.promo.bannerTitle}</h2>
          <p className="mt-1 text-ink-2">{d.promo.bannerText}</p>
          <PromoDeadline lang={lang} site={site} className="mt-2 text-sm text-ink" />
        </div>
      </div>
      <Link href={href(lang, "promo")} className="btn btn-accent shrink-0">{d.common.more} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
    </div>
  );
}
