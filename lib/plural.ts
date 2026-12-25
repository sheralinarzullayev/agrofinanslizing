/** “bir|bir nechta|ko‘p” ko‘rinishidagi matndan son uchun to‘g‘ri shaklni tanlash (rus tilida: год|года|лет).
 *  Bitta shakl yozilgan bo‘lsa — shuni qaytaradi. */
export function plural(text: string, n: number, lang: string): string {
  const f = text.split("|").map((x) => x.trim());
  if (f.length === 1) return f[0];
  const r = new Intl.PluralRules(lang === "oz" || lang === "uz" ? "uz" : lang).select(n);
  if (f.length === 2) return r === "one" ? f[0] : f[1];
  return r === "one" ? f[0] : r === "few" ? f[1] : f[2];
}
