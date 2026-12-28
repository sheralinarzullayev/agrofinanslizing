// Hujjatlar kutubxonasi: PDF ichidagi matn bo‘yicha qidiruv (lib/doc-text.ts). ?q=… (kamida 3 belgi) → [{ id, snippet }]
import { getShData } from "@/lib/cms";
import { searchDocText } from "@/lib/doc-text";
import { isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response("Not found", { status: 404 });
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 3) return Response.json({ hits: [] });
  const { docs } = await getShData();
  const hits: { id: string; snippet: string }[] = [];
  for (const d of docs) {
    if (!d.filename || !/\.pdf$/i.test(d.filename)) continue;
    const snippet = searchDocText(d.filename, q);
    if (snippet) hits.push({ id: d.id, snippet });
    if (hits.length >= 200) break;
  }
  return Response.json({ hits }, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
