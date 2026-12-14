import { NextResponse, type NextRequest } from "next/server";
import { unstable_cache } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";

// Eski saytdagi hujjat havolalari (/documents/Bayon2022.PDF va h.k.) → yangi fayl manzili (301).
// Fayl hali ko‘chirilmagan bo‘lsa — aksiyadorlar hujjatlari kutubxonasiga (302).
const legacyMap = unstable_cache(
  async () => {
    const payload = await getPayload({ config });
    const r = await payload.find({ collection: "files", where: { legacyPath: { exists: true } }, limit: 1000, pagination: false, depth: 0 });
    const m: Record<string, string> = {};
    for (const f of r.docs as { legacyPath?: string | null; url?: string | null }[]) {
      if (f.legacyPath && f.url) m[f.legacyPath.normalize("NFC").toLowerCase()] = f.url;
    }
    return m;
  },
  ["legacy-docs"],
  { tags: ["cms"] },
);

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = `/documents/${path.map((p) => { try { return decodeURIComponent(p); } catch { return p; } }).join("/")}`.normalize("NFC").toLowerCase();
  const url = (await legacyMap())[key] ?? (await legacyMap())[key.replace(/\.[a-z0-9]+$/, "")];
  if (url) return NextResponse.redirect(new URL(url, req.url), 301);
  return NextResponse.redirect(new URL("/uz/aksiyadorlarga/hujjatlar/", req.url), 302);
}
