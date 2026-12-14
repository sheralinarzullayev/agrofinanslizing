import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getData } from "@/lib/cms";
import { isLocale } from "@/lib/i18n";

export const runtime = "nodejs";

const fontDir = join(process.cwd(), "node_modules/@fontsource/manrope/files");
let fonts: Promise<{ name: string; data: Buffer; weight: 700 | 800; style: "normal" }[]> | null = null;
const manrope = () =>
  Promise.all(
    (["latin", "cyrillic", "cyrillic-ext"] as const).flatMap((sub) =>
      ([700, 800] as const).map(async (weight) => ({ name: sub === "latin" ? "Manrope" : sub === "cyrillic" ? "ManropeCyr" : "ManropeCyrExt", data: await readFile(join(fontDir, `manrope-${sub}-${weight}-normal.woff`)), weight, style: "normal" as const }))
    )
  );
// Brend shrifti (ALS Agrofont) serverda `npm run fonts` bilan fonts/als/ ga qo‘yilgan bo‘lsa — o‘sha, aks holda Manrope
const als = async () => {
  const dir = join(process.cwd(), "fonts/als");
  const [bold, expanded] = await Promise.all([readFile(join(dir, "als-bold.ttf")), readFile(join(dir, "als-bold-expanded.ttf"))]);
  return [
    { name: "ALS", data: bold, weight: 700 as const, style: "normal" as const },
    { name: "ALS", data: expanded, weight: 800 as const, style: "normal" as const },
  ];
};
const loadFonts = () => (fonts ??= als().catch(() => manrope()));

// Brendbuk: brend qizil fonda faqat oq logotip
let logo: Promise<string> | null = null;
const logoWhite = () => (logo ??= readFile(join(process.cwd(), "public/logo-white.svg")).then((b) => `data:image/svg+xml;base64,${b.toString("base64")}`));

const tagline = { uz: "Elektromobil lizingi · 2006-yildan", oz: "Электромобиль лизинги · 2006 йилдан", ru: "Лизинг электромобилей · с 2006 года", en: "Electric car leasing · since 2006" } as const;

// Ijtimoiy tarmoqlar uchun 1200×630 rasm: /api/og/?lang=uz&t=Sarlavha
export async function GET(req: NextRequest) {
  const { site } = await getData();
  if (site.photos.og) return NextResponse.redirect(new URL(site.photos.og.large, req.url), 307);

  const lang = req.nextUrl.searchParams.get("lang") ?? "uz";
  const l = isLocale(lang) ? lang : "uz";
  const title = (req.nextUrl.searchParams.get("t") || "Agro Finans Lizing").slice(0, 110);
  const size = title.length > 60 ? 50 : title.length > 36 ? 60 : 70;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#E70023", color: "#fff", fontFamily: "ALS, Manrope, ManropeCyr, ManropeCyrExt" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={await logoWhite()} width={438} height={50} />
        <div style={{ display: "flex", fontSize: size, fontWeight: 800, lineHeight: 1.15, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>
          <span>{tagline[l]}</span>
          <span style={{ color: "#fff" }}>{site.company.phoneDisplay}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts(), headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800" } }
  );
}
