import { NextResponse } from "next/server";
import { z } from "zod";
import { channels, clientIp, deliver, newId, rateLimited, verifyTurnstile, type Lead } from "@/lib/leads";
import { models } from "@/content/models";

export const runtime = "nodejs";

const str = (max: number) => z.string().trim().max(max).nullish();
const schema = z.object({
  kind: z.enum(["lead", "callback"]),
  name: str(80),
  phone: z.string().regex(/^\+998\d{9}$/),
  clientType: z.enum(["individual", "legal", "gov"]).nullish(),
  model: z.string().max(80).nullish().refine((v) => !v || models.some((m) => m.slug === v), "model"),
  price: z.number().int().min(0).max(10_000_000_000).nullish(),
  downPercent: z.number().min(0).max(100).nullish(),
  termMonths: z.number().int().min(1).max(120).nullish(),
  region: str(80),
  agency: str(120),
  comment: str(1000),
  consent: z.literal(true),
  website: z.string().max(0).optional().or(z.literal("")),
  lang: z.enum(["uz", "oz", "ru", "en"]),
  page: z.string().max(200),
  turnstileToken: z.string().max(4096).nullish(),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (rateLimited("lead:" + ip)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: "json" }, { status: 400 }); }

  // Honeypot to‘ldirilgan bo‘lsa — botga "muvaffaqiyat" qaytaramiz, lekin hech narsa yubormaymiz
  if (body && typeof body === "object" && (body as Record<string, unknown>).website) return NextResponse.json({ ok: true, id: "AFL-0" });

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "validation", fields: parsed.error.issues.map((i) => i.path.join(".")) }, { status: 422 });
  const v = parsed.data;
  if (v.kind === "lead" && (!v.name || v.name.length < 2)) return NextResponse.json({ ok: false, error: "validation", fields: ["name"] }, { status: 422 });
  if (!(await verifyTurnstile(v.turnstileToken, ip))) return NextResponse.json({ ok: false, error: "captcha" }, { status: 403 });

  const lead: Lead = {
    id: newId(), kind: v.kind, createdAt: new Date().toISOString(),
    name: v.name, phone: v.phone, clientType: v.clientType, model: models.find((m) => m.slug === v.model)?.name ?? null,
    price: v.price, downPercent: v.downPercent, termMonths: v.termMonths, region: v.region, agency: v.agency, comment: v.comment,
    lang: v.lang, page: v.page, ip,
  };

  const ch = channels();
  const anyRemote = ch.telegram || ch.email || ch.crm;
  if (!anyRemote && !ch.store) {
    if (process.env.NODE_ENV === "production") {
      console.error("[lead] HECH QANDAY KANAL SOZLANMAGAN — ariza yo‘qolmasligi uchun xato qaytarildi");
      return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
    }
    console.info("[lead] (dev, kanal sozlanmagan)", lead);
    return NextResponse.json({ ok: true, id: lead.id, dev: true });
  }

  const { delivered } = await deliver(lead);
  if (!delivered.length) return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
  return NextResponse.json({ ok: true, id: lead.id });
}
