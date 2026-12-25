// Qoralamani saytda ko‘rish (admin → yangilik → “Ko‘rish” tugmasi). Faqat admin panelga kirgan xodim uchun:
// Next.js draftMode yoqiladi va sahifa qoralama (hali e’lon qilinmagan) ma’lumot bilan ochiladi. ?exit=1 — ko‘rish rejimidan chiqish.
import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getPayload } from "payload";
import config from "@payload-config";

export const dynamic = "force-dynamic";

const safePath = (p: string | null) => (p && /^\/(uz|oz|ru|en)\/[a-z0-9\-/]*$/.test(p) && !p.includes("//") ? p : "/uz/");

// Nisbiy manzilga yo‘naltirish: serverning ichki manzili (0.0.0.0) emas, foydalanuvchi ochgan domen saqlanadi
const go = (path: string) => new NextResponse(null, { status: 307, headers: { Location: path, "Cache-Control": "no-store" } });

export async function GET(req: NextRequest) {
  const path = safePath(req.nextUrl.searchParams.get("path"));
  const dm = await draftMode();
  if (req.nextUrl.searchParams.get("exit")) {
    dm.disable();
    return go(path);
  }
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) return new NextResponse("Avval admin panelga kiring.", { status: 401, headers: { "content-type": "text/plain; charset=utf-8" } });
  dm.enable();
  return go(path);
}
