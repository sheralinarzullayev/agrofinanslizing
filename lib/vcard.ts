// Kompaniya kontakti vCard (3.0) ko‘rinishida: Aloqa sahifasidagi QR-kod va /kontakt.vcf fayli uchun.
import QRCode from "qrcode";
import type { Site } from "@/lib/cms";
import { SITE_URL } from "@/lib/i18n";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

/** compact — QR-kod uchun qisqa variant (kamroq katak — eski telefonlar ham oson o‘qiydi) */
export function vcard(c: Site["company"], compact = false): string {
  const address = c.address.uz;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    compact ? "" : "N:Agro Finans Lizing;;;;",
    "FN:Agro Finans Lizing",
    compact ? "" : `ORG:${esc("“Agro Finans Lizing” AJ")}`,
    compact ? `TEL:${c.phone}` : `TEL;TYPE=WORK,VOICE:${c.phone}`,
    c.email ? (compact ? `EMAIL:${c.email}` : `EMAIL;TYPE=WORK:${c.email}`) : "",
    `URL:${SITE_URL}/`,
    c.telegramUrl && !compact ? `X-SOCIALPROFILE;TYPE=telegram:${c.telegramUrl}` : "",
    compact ? `ADR:;;${esc(address ?? "")};Toshkent;;;Uzbekistan` : `ADR;TYPE=WORK:;;${esc(address ?? "")};Toshkent;;;O‘zbekiston`,
    "END:VCARD",
  ];
  return lines.filter(Boolean).join("\r\n") + "\r\n";
}

/** vCard QR-kodi (SVG, oq fonda qora — skanerlash uchun har doim yorug‘ fon) */
export const vcardQr = (c: Site["company"]) =>
  QRCode.toString(vcard(c, true), { type: "svg", margin: 2, errorCorrectionLevel: "L", color: { dark: "#111111", light: "#ffffff" } });
