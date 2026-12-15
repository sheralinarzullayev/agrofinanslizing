import Link from "next/link";
import type { Locale, Dict } from "@/lib/i18n";
import type { NewsItem } from "@/lib/cms";
import { NEWS_CATS } from "@/lib/content-meta";
import { NewsCard } from "./NewsCard";

// Yangiliklar ro‘yxati: kategoriya tugmalari (alohida sahifalar) + kartalar
export function NewsList({ lang, d, news, active }: { lang: Locale; d: Dict; news: NewsItem[]; active: string | null }) {
  const base = `/${lang}/yangiliklar/`;
  const used = NEWS_CATS.filter(([v]) => news.some((n) => n.category === v) || v === active);
  const shown = active ? news.filter((n) => n.category === active) : news;
  const chip = (on: boolean) => `inline-block rounded-full border px-4 py-2 font-semibold ${on ? "border-brand bg-brand text-white" : "border-line bg-surface hover:border-brand"}`;
  return (
    <>
      {used.length > 0 && (
        <nav aria-label={d.news.filter} className="mb-8">
          <ul className="flex flex-wrap gap-2">
            <li><Link href={base} aria-current={!active ? "page" : undefined} className={chip(!active)}>{d.news.all}</Link></li>
            {used.map(([v, slug]) => (
              <li key={v}><Link href={`${base}kategoriya/${slug}/`} aria-current={active === v ? "page" : undefined} className={chip(active === v)}>{(d.news.categories as Record<string, string>)[v]}</Link></li>
            ))}
          </ul>
        </nav>
      )}
      {shown.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((n) => <li key={n.slug}><NewsCard n={n} lang={lang} d={d} /></li>)}
        </ul>
      ) : (
        <p className="card p-6 text-ink-2">{d.news.empty}</p>
      )}
    </>
  );
}
