import { abcRich, abcText } from "@/lib/alphabet";
export { fill } from "@/lib/fill";
/** Lokalizatsiya qilingan qiymat: tanlangan til, bo‘lmasa uz → ru → en */
export function pick(v: Record<string, string | null> | null | undefined, l: string): string {
  if (!v) return "";
  // O‘Z: yangi alifbo yoqilgan bo‘lsa o‘giriladi (zaxira ru/en matnlar o‘girilmaydi)
  return v[l] ? abcText(v[l]!, l) : v.uz || v.ru || v.en || "";
}
/** Rich text: tanlangan til, bo‘lmasa o‘zbekcha */
export function pickRich(v: Record<string, unknown | null> | null | undefined, l: string): unknown | null {
  return v ? (v[l] != null ? abcRich(v[l], l) : v.uz ?? null) : null;
}
