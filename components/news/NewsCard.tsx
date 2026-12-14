import Link from "next/link";
import { Newspaper } from "lucide-react";
import type { Locale, Dict } from "@/lib/i18n";
import type { NewsItem } from "@/lib/cms";
import { pick } from "@/lib/t";

export const ddmmyyyy = (iso: string) => (iso ? iso.split("-").reverse().join(".") : "");

export function NewsCard({ n, lang, d, headingLevel = "h2" }: { n: NewsItem; lang: Locale; d: Dict; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const title = pick(n.title, lang);
  const excerpt = pick(n.excerpt, lang);
  return (
    <article className="card group relative flex h-full flex-col overflow-hidden">
      {n.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={n.image.url} alt={pick(n.image.alt, lang) || ""} width={n.image.width ?? undefined} height={n.image.height ?? undefined} loading="lazy" className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-brand-50" aria-hidden="true"><Newspaper className="h-12 w-12 text-brand/60" /></div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
          <span className="rounded-md bg-brand-50 px-2 py-0.5 font-semibold text-brand-dark">{(d.news.categories as Record<string, string>)[n.category] ?? n.category}</span>
          <time dateTime={n.publishedAt}>{ddmmyyyy(n.publishedAt)}</time>
        </p>
        <H className="mt-3 text-lg font-extrabold leading-snug">
          <Link href={`/${lang}/yangiliklar/${n.slug}/`} className="after:absolute after:inset-0 group-hover:text-brand">{title}</Link>
        </H>
        {excerpt && <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink-2">{excerpt}</p>}
      </div>
    </article>
  );
}
