// PWA manifest: saytni telefon ekraniga ilova kabi o‘rnatish. Til bo‘yicha (?lang=ru) — ochilganda shu til.
import { locales, type Locale } from "@/lib/i18n";

const DESC: Record<Locale, string> = {
  uz: "Elektromobil lizingi va aksiyadorlar uchun ochiq ma’lumotlar",
  oz: "Электромобил лизинги ва акциядорлар учун очиқ маълумотлар",
  ru: "Лизинг электромобилей и открытая информация для акционеров",
  en: "Electric car leasing and open information for shareholders",
};

export function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("lang");
  const lang: Locale = (locales as readonly string[]).includes(q ?? "") ? (q as Locale) : "uz";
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
    ],
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=86400" },
  });
}
