import type { MetadataRoute } from "next";
import { locales, alternates, SITE_URL } from "@/lib/i18n";
import { pages } from "@/lib/routes";
import { publishedModels } from "@/lib/settings";
import { getData, getContent } from "@/lib/cms";
import { AGRO_SLUGS, NEWS_CATS } from "@/lib/content-meta";
import { SECTION_SLUGS } from "@/lib/sh-meta";

export const dynamic = "force-dynamic"; // ma’lumot har so‘rovda (jarayonlararo kesh: lib/cms-version.ts)
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ models }, { news }] = await Promise.all([getData(), getContent()]);
  const paths = [
    ...Object.entries(pages).filter(([k, p]) => p.ready && k !== "search").map(([, p]) => p.path),
    ...publishedModels(models).map((m) => `/elektromobillar/${m.slug}/`),
    ...SECTION_SLUGS.map((s) => `/aksiyadorlarga/${s}/`),
    "/aksiyadorlarga/hujjatlar/",
    ...AGRO_SLUGS.map((s) => `/agro/${s}/`),
    ...NEWS_CATS.filter(([v]) => news.some((n) => n.category === v)).map(([, s]) => `/yangiliklar/kategoriya/${s}/`),
    ...news.map((n) => `/yangiliklar/${n.slug}/`),
  ];
  return paths.flatMap((p) =>
    locales.map((l) => ({
      url: `${SITE_URL}/${l}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1 : p.startsWith("/elektromobillar") ? 0.8 : 0.6,
      alternates: { languages: alternates(l, p).languages },
    }))
  );
}
