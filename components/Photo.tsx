import type { Img } from "@/lib/cms";
import type { Locale } from "@/lib/i18n";
import { pick } from "@/lib/t";

// Admin paneldan yuklangan foto: card (640) va large (1600) o‘lchamlari srcset bilan
export function Photo({ img, lang, sizes = "(min-width: 1024px) 50vw, 100vw", priority = false, className = "" }: { img: NonNullable<Img>; lang: Locale; sizes?: string; priority?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={img.large}
      srcSet={`${img.url} 640w, ${img.large} 1600w`}
      sizes={sizes}
      alt={pick(img.alt, lang)}
      width={img.width ?? undefined}
      height={img.height ?? undefined}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
