import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

// Admin panelda o‘zgarish saqlanganda sayt keshini yangilash (sahifalar darhol yangi ma’lumotni ko‘rsatadi)
async function bust() {
  try {
    const { revalidateTag } = await import("next/cache");
    // Next 16: { expire: 0 } — kesh darhol eskiradi, keyingi so‘rov yangi ma’lumot bilan render qilinadi
    revalidateTag("cms", { expire: 0 });
  } catch {
    // Next.js tashqarisida (masalan, seed skripti) — e’tibor bermaymiz
  }
}
export const afterChange: CollectionAfterChangeHook = async ({ doc }) => { await bust(); return doc; };
export const afterDelete: CollectionAfterDeleteHook = async ({ doc }) => { await bust(); return doc; };
export const globalAfterChange: GlobalAfterChangeHook = async ({ doc }) => { await bust(); return doc; };
export const revalidateHooks = { afterChange: [afterChange], afterDelete: [afterDelete] };
