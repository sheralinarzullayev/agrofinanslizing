// PDF matnini indekslash (lib/doc-text.ts): yuklangan PDF fayllardan matn ajratib, data/doc-text.json ga yozadi.
// Navbat bilan, bittadan; yangi yoki o‘zgargan fayllargina o‘qiladi. Juda katta (>25 MB) fayllar o‘tkazib yuboriladi.
import fs from "node:fs";
import path from "node:path";
import type { Payload } from "payload";
import { mediaDir } from "./media-dir";
import { readDocText, writeDocText, type DocTextIndex } from "../lib/doc-text";

const MAX_BYTES = 25 * 1024 * 1024;
const MAX_TEXT = 300_000;
let running = false, again = false, timer: NodeJS.Timeout | null = null;

async function pdfText(buf: Buffer): Promise<string> {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buf));
  try {
    const { text } = await extractText(pdf, { mergePages: true });
    return String(text).replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_TEXT);
  } finally {
    await pdf.cleanup?.();
  }
}

export async function indexDocTexts(payload: Payload): Promise<{ added: number; total: number }> {
  if (running) { again = true; return { added: 0, total: 0 }; }
  running = true;
  let added = 0;
  try {
    const files = await payload.find({ collection: "files", depth: 0, limit: 10000, pagination: false, overrideAccess: true, where: { mimeType: { equals: "application/pdf" } } });
    const old = readDocText().data;
    const next: DocTextIndex = {};
    const dir = path.resolve(mediaDir("files"));
    for (const f of files.docs as { filename?: string | null; filesize?: number | null }[]) {
      const name = f.filename;
      if (!name) continue;
      const prev = old[name];
      if (prev && prev.size === (f.filesize ?? 0)) { next[name] = prev; continue; }
      const p = path.join(dir, name);
      try {
        const st = fs.statSync(p);
        if (st.size > MAX_BYTES) { next[name] = { size: f.filesize ?? 0, text: "" }; continue; }
        next[name] = { size: f.filesize ?? 0, text: await pdfText(fs.readFileSync(p)) };
        added++;
        if (added % 10 === 0) writeDocText({ ...old, ...next });
      } catch (e) {
        payload.logger.warn(`PDF matni: ${name} — ${(e as Error).message}`);
        next[name] = { size: f.filesize ?? 0, text: "" };
      }
      await new Promise((r) => setTimeout(r, 50)); // server boshqa so‘rovlarga ham ulgursin
    }
    if (added || Object.keys(old).length !== Object.keys(next).length) writeDocText(next);
    if (added) payload.logger.info(`PDF matni indekslandi: ${added} ta yangi fayl (jami ${Object.keys(next).length})`);
    return { added, total: Object.keys(next).length };
  } finally {
    running = false;
    if (again) { again = false; scheduleDocTextIndex(payload, 5_000); }
  }
}

/** Indekslashni biroz keyinga qo‘yish (ketma-ket yuklashlarda bir marta ishlaydi) */
export function scheduleDocTextIndex(payload: Payload, delay = 15_000) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = null; indexDocTexts(payload).catch((e) => payload.logger.error(`PDF matni: ${(e as Error).message}`)); }, delay);
  timer.unref?.();
}
