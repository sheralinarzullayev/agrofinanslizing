import type { Field, GlobalConfig, GlobalAfterChangeHook, Payload, PayloadRequest } from "payload";
import uz from "../../dictionaries/uz";
import oz from "../../dictionaries/oz";
import ru from "../../dictionaries/ru";
import en from "../../dictionaries/en";
import { loggedIn } from "../access";
import { bumpCmsVersion } from "../../lib/cms-version";
import { FIXED_KEYS, acquireSeedLock, fieldName, toPayload, writeSiteTexts } from "../../lib/site-texts";

// “Sayt matnlari”: koddagi lug‘at (dictionaries/uz.ts) tuzilmasidan admin maydonlari avtomatik yaratiladi.
// Lug‘atga yangi matn qo‘shilsa — shu yerda ham avtomatik paydo bo‘ladi (migratsiya kerak bo‘ladi).

const DICTS = { uz, oz, ru, en } as const;
const LOCALES = Object.keys(DICTS) as (keyof typeof DICTS)[];

const TAB_LABELS: Record<string, string> = {
  meta: "SEO", common: "Umumiy", nav: "Menyu", units: "Birliklar", hero: "Bosh sahifa: yuqori blok",
  benefits: "Bosh sahifa: afzalliklar", models: "Modellar", promo: "Aksiya", steps: "Bosh sahifa: bosqichlar",
  audience: "Bosh sahifa: kimlar uchun", agro: "Bosh sahifa: agro", numbers: "Raqamlar", faq: "Savol-javob",
  bottomCta: "Pastki blok", conditions: "Lizing shartlari", contact: "Aloqa", footer: "Futer", cookies: "Cookie",
  privacy: "Maxfiylik siyosati", agroPages: "Agro sahifalari", about: "Kompaniya", news: "Yangiliklar",
  vac: "Vakansiyalar", archive: "Aksiyalar arxivi", sh: "Aksiyadorlarga", notFound: "404 sahifa",
};

const short = (s: string) => (s.length > 70 ? `${s.slice(0, 67)}…` : s);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Lug‘atdagi qiymat → Payload maydoni (sarlavha — standart o‘zbekcha matn, aniqlash uchun) */
function toField(key: string, v: unknown, localized: boolean): Field | null {
  const name = fieldName(key);
  if (typeof v === "string") {
    return (v.length > 80 ? { name, type: "textarea", label: short(v) || key, localized } : { name, type: "text", label: short(v) || key, localized }) as Field;
  }
  if (Array.isArray(v)) {
    const first = v[0];
    const fields: Field[] = typeof first === "string"
      ? [(v.some((s) => String(s).length > 80) ? { name: "v", type: "textarea", label: "Matn" } : { name: "v", type: "text", label: "Matn" }) as Field]
      : isObj(first) ? objFields(first, false) : [];
    return { name, type: "array", label: key, localized, labels: { singular: "Element", plural: "Elementlar" }, fields };
  }
  if (isObj(v)) return { name, type: "group", label: key, fields: objFields(v, localized) };
  return null;
}

function objFields(o: Record<string, unknown>, localized: boolean): Field[] {
  return Object.entries(o).filter(([k]) => !FIXED_KEYS.has(k)).map(([k, x]) => toField(k, x, localized)).filter(Boolean) as Field[];
}

// SQLite’da bitta jadvalda ~120 dan ortiq tilga bog‘liq ustun bo‘lishi mumkin emas (json_array argumentlari limiti),
// shuning uchun matnlar sahifalar bo‘yicha bir nechta bo‘limga ajratilgan.
const PARTS: { slug: string; label: string; sections: (keyof typeof uz)[] }[] = [
  { slug: "texts-general", label: "Matnlar: umumiy (menyu, futer, SEO)", sections: ["common", "nav", "footer", "cookies", "units", "notFound", "meta"] },
  { slug: "texts-home", label: "Matnlar: bosh sahifa va modellar", sections: ["hero", "benefits", "steps", "audience", "agro", "numbers", "faq", "bottomCta", "models", "promo"] },
  { slug: "texts-pages", label: "Matnlar: shartlar, aloqa, agro", sections: ["conditions", "contact", "agroPages", "privacy"] },
  { slug: "texts-company", label: "Matnlar: kompaniya, yangiliklar, vakansiyalar", sections: ["about", "news", "vac", "archive"] },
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
  const data: Record<string, Record<string, unknown>> = {};
  for (const l of LOCALES) {
    data[l] = {};
    for (const p of PARTS) {
      const g = (await payload.findGlobal({ slug: p.slug as TextsSlug, locale: l, fallbackLocale: false, depth: 0, req, overrideAccess: true })) as unknown as Record<string, unknown>;
      for (const sec of p.sections) data[l][fieldName(sec)] = g?.[fieldName(sec)];
    }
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
    for (const p of PARTS) {
      const first = fieldName(p.sections[0]);
      for (const l of LOCALES) {
        const cur = (await payload.findGlobal({ slug: p.slug as TextsSlug, locale: l, fallbackLocale: false, depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>;
        const filled = isObj(cur?.[first]) && Object.values(cur[first] as object).some((v) => typeof v === "string" && v.trim());
        if (filled) continue;
        const data = Object.fromEntries(p.sections.map((sec) => [fieldName(sec), toPayload(DICTS[l][sec])]));
        await payload.updateGlobal({ slug: p.slug as TextsSlug, locale: l, data: data as never, overrideAccess: true, context: { skipSiteTextsSync: true } });
        payload.logger.info(`${p.label} (${l}): koddagi matnlar bilan to‘ldirildi`);
      }
    }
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
  "Tilni yuqori o‘ngdagi “Локаль” orqali tanlang. Bo‘sh qoldirilgan maydon — standart matn. " +
  "{model}, {x} kabi jingalak qavsdagi so‘zlarni o‘chirmang — ular o‘rniga avtomatik qiymat qo‘yiladi. " +
  "[TO‘LDIRING] / [TASDIQLANG] belgilarini haqiqiy matn bilan almashtiring. Maydon sarlavhasi — asl o‘zbekcha matn.";

export const siteTextsGlobals: GlobalConfig[] = PARTS.map((p) => ({
  slug: p.slug,
  label: p.label,
  admin: { group: "Sayt matnlari", description: DESCRIPTION },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [afterChange] },
  fields: [
    {
      type: "tabs",
      tabs: p.sections.map((k) => ({
        name: fieldName(k),
        label: TAB_LABELS[k] ?? k,
        fields: isObj(uz[k]) ? objFields(uz[k] as Record<string, unknown>, true) : [],
      })),
    },
  ],
}));
