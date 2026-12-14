import { NextResponse } from "next/server";
import settings from "@/content/settings.json";
import { clientIp, deliverFiles, idValid, rateLimited } from "@/lib/leads";

export const runtime = "nodejs";

// Fayl turi kengaytma bo‘yicha emas, ichidagi imzo (magic bytes) bo‘yicha tekshiriladi
function sniff(buf: Buffer): "application/pdf" | "image/jpeg" | null {
  if (buf.subarray(0, 5).toString("latin1") === "%PDF-") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  return null;
}

export async function POST(req: Request) {
  if (rateLimited("files:" + clientIp(req), 5)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
  const len = Number(req.headers.get("content-length") || 0);
  const maxBytes = settings.upload.maxFileMb * 1024 * 1024;
  if (len > maxBytes * settings.upload.maxFiles + 1024 * 1024) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });

  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ ok: false, error: "form" }, { status: 400 });
  const id = String(fd.get("id") || "");
  if (!/^AFL-[A-Z0-9]{6,12}$/.test(id) || !idValid(id)) return NextResponse.json({ ok: false, error: "id" }, { status: 400 });

  const list = fd.getAll("files").filter((f): f is File => f instanceof File);
  if (!list.length || list.length > settings.upload.maxFiles) return NextResponse.json({ ok: false, error: "count" }, { status: 422 });

  const files: { name: string; type: string; buf: Buffer }[] = [];
  for (const f of list) {
    if (f.size > maxBytes) return NextResponse.json({ ok: false, error: "size" }, { status: 413 });
    const buf = Buffer.from(await f.arrayBuffer());
    const type = sniff(buf);
    if (!type) return NextResponse.json({ ok: false, error: "type" }, { status: 415 });
    const safe = f.name.normalize("NFKD").replace(/[^\w.\-]+/g, "_").slice(-80) || "file";
    files.push({ name: safe, type, buf });
  }
  const ok = await deliverFiles(id, files);
  if (!ok.length && process.env.NODE_ENV === "production") return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  return NextResponse.json({ ok: true });
}
