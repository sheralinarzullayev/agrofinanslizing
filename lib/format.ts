// Raqam formati: mingliklar bo‘sh joy (NBSP) bilan, o‘nlik vergul: 1 250 000; 8,5
export function num(x: number, decimals = 0): string {
  const fixed = Math.abs(x).toFixed(decimals);
  const [int, frac] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (x < 0 ? "−" : "") + grouped + (frac ? "," + frac : "");
}
export function dec(x: number): string {
  return Number.isInteger(x) ? num(x) : num(x, 1);
}
export function parseNum(s: string): number {
  const d = s.replace(/[^\d]/g, "");
  return d ? parseInt(d, 10) : 0;
}
// Telefon niqobi: +998 XX XXX XX XX
export function phoneDigits(s: string): string {
  let d = s.replace(/\D/g, "");
  if (d.startsWith("998")) d = d.slice(3);
  return d.slice(0, 9);
}
export function formatPhone(d: string): string {
  const p = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return "+998 " + p.join(" ");
}

/** Shu yildan beri necha yil o‘tgan (Toshkent vaqti bo‘yicha; “since” raqam bo‘lmasa — 2006) */
export function yearsSince(since: string, now = new Date()): number {
  const y = /^\d{4}$/.test(since.trim()) ? Number(since) : 2006;
  return new Date(now.getTime() + 5 * 3600_000).getUTCFullYear() - y;
}
