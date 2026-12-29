import type { Field, GlobalConfig, GlobalAfterChangeHook, Payload, PayloadRequest } from "payload";
import uz from "../../dictionaries/uz";
import oz from "../../dictionaries/oz";
import ru from "../../dictionaries/ru";
import en from "../../dictionaries/en";
import { loggedIn } from "../access";
import { bumpCmsVersion } from "../../lib/cms-version";
import { fixDocSearchLabel, fixRemovedAgroTexts } from "../text-fixes";
import { FIXED_KEYS, acquireSeedLock, fieldName, readSiteTexts, toPayload, writeSiteTexts } from "../../lib/site-texts";
import { autoOzGlobal, tr } from "../tr";

// “Sayt matnlari”: koddagi lug‘at (dictionaries/uz.ts) tuzilmasidan admin maydonlari avtomatik yaratiladi.
// Lug‘atga yangi matn qo‘shilsa — shu yerda ham avtomatik paydo bo‘ladi (migratsiya kerak bo‘ladi).

const DICTS = { uz, oz, ru, en } as const;
type Locale = keyof typeof DICTS;
const LOCALES = Object.keys(DICTS) as Locale[];

export const TAB_LABELS: Record<string, string> = {
  meta: "SEO", common: "Umumiy", nav: "Menyu", units: "Birliklar", hero: "Bosh sahifa: yuqori blok",
  benefits: "Bosh sahifa: afzalliklar", models: "Modellar", promo: "Aksiya", steps: "Bosh sahifa: bosqichlar",
  audience: "Bosh sahifa: kimlar uchun", numbers: "Raqamlar", didYouKnow: "Bosh sahifa: Bilasizmi?", faq: "Savol-javob",
  bottomCta: "Pastki blok", conditions: "Lizing shartlari", contact: "Aloqa", footer: "Futer", cookies: "Cookie",
  privacy: "Maxfiylik siyosati", about: "Kompaniya", news: "Yangiliklar",
  vac: "Vakansiyalar", archive: "Aksiyalar arxivi", sh: "Aksiyadorlarga", search: "Qidiruv", glossary: "Lug‘at", results: "Yil yakunlari", notFound: "404 sahifa",
};

const short = (s: string) => (s.length > 70 ? `${s.slice(0, 67)}…` : s);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Lug‘atdagi qiymat → Payload maydoni. Har bir matn — 4 tilli guruh (O‘Z, ЎЗ, РУ, EN yonma-yon);
 *  sarlavha — standart o‘zbekcha matn (aniqlash uchun). */
function toField(key: string, v: unknown): Field | null {
  const name = fieldName(key);
  if (typeof v === "string") {
    const f = tr(name, short(v) || key, { type: v.length > 80 ? "textarea" : "text" }) as Field & { admin?: Record<string, unknown> };
    f.admin = { ...f.admin, components: { Label: "/cms/components/TextLabel#TextGroupLabel" } };
    return f;
  }
  if (Array.isArray(v)) {
    const first = v[0];
    const fields: Field[] = typeof first === "string"
      ? [tr("v", "Matn", { type: v.some((s) => String(s).length > 80) ? "textarea" : "text" })]
      : isObj(first) ? objFields(first) : [];
    return {
      name, type: "array", label: key, labels: { singular: "Element", plural: "Elementlar" }, fields,
      admin: { components: { RowLabel: "/cms/components/TextLabel#TextRowLabel" } },
    };
  }
  if (isObj(v)) return { name, type: "group", label: key, fields: objFields(v) };
  return null;
}

function objFields(o: Record<string, unknown>): Field[] {
  return Object.entries(o).filter(([k]) => !FIXED_KEYS.has(k)).map(([k, x]) => toField(k, x)).filter(Boolean) as Field[];
}

type PerLocale = Record<Locale, unknown>;
const perMap = (f: (l: Locale) => unknown): PerLocale => Object.fromEntries(LOCALES.map((l) => [l, f(l)])) as PerLocale;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const hasText = (v: unknown): boolean =>
  typeof v === "string" ? v.trim() !== "" : Array.isArray(v) ? v.some(hasText) : isObj(v) ? Object.values(v).some(hasText) : false;

