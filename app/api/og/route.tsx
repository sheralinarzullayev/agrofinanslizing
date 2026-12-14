import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getData } from "@/lib/cms";
import { isLocale } from "@/lib/i18n";

export const runtime = "nodejs";

const fontDir = join(process.cwd(), "node_modules/@fontsource/manrope/files");
let fonts: Promise<{ name: string; data: Buffer; weight: 700 | 800; style: "normal" }[]> | null = null;
const loadFonts = () =>
  (fonts ??= Promise.all(
    (["latin", "cyrillic", "cyrillic-ext"] as const).flatMap((sub) =>
      ([700, 800] as const).map(async (weight) => ({ name: sub === "latin" ? "Manrope" : sub === "cyrillic" ? "ManropeCyr" : "ManropeCyrExt", data: await readFile(join(fontDir, `manrope-${sub}-${weight}-normal.woff`)), weight, style: "normal" as const }))
    )
  ));

const tagline = { uz: "Elektromobil lizingi · 2006-yildan", oz: "Электромобиль лизинги · 2006 йилдан", ru: "Лизинг электромобилей · с 2006 года", en: "Electric car leasing · since 2006" } as const;

// Ijtimoiy tarmoqlar uchun 1200×630 rasm: /api/og/?lang=uz&t=Sarlavha
export async function GET(req: NextRequest) {
  const { site } = await getData();
  if (site.photos.og) return NextResponse.redirect(new URL(site.photos.og.large, req.url), 307);

  const lang = req.nextUrl.searchParams.get("lang") ?? "uz";
  const l = isLocale(lang) ? lang : "uz";
  const title = (req.nextUrl.searchParams.get("t") || "Agro Finans Lizing").slice(0, 110);
  const size = title.length > 60 ? 58 : title.length > 36 ? 68 : 80;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "linear-gradient(135deg, #0F6B3E 0%, #0A5430 60%, #083F25 100%)", color: "#fff", fontFamily: "Manrope, ManropeCyr, ManropeCyrExt" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="72" height="72" viewBox="0 0 36 36">
            <rect width="36" height="36" rx="10" fill="#ffffff" fillOpacity="0.12" />
            <path d="M10 25c0-8 5.5-14 16-14-1 9-6.5 14-13 14" fill="none" stroke="#F5A623" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M10 25l7-7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
            <span style={{ fontSize: 34, fontWeight: 800 }}>Agro Finans</span>
            <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 6, color: "#F5A623", marginTop: 6 }}>LIZING</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: size, fontWeight: 800, lineHeight: 1.12, letterSpacing: -1, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>
          <span>{tagline[l]}</span>
          <span style={{ color: "#F5A623" }}>{site.company.phoneDisplay}</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts(), headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800" } }
  );
}
