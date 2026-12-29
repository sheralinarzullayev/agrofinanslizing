// CSP buzilish xabarlarini qabul qilish (next.config.mjs → report-uri). Admin → Sayt holati → “Xavfsizlik xabarlari”.
import { addCsp } from "@/lib/csp-log";

export const dynamic = "force-dynamic";

const cut = (v: unknown, n = 300) => String(v ?? "").slice(0, n);
/** Sahifa manzili — faqat yo‘l (so‘rov parametrlarisiz), boshqa domen bo‘lsa — e’tiborsiz */
const pagePath = (u: string) => { try { const x = new URL(u); return x.pathname; } catch { return ""; } };
const host = (u: string) => { try { const x = new URL(u); return x.origin + x.pathname; } catch { return u; } };

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > 20_000) return new Response(null, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(text); } catch { return new Response(null, { status: 400 }); }
  // Eski format: { "csp-report": {...} }; yangi (Reporting API): [{ type: "csp-violation", body: {...} }]
  const items: Record<string, unknown>[] = Array.isArray(body)
    ? body.filter((r) => r?.type === "csp-violation").map((r) => r.body ?? {})
    : [((body as Record<string, unknown>)?.["csp-report"] as Record<string, unknown>) ?? {}];
  for (const r of items.slice(0, 10)) {
    const blocked = cut(r["blocked-uri"] ?? r.blockedURL);
    const page = pagePath(cut(r["document-uri"] ?? r.documentURL, 500));
    // Brauzer kengaytmalari (reklama bloklovchi va h.k.) — saytga aloqasi yo‘q
    if (!page || /^(chrome|moz|safari|ms-browser)-extension/.test(blocked)) continue;
    addCsp({
      directive: cut(r["effective-directive"] ?? r.effectiveDirective ?? r["violated-directive"], 60),
      blocked: /^https?:/.test(blocked) ? host(blocked) : blocked || "inline",
      page,
      sample: cut(r["script-sample"] ?? r.sample, 120) || undefined,
    });
  }
  return new Response(null, { status: 204 });
}
