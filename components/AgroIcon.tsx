import { Sprout, Droplets, Globe2, Tractor } from "lucide-react";
import type { AgroSlug } from "@/lib/content-meta";
const icons = { "tayyor-boglar": Sprout, "sugorish-tizimi": Droplets, eksport: Globe2, texnika: Tractor } as const;
export function AgroIcon({ slug, className }: { slug: AgroSlug; className?: string }) {
  const I = icons[slug];
  return <I className={className} aria-hidden="true" />;
}
