// Rasmlarni tekshirish: past sifat (kichik o‘lcham), tavsif (alt) yo‘q yoki fayl nomidan olingan, og‘ir fayl.
// Admin → Rasmlar (har bir rasm sahifasida) va Sozlamalar → Sayt holati → “Rasmlar tekshiruvi”.
// Katta rasmlar yuklashda avtomatik kichraytiriladi (Media → upload.resizeOptions, eng uzun tomoni 2560 px).
export const MIN_WIDTH = 800;
export const MAX_BYTES = 1024 * 1024;
export const MAX_SIDE = 2560;

export type MediaLike = {
  id?: string | number; filename?: string | null; mimeType?: string | null; width?: number | null; height?: number | null; filesize?: number | null;
  alt?: { uz?: string | null; ru?: string | null; en?: string | null } | null;
};
export type MediaIssue = { level: "warn" | "info"; text: string };

/** Fayl nomidan avtomatik olingan tavsif (Media → altFromFilename bilan bir xil qoida) */
export const altFromName = (filename: string) => {
  const t = filename.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  return t ? t[0].toUpperCase() + t.slice(1) : "";
};

export function mediaIssues(m: MediaLike): MediaIssue[] {
  const out: MediaIssue[] = [];
  const svg = m.mimeType === "image/svg+xml" || /\.svg$/i.test(m.filename ?? "");
  if (!svg && m.width && m.width < MIN_WIDTH)
    out.push({ level: "warn", text: `Sifati past: ${m.width}×${m.height ?? "?"} px. Katta ekranlarda xira ko‘rinadi — kengligi kamida ${MIN_WIDTH} px rasm yuklang (logotip bo‘lsa, e’tibor bermang).` });
  if (m.filesize && m.filesize > MAX_BYTES)
    out.push({ level: "warn", text: `Og‘ir fayl: ${(m.filesize / 1024 / 1024).toFixed(1)} MB. Sahifa sekin ochiladi — siqilgan (WebP) yoki kichikroq rasm yuklang.` });
  const uz = String(m.alt?.uz ?? "").trim();
  if (!uz) out.push({ level: "warn", text: "Tavsif (alt-matn) yo‘q — ko‘rishi zaif foydalanuvchilar va Google uchun rasmda nima borligini yozing." });
  else if (m.filename && uz === altFromName(m.filename))
    out.push({ level: "warn", text: `Tavsif fayl nomidan avtomatik olingan (“${uz}”) — rasmda nima borligini o‘z so‘zingiz bilan yozing.` });
  if (uz && (!String(m.alt?.ru ?? "").trim() || !String(m.alt?.en ?? "").trim()))
    out.push({ level: "info", text: "РУ yoki EN tavsifi bo‘sh — saytda o‘rniga O‘Z matni ko‘rsatiladi." });
  return out;
}
