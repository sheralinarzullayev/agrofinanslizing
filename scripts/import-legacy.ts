// Eski WordPress saytdan ko‘chirish (CLI). Mantiq: cms/legacy-import.ts
//   npm run import-legacy                                  → faqat bo‘limlar matni
//   LEGACY_DOCS_DIR=/yo‘l/documents npm run import-legacy  → + hujjat fayllari
// Hostingda (CLI’siz): LEGACY_DOCS_DIR o‘zgaruvchisi + administrator sifatida /api/legacy-import/ ni ochish.
import { getPayload } from "payload";
import config from "@payload-config";
import { importLegacy, formatReport } from "../cms/legacy-import";

const payload = await getPayload({ config });
const dir = process.env.LEGACY_DOCS_DIR;
console.log(formatReport(await importLegacy(payload, dir)));
if (!dir) console.log("\nLEGACY_DOCS_DIR berilmagan — hujjat fayllari import qilinmadi.");
process.exit(0);
