import type { GlobalAfterChangeHook, GlobalConfig, Payload } from "payload";
import { bumpCmsVersion } from "../../lib/cms-version";
import { readAbc, tashkentDay, writeAbc } from "../../lib/alphabet";
import { loggedIn } from "../access";

// Yangi o‘zbek lotin alifbosi (O‘RQ–1184): O‘Z versiyadagi matnlar chiqarishda o‘giriladi (lib/abc.ts).
const toFile = (doc: { enabled?: boolean | null; fromDate?: string | null } | null) => ({
  enabled: !!doc?.enabled,
  from: doc?.fromDate ? tashkentDay(doc.fromDate) : null,
});

const afterChange: GlobalAfterChangeHook = async ({ doc }) => {
  writeAbc(toFile(doc));
  bumpCmsVersion();
  return doc;
};

/** Server ishga tushganda: fayl bazadagi sozlama bilan bir xil bo‘lsin (masalan, zaxiradan tiklangandan keyin) */
export async function syncAlphabet(payload: Payload) {
  const doc = (await payload.findGlobal({ slug: "alphabet", depth: 0 })) as { enabled?: boolean; fromDate?: string };
  const want = toFile(doc);
  const have = readAbc();
  if (want.enabled !== have.enabled || want.from !== have.from) {
    writeAbc(want);
    bumpCmsVersion();
  }
}

export const Alphabet: GlobalConfig = {
  slug: "alphabet",
  label: "Yangi alifbo (O‘Z)",
  admin: {
    group: "Sozlamalar",
    description:
      "Yangi o‘zbek lotin alifbosi (21.10.2026 dagi O‘RQ–1184-son Qonun, 22.04.2027 dan kuchga kiradi): o‘ → ö, g‘ → ğ, sh → ş, ch → ç. " +
      "Yoqilganda saytning O‘Z versiyasidagi barcha matnlar avtomatik yangi alifboda chiqadi. Admin panelda matnlarni avvalgidek eski alifboda yozasiz; " +
      "brend nomlari (Chery, Changan), havolalar va email o‘zgarmaydi. ЎЗ, РУ, EN versiyalariga ta’sir qilmaydi. Istalgan payt o‘chirib qo‘yish mumkin.",
  },
  access: { read: loggedIn, update: loggedIn },
  hooks: { afterChange: [afterChange] },
  fields: [
    { name: "enabled", type: "checkbox", label: "O‘Z versiyasi yangi alifboda chiqsin", defaultValue: false },
    {
      name: "fromDate", type: "date", label: "Shu sanadan boshlab (ixtiyoriy)",
      admin: {
        condition: (d) => !!d?.enabled,
        description: "Masalan, 22.04.2027 — Qonun kuchga kiradigan kun. Bo‘sh qolsa — saqlangan zahoti yangi alifboga o‘tadi.",
        date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" },
      },
    },
  ],
};
