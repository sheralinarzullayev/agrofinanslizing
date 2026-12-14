import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

export const dynamic = "force-dynamic";

// Monitoring uchun: sayt va baza ishlayotganini tekshiradi (200 — hammasi joyida, 503 — baza javob bermayapti)
export async function GET() {
  try {
    const payload = await getPayload({ config });
    await payload.count({ collection: "car-models" });
    return NextResponse.json({ ok: true, time: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
