export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Lokalizatsiya qilingan qiymat: tanlangan til, bo‘lmasa uz → ru → en */
export function pick(v: Record<string, string | null> | null | undefined, l: string): string {
  if (!v) return "";
  return v[l] || v.uz || v.ru || v.en || "";
}
/** Rich text: tanlangan til, bo‘lmasa o‘zbekcha */
export function pickRich(v: Record<string, unknown | null> | null | undefined, l: string): unknown | null {
  return v ? v[l] ?? v.uz ?? null : null;
}
