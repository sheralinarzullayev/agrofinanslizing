/** {o‘zgaruvchi} o‘rniga qiymat qo‘yish (brauzer komponentlarida ham ishlatiladi) */
export function fill(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
