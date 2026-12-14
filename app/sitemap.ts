import type { MetadataRoute } from "next";
import { locales, alternates, SITE_URL } from "@/lib/i18n";
import { pages } from "@/lib/routes";
import { publishedModels } from "@/content/models";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.entries(pages).filter(([k, p]) => p.ready && k !== "apply").map(([, p]) => p.path),
    ...publishedModels().map((m) => `/elektromobillar/${m.slug}/`),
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
