import type { MetadataRoute } from "next";
import { locales, alternates, SITE_URL } from "@/lib/i18n";
import { pages } from "@/lib/routes";
import { publishedModels } from "@/lib/settings";
import { getData } from "@/lib/cms";
import { SECTION_SLUGS } from "@/lib/sh-meta";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { models } = await getData();
  const paths = [
    ...Object.entries(pages).filter(([, p]) => p.ready).map(([, p]) => p.path),
    ...publishedModels(models).map((m) => `/elektromobillar/${m.slug}/`),
    ...SECTION_SLUGS.map((s) => `/aksiyadorlarga/${s}/`),
    "/aksiyadorlarga/hujjatlar/",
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
