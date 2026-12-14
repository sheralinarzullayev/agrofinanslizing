import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

import { bumpCmsVersion } from "../lib/cms-version";

// Admin panelda o‘zgarish saqlanganda sayt keshini yangilash: umumiy versiya fayli yangilanadi,
// barcha server jarayonlari keyingi so‘rovda yangi ma’lumotni oladi (lib/cms-version.ts).
async function bust() {
  bumpCmsVersion();
}
export const afterChange: CollectionAfterChangeHook = async ({ doc }) => { await bust(); return doc; };
export const afterDelete: CollectionAfterDeleteHook = async ({ doc }) => { await bust(); return doc; };
export const globalAfterChange: GlobalAfterChangeHook = async ({ doc }) => { await bust(); return doc; };
export const revalidateHooks = { afterChange: [afterChange], afterDelete: [afterDelete] };
