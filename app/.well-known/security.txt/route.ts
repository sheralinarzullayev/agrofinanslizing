// /.well-known/security.txt (RFC 9116): sayt zaifligini topgan odam qayerga xabar berishi.
// Email ko‘rsatilmaydi (spamdan himoya) — Aloqa sahifasi va Telegram.
import { getData } from "@/lib/cms";
import { SITE_URL } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function GET() {
  const { site } = await getData();
  const c = site.company;
  const expires = new Date(Date.now() + 365 * 86_400_000).toISOString().replace(/\.\d+Z$/, "Z");
  const lines = [
    `Contact: ${SITE_URL}/uz/aloqa/`,
    ...(c.telegramUrl ? [`Contact: ${c.telegramUrl}`] : []),
    `Expires: ${expires}`,
    "Preferred-Languages: uz, ru, en",
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