/** Til bo‘yicha alohida qiymatlar (eski shakl) → 4 tilli guruhlar (admin shakli) */
function toTr(t: unknown, per: PerLocale): unknown {
  if (typeof t === "string") return perMap((l) => str(per[l]));
  if (Array.isArray(t)) {
    const n = Math.max(0, ...LOCALES.map((l) => (Array.isArray(per[l]) ? (per[l] as unknown[]).length : 0)));
    const strArr = typeof t[0] === "string";
    return Array.from({ length: n }, (_, i) => {
      const row = (l: Locale) => (per[l] as Record<string, unknown>[] | undefined)?.[i];
      return strArr ? { v: perMap((l) => str(row(l)?.v)) } : toTr(t[i] ?? t[0], perMap(row));
    });
  }
  if (isObj(t)) {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(t)) if (!FIXED_KEYS.has(k)) o[fieldName(k)] = toTr(x, perMap((l) => (per[l] as Record<string, unknown> | undefined)?.[fieldName(k)]));
    return o;
  }
  return undefined;
}

/** 4 tilli guruhlar → bitta til uchun qiymatlar (site-texts.json shakli).
 *  Ro‘yxat elementi shu tilda butunlay bo‘sh bo‘lsa — tushirib qoldiriladi; qisman bo‘sh maydon — O‘Z matni. */
function fromTr(t: unknown, d: unknown, l: Locale, inRow = false): unknown {
  if (typeof t === "string") {
    const g = isObj(d) ? d : {};
    return str(g[l]) || (inRow ? str(g.uz) : "");
  }
  if (Array.isArray(t)) {
    const rows = Array.isArray(d) ? (d as Record<string, unknown>[]) : [];
    if (typeof t[0] === "string") return rows.map((r) => ({ v: str((r?.v as Record<string, unknown> | undefined)?.[l]) }));
    return rows
      .filter((r) => hasText(fromTr(t[0], r, l, false)))
      .map((r, i) => fromTr(t[i] ?? t[0], r, l, true));
  }
  if (isObj(t)) {
    const o: Record<string, unknown> = {};
    const g = isObj(d) ? d : {};
    for (const [k, x] of Object.entries(t)) if (!FIXED_KEYS.has(k)) o[fieldName(k)] = fromTr(x, g[fieldName(k)], l, inRow);
    return o;
  }
  return undefined;
}

// Matnlar sahifalar bo‘yicha bir nechta bo‘limga ajratilgan (admin’da qulay va SQLite jadval cheklovlari uchun).
export const PARTS: { slug: string; label: string; sections: (keyof typeof uz)[] }[] = [
  { slug: "texts-general", label: "Matnlar: umumiy (menyu, futer, SEO)", sections: ["common", "nav", "footer", "cookies", "units", "notFound", "meta", "search"] },
  { slug: "texts-home", label: "Matnlar: bosh sahifa va modellar", sections: ["hero", "benefits", "steps", "audience", "numbers", "didYouKnow", "faq", "bottomCta", "models", "promo"] },
  { slug: "texts-pages", label: "Matnlar: shartlar, aloqa, lug‘at", sections: ["conditions", "contact", "privacy", "glossary"] },
  { slug: "texts-company", label: "Matnlar: kompaniya, yangiliklar, vakansiyalar", sections: ["about", "news", "vac", "archive", "results"] },
  { slug: "texts-shareholders", label: "Matnlar: aksiyadorlarga", sections: ["sh"] },
];
type TextsSlug = "texts-general" | "texts-home" | "texts-pages" | "texts-company" | "texts-shareholders";

{
  const all = new Set(PARTS.flatMap((p) => p.sections as string[]));
  const missing = Object.keys(uz).filter((k) => !all.has(k));
  if (missing.length) throw new Error(`Sayt matnlari: lug‘at bo‘limlari hech bir qismga kiritilmagan: ${missing.join(", ")}`);
}

