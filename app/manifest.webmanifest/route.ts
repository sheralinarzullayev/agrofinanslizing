// PWA manifest: saytni telefon ekraniga ilova kabi o‘rnatish. Til bo‘yicha (?lang=ru) — ochilganda shu til.
import { getDict, locales, type Locale } from "@/lib/i18n";
import { href } from "@/lib/routes";

const DESC: Record<Locale, string> = {
  uz: "Elektromobil lizingi va aksiyadorlar uchun ochiq ma’lumotlar",
  oz: "Электромобил лизинги ва акциядорлар учун очиқ маълумотлар",
  ru: "Лизинг электромобилей и открытая информация для акционеров",
  en: "Electric car leasing and open information for shareholders",
};

export function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("lang");
  const lang: Locale = (locales as readonly string[]).includes(q ?? "") ? (q as Locale) : "uz";
  const d = getDict(lang);
  const manifest = {
    id: "/",
    name: "Agro Finans Lizing",
    short_name: "Agro Finans",
    description: DESC[lang],
    lang: lang === "oz" ? "uz-Cyrl" : lang,
    start_url: `/${lang}/?source=pwa`,
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#E70023",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Ilova belgisini bosib turganda chiqadigan tezkor menyu
    shortcuts: ([["cars", d.nav.cars], ["shareholders", d.common.shareholders], ["contact", d.nav.contact]] as const).map(([k, name]) => ({
      name, url: `${href(lang, k)}?source=pwa`,
      icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    })),
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=86400" },
  });
}
