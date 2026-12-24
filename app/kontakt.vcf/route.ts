// Kompaniya kontakti (vCard) — Aloqa sahifasidagi “Kontaktni saqlash” havolasi
import { getData } from "@/lib/cms";
import { vcard } from "@/lib/vcard";

export const dynamic = "force-dynamic";

export async function GET() {
  const { site } = await getData();
  return new Response(vcard(site.company), {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'attachment; filename="agro-finans-lizing.vcf"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