/** Barcha tillardagi matnlarni bitta faylga yozish (barcha server jarayonlari o‘qiydi) */
export async function syncSiteTexts(payload: Payload, req?: Partial<PayloadRequest>): Promise<void> {
  const data: Record<string, Record<string, unknown>> = Object.fromEntries(LOCALES.map((l) => [l, {}]));
  for (const p of PARTS) {
    const g = (await payload.findGlobal({ slug: p.slug as TextsSlug, depth: 0, req, overrideAccess: true })) as unknown as Record<string, unknown>;
    for (const sec of p.sections) for (const l of LOCALES) data[l][fieldName(sec)] = fromTr(uz[sec], g?.[fieldName(sec)], l);
  }
  writeSiteTexts(data);
  bumpCmsVersion();
}

/** Bo‘sh bo‘lim birinchi ishga tushishda koddagi matnlar bilan to‘ldiriladi */
export async function seedSiteTexts(payload: Payload): Promise<void> {
  // `next build` paytida (bir nechta parallel jarayon, oxirida to‘xtatiladi) — hech narsa yozilmaydi
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  // Hostingda bir nechta jarayon bir vaqtda ishga tushishi mumkin — to‘ldirishni faqat bittasi bajaradi
  const unlock = acquireSeedLock();
  if (!unlock) return;
  try {
    // Avvalgi versiyadan qolgan matnlar (site-texts.json) — yangi tuzilmaga ko‘chiriladi; bo‘lmasa koddagi lug‘at
    const saved = readSiteTexts();
    for (const p of PARTS) {
      const cur = (await payload.findGlobal({ slug: p.slug as TextsSlug, depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>;
      if (p.sections.some((sec) => hasText(cur?.[fieldName(sec)]))) continue;
      const data = Object.fromEntries(p.sections.map((sec) => [
        fieldName(sec),
        toTr(uz[sec], perMap((l) => (hasText(saved[l]?.[fieldName(sec)]) ? saved[l][fieldName(sec)] : toPayload(DICTS[l][sec])))),
      ]));
      await payload.updateGlobal({ slug: p.slug as TextsSlug, data: data as never, overrideAccess: true, context: { skipSiteTextsSync: true, skipAutoOz: true } });
      payload.logger.info(`${p.label}: matnlar to‘ldirildi (${Object.keys(saved).length ? "avvalgi saqlangan matnlardan" : "koddagi matnlardan"})`);
    }
    try { await fixRemovedAgroTexts(payload); } catch (e) { payload.logger.error(e, "Sayt matnlari: agro jumlalarini olib tashlash xatosi"); }
    try { await fixDocSearchLabel(payload); } catch (e) { payload.logger.error(e, "Sayt matnlari: qidiruv yozuvini yangilash xatosi"); }
    await syncSiteTexts(payload);
  } finally {
    unlock();
  }
}

const afterChange: GlobalAfterChangeHook = async ({ doc, req }) => {
  if (!req.context?.skipSiteTextsSync) await syncSiteTexts(req.payload, req);
  return doc;
};

const DESCRIPTION =
  "Har bir matn 4 tilda yonma-yon: O‘Z, ЎЗ, РУ, EN. ЎЗ (kirill) O‘Z dan avtomatik yoziladi (o‘zingiz tahrirlasangiz — saqlanadi). Bo‘sh qoldirilgan maydon — standart matn. " +
  "{model}, {x} kabi jingalak qavsdagi so‘zlarni o‘chirmang — ular o‘rniga avtomatik qiymat qo‘yiladi. " +
  "[TO‘LDIRING] / [TASDIQLANG] belgilarini haqiqiy matn bilan almashtiring. Maydon sarlavhasi — hozirgi o‘zbekcha matn (yozganingiz sari yangilanadi).";

export const siteTextsGlobals: GlobalConfig[] = PARTS.map((p) => ({
  slug: p.slug,
  label: p.label,
  admin: { group: "Sayt matnlari", description: DESCRIPTION },
  access: { read: loggedIn, update: loggedIn },
  hooks: { beforeChange: [autoOzGlobal], afterChange: [afterChange] },
  fields: [
    {
      type: "tabs",
      tabs: p.sections.map((k) => ({
        name: fieldName(k),
        label: TAB_LABELS[k] ?? k,
        fields: isObj(uz[k]) ? objFields(uz[k] as Record<string, unknown>) : [],
      })),
    },
  ],
}));
