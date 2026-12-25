// Saytdan qidiruv (app/(frontend)/[lang]/qidiruv): sahifalar, elektromobillar, yangiliklar, aksiyadorlar hujjatlari.
// Barcha so‘zlar topilishi kerak; apostrof turlari va yangi alifbo harflari (ö, ğ, ş, ç) bir xil hisoblanadi.
import { getData, getContent, getShData } from "@/lib/cms";
import type { Dict, Locale } from "@/lib/i18n";
import { loc, publishedModels } from "@/lib/settings";
import { docView } from "@/lib/sh";
import { href, modelHref } from "@/lib/routes";
import { AGRO_SLUGS } from "@/lib/content-meta";
import { SECTION_SLUGS } from "@/lib/sh-meta";
import { latinToCyrillic } from "@/cms/tr";

export type Hit = { title: string; text?: string; href: string; external?: boolean; meta?: string };
export type Results = { pages: Hit[]; models: Hit[]; news: Hit[]; docs: Hit[] };

export const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’ʻʼ`´']/g, "'")
    .replace(/ö/g, "o'").replace(/ğ/g, "g'").replace(/ş/g, "sh").replace(/ç/g, "ch")
    .replace(/ё/g, "е")
    .replace(/\[(?:to'ldiring|tasdiqlang|tekshiring)[^\]]*\]/g, "")
    .replace(/\s+/g, " ");

export async function search(q: string, l: Locale, d: Dict, limit = 30): Promise<Results & { total: number; cut: boolean }> {
  const words = norm(q).trim().split(" ").filter(Boolean);
  // Kirill o‘zbekcha sahifada lotincha yozilgan so‘rov ham topilsin
  const alt = l === "oz" ? norm(latinToCyrillic(q)).trim().split(" ").filter(Boolean) : null;
  const match = (h: Hit) => {
    const s = norm(`${h.title} ${h.text ?? ""} ${h.meta ?? ""}`);
    return words.every((w) => s.includes(w)) || (!!alt && alt.every((w) => s.includes(w)));
  };
  const rank = (h: Hit) => (words.every((w) => norm(h.title).includes(w)) ? 0 : 1);
  const pick = (arr: Hit[]) => arr.filter(match).sort((a, b) => rank(a) - rank(b));

  const [{ models }, { news }, { docs }] = await Promise.all([getData(), getContent(), getShData()]);
  const sh = `/${l}/aksiyadorlarga/`;

  const pages: Hit[] = [
    { title: d.nav.cars, href: href(l, "cars") },
    { title: d.conditions.h1, text: [d.conditions.whatTitle, d.conditions.installmentTitle, d.conditions.earlyTitle, d.conditions.tableTitle, d.conditions.individualTitle, d.conditions.legalTitle, d.conditions.stagesTitle, d.conditions.contractTitle].join(" · "), href: href(l, "conditions") },
    { title: d.nav.promo, href: href(l, "promo") },
    { title: d.nav.agro, text: d.agro.title, href: href(l, "agro") },
    ...AGRO_SLUGS.map((s) => ({ title: d.agroPages.pages[s].t, text: d.agroPages.pages[s].lead, href: `/${l}/agro/${s}/` })),
    { title: d.nav.about, text: [d.about.timelineTitle, d.about.activitiesTitle, d.about.requisitesTitle].join(" · "), href: href(l, "about") },
    { title: d.nav.news, href: href(l, "news") },
    { title: d.nav.vacancies, href: href(l, "vacancies") },
    { title: d.contact.h1, text: d.contact.lead, href: href(l, "contact") },
    { title: d.sh.h1, text: d.sh.lead, href: sh },
    { title: d.sh.ind.title, text: [d.sh.ind.assets, d.sh.ind.equity, d.sh.ind.netProfit, d.sh.ind.dividend].join(" · "), href: `${sh}#ind-h` },
    ...SECTION_SLUGS.map((s) => ({ title: d.sh.sections[s].t, text: d.sh.sections[s].d, href: `${sh}${s}/` })),
    { title: d.sh.library, text: d.sh.libraryDesc, href: `${sh}hujjatlar/` },
    ...d.faq.items.map((f) => ({ title: f.q, text: f.a, href: `${href(l, "conditions")}#faq-h` })),
    { title: d.privacy.h1, href: href(l, "privacy") },
    { title: d.glossary.title, text: d.glossary.lead, href: href(l, "glossary") },
    ...d.glossary.items.map((x) => ({ title: x.t, text: x.d, href: `${href(l, "glossary")}` })),
  ];

  const modelHits: Hit[] = publishedModels(models).map((m) => ({ title: m.name, meta: m.brand, href: modelHref(l, m.slug) }));
  const newsHits: Hit[] = news.map((n) => ({
    title: loc(n.title, l) ?? loc(n.title, "uz") ?? n.slug,
    text: loc(n.excerpt, l) ?? undefined,
    href: `/${l}/yangiliklar/${n.slug}/`,
    meta: n.publishedAt.slice(0, 10).split("-").reverse().join("."),
  }));
  const docHits: Hit[] = docs.map((x) => {
    const v = docView(x, l, d);
    return { title: v.title, href: v.external?.url ?? v.url, external: true, meta: [v.sectionLabel, v.year, v.date].filter(Boolean).join(" · ") };
  });

  const r = { pages: pick(pages), models: pick(modelHits), news: pick(newsHits), docs: pick(docHits) };
  const total = r.pages.length + r.models.length + r.news.length + r.docs.length;
  const cut = r.docs.length > limit || r.news.length > limit;
  return { pages: r.pages, models: r.models, news: r.news.slice(0, limit), docs: r.docs.slice(0, limit), total, cut };
}
