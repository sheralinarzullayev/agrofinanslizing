// Aksiyadorlar uchun yangi hujjatlar — RSS 2.0: /{til}/aksiyadorlarga/rss.xml
import { getDict, isLocale, SITE_URL, htmlLang } from "@/lib/i18n";
import { getShData } from "@/lib/cms";
import { docView } from "@/lib/sh";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response("Not found", { status: 404 });
  const d = getDict(lang), t = d.sh.whatsNew;
  const { docs } = await getShData();
  const page = `${SITE_URL}/${lang}/aksiyadorlarga/`;
  const abs = (u: string) => (/^https?:\/\//.test(u) ? u : `${SITE_URL}${u}`);
  const items = docs.slice(0, 50).map((x) => {
    const v = docView(x, lang, d);
    const link = abs(v.external?.url ?? v.url);
    const desc = [v.typeLabel, v.periodLabel ? `${v.year} · ${v.periodLabel}` : String(v.year), v.sectionLabel].join(" · ");
    return `<item><title>${esc(v.title)}</title><link>${esc(link)}</link><guid isPermaLink="false">agrofinanslizing-doc-${esc(v.id)}</guid>` +
      `<pubDate>${new Date(`${x.publishedAt}T09:00:00+05:00`).toUTCString()}</pubDate><category>${esc(v.sectionLabel)}</category><description>${esc(desc)}</description></item>`;
  });
  const last = docs[0]?.publishedAt ? new Date(`${docs[0].publishedAt}T09:00:00+05:00`).toUTCString() : new Date().toUTCString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${esc(t.rssTitle)}</title><link>${esc(page)}</link><description>${esc(t.rssDesc)}</description><language>${htmlLang[lang]}</language>
<lastBuildDate>${last}</lastBuildDate><atom:link href="${esc(`${page}rss.xml`)}" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel></rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
}
