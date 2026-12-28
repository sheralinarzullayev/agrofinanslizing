// Bir yillik aksiyadorlar hujjatlari — bitta ZIP fayl: /{til}/aksiyadorlarga/hujjatlar/arxiv/2024.zip
import { getDict, isLocale, SITE_URL } from "@/lib/i18n";
import { getShData } from "@/lib/cms";
import { archiveEntries, archiveFilename } from "@/lib/sh-archive";
import { zipStream } from "@/lib/zip";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ lang: string; file: string }> }) {
  const { lang, file } = await params;
  const m = /^(\d{4})\.zip$/.exec(file);
  if (!isLocale(lang) || !m) return new Response("Not found", { status: 404 });
  const year = Number(m[1]);
  const { docs } = await getShData();
  if (!docs.some((x) => x.year === year)) return new Response("Not found", { status: 404 });
  const entries = archiveEntries(docs, year, lang, getDict(lang), SITE_URL);
  const name = archiveFilename(lang, year);
  return new Response(zipStream(entries), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
